// The carer's look (`player.client.ts`, the hand `carer`): the plant worked on in the care scene, as the bench scenes'
// eye and hand work one (`bench.look.ts`), with the definition's `jobs` in place of its tools. The number keys of
// `keys.tools` hold the jobs in order (`hold`); `keys.done` goes home (`done`). A job of plants3d's has a handle on
// every part that can take it; a job that gives a condition has one, at the plant's root. The panel `jobs` of the
// scene's `world.ui` lists every job the bag allows as a button that holds it, the held one marked, the money and the
// bag, and a Done button.
import type * as THREE from 'three'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'
import type { Part } from '#plugins/plants3d/plants3d.laid.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import type { Look } from './player.client.ts'
import { allowed } from './carer.sim.ts'

type Job = { name: string; job?: string; give?: string; needs: string; uses?: string }

// The panel of jobs: a button for each the bag allows, Done, and what the hand has.
function jobs(row: Row, plugins: Plugins, k: any) {
  const { ui, wire } = plugins
  const bag: Record<string, number> = row.data.bag
  let y = 0
  k.jobs.forEach((j: Job, i: number) => {
    if (!allowed(bag, j)) return
    const label = `${k.keys.tools[i]}  ${j.name}${row.data.job === i ? '  <' : ''}${j.uses ? ` (${bag[j.uses]})` : ''}`
    const b = ui.show('jobs', `job ${i} ${label}`, () => ui.button({ ...ui.style('button.job'), label }).on('pointertap', () => wire.send(row.id, 'hold', i)))
    b.position.set(0, y)
    y += 42
  })
  ui.show('jobs', 'done', () => ui.button({ ...ui.style('button.job'), label: 'Done' }).on('pointertap', () => wire.send(row.id, 'done'))).position.set(0, y + 12)
  const t = ui.show('jobs', 'money', () => new ui.PIXI.Text({ text: '', style: ui.style('body') })) as InstanceType<typeof ui.PIXI.Text>
  t.position.set(0, y + 64)
  t.text = `${row.data.money} coins`
}

export function carer(): Look {
  let ours = false
  let mouse: [number, number] | null = null
  // where the mouse's ray meets the floor
  let floor: [number, number, number] | undefined
  let handles: THREE.InstancedMesh | undefined
  // The handle held, and what glows for it, by its plant's row, its module and the tool.
  let held: { row: number; id: number } | undefined
  let glowing: { row: number; id: number; tool: number; parts: Part[] } | undefined

  function setup(row: Row, plugins: Plugins) {
    ours = row.data.mine === true
    if (!ours) return
    const k = def(plugins.wire, row.kind)
    plugins.player.bind({
      press: { [k.keys.done]: ['done'], ...Object.fromEntries(k.jobs.map((_j: Job, i: number) => [k.keys.tools[i], ['hold', i]])) },
      drag: { key: k.keys.drag, send: (dx, dy) => ['look', -dx * k.sens, dy * k.sens] },
      wheel: dy => ['zoom', dy],
      hover: at => {
        mouse = at
        floor = undefined
        if (!at) return undefined
        const { THREE: T, camera, renderer } = plugins.render3d
        const size = renderer.getSize(new T.Vector2())
        const ray = new T.Raycaster()
        ray.setFromCamera(new T.Vector2((at[0] / size.x) * 2 - 1, -((at[1] / size.y) * 2 - 1)), camera)
        const p = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -k.floor), new T.Vector3())
        if (p) floor = [p.x, p.y, p.z]
        return undefined
      },
      click: () => ['use', held?.row ?? -1, held?.id ?? -1, ...(floor ?? [])],
    } satisfies Binds)
  }

  function tick(row: Row, plugins: Plugins) {
    if (!ours) return
    plugins.chasecamera3d.follow(row.id)
    const k = def(plugins.wire, row.kind)
    const T = plugins.render3d.THREE as typeof THREE
    jobs(row, plugins, k)
    const tool: number = row.data.job
    const held_: Job | undefined = k.jobs[tool]
    const job: string | undefined = held_?.job
    const shown: { row: number; part: Part }[] = []
    if (job) for (const r of plugins.wire.rows) if (r.kind === 'plant') for (const part of plugins.plants3d.parts(r.id) as Part[]) if (part.jobs.includes(job)) shown.push({ row: r.id, part })
    // a job that gives the plant a condition has one handle, at its root
    if (held_?.give !== undefined) for (const r of plugins.wire.rows) if (r.kind === 'plant') shown.push({ row: r.id, part: { id: -1, symbol: '', at: r.data.pos, jobs: [] } })
    // the handle nearest the mouse on the canvas, within reach
    let best: { row: number; part: Part } | undefined, far = k.reach * k.reach
    if (mouse) for (const s of shown) {
      const p = plugins.render3d.project(s.part.at)
      if (p.behind) continue
      const d = (p.x - mouse[0]) ** 2 + (p.y - mouse[1]) ** 2
      if (d < far) { far = d; best = s }
    }
    held = best && { row: best.row, id: best.part.id }
    if (!handles || handles.instanceMatrix.count < shown.length) {
      if (handles) { plugins.render3d.scene.remove(handles); handles.dispose() }
      handles = new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), new T.MeshBasicMaterial({ depthTest: false, transparent: true, opacity: 0.85, toneMapped: false }), Math.max(64, shown.length * 2))
      handles.renderOrder = 2
      handles.frustumCulled = false
      plugins.render3d.scene.add(handles)
    }
    const m = new T.Matrix4(), v = new T.Vector3(), eye = plugins.render3d.camera.position
    shown.forEach((s, i) => {
      const r = k.handle * eye.distanceTo(v.fromArray(s.part.at)) * (s === best ? k.hovered : 1)
      handles!.setMatrixAt(i, m.makeScale(r, r, r).setPosition(s.part.at[0], s.part.at[1], s.part.at[2]))
    })
    handles.count = shown.length
    handles.instanceMatrix.needsUpdate = true
    ;(handles.material as THREE.MeshBasicMaterial).color.set(k.handles[tool % k.handles.length])
    // what the job would do at the handle held glows, worked out again whenever the handle, the tool or the plant changes
    const now = best && { row: best.row, id: best.part.id, tool, parts: plugins.plants3d.parts(best.row) }
    if (now?.row === glowing?.row && now?.id === glowing?.id && now?.tool === glowing?.tool && now?.parts === glowing?.parts) return
    glowing = now
    if (!best || !job) { plugins.plants3d.glow(); return }
    const a = plugins.plants3d.affects(best.row, job, best.part.id)
    if ('why' in a) plugins.plants3d.glow()
    else plugins.plants3d.glow(best.row, a.ids, { colour: k.handles[tool % k.handles.length], opacity: k.glow })
  }

  function remove(plugins: Plugins) {
    if (!ours) return
    plugins.player.unbind()
    plugins.plants3d.glow()
    if (handles) { plugins.render3d.scene.remove(handles); handles.geometry.dispose(); (handles.material as THREE.Material).dispose(); handles.dispose(); handles = undefined }
  }
  return { setup, tick, remove }
}
