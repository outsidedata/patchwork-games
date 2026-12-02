// One seat's eye and hand. For the seat's own row: the mouse dragged with the definition's `drag` key turns the orbit
// (`look`, pixels times `sens`), the wheel moves the eye in and out (`zoom`), the `grow` key held grows the plants,
// `prune` prunes them and `replant` sets them back. The `tools` keys choose which of the definition's `tools` the hand
// holds (`hold`, the row's `tool`). Every part of every plant that can take that order (plants3d's `parts`) has a handle
// on it, a ball `handle` times its distance from the eye round, so every handle is the same size on the canvas, in
// the tool's colour of `handles`, drawn over the plant; the handle nearest the
// mouse on the canvas, within `reach` pixels, is the one held, drawn `hovered` times as big, and what the order would
// do there glows in the tool's colour at `glow` (plants3d's `affects` and `glow`): what a cut takes away, the leaf a
// pluck takes. A click gives the plant that order there (`tend`). While the hand holds a cutting, no handle is drawn,
// the cutting follows the mouse over the floor, `floor` metres up (`carry`), and a click puts it down (`place`). Each frame chasecamera3d
// follows the row.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type * as THREE from 'three'
import type { Binds } from '#plugins/player/player.plugin.ts'
import type { Part } from '#plugins/plants3d/plants3d.laid.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let ours = false
let mouse: [number, number] | null = null
let holding = false
let handles: THREE.InstancedMesh | undefined
// The handle held, and what glows for it, by its plant's row, its module and the tool.
let held: { row: number; id: number } | undefined
let glowing: { row: number; id: number; tool: number; parts: Part[] } | undefined

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  const k = def(plugins.wire, row.kind)
  plugins.player.bind({
    hold: [{ keys: k.keys.grow, send: v => ['grow', v] }],
    press: { [k.keys.prune]: ['prune'], [k.keys.replant]: ['replant'], ...Object.fromEntries(k.keys.tools.map((key: string, i: number) => [key, ['hold', i]])) },
    drag: { key: k.keys.drag, send: (dx, dy) => ['look', -dx * k.sens, dy * k.sens] },
    wheel: dy => ['zoom', dy],
    hover: at => {
      mouse = at
      if (!at || !holding) return undefined
      // where the mouse's ray meets the floor, `floor` metres up
      const { THREE: T, camera, renderer } = plugins.render3d
      const size = renderer.getSize(new T.Vector2())
      const ray = new T.Raycaster()
      ray.setFromCamera(new T.Vector2((at[0] / size.x) * 2 - 1, -((at[1] / size.y) * 2 - 1)), camera)
      const p = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -k.floor), new T.Vector3())
      return p ? ['carry', p.x, p.y, p.z] : undefined
    },
    click: () => (holding ? ['place'] : held && ['tend', held.row, held.id]),
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  if (!ours) return
  plugins.chasecamera3d.follow(row.id)
  const k = def(plugins.wire, row.kind)
  const T = plugins.render3d.THREE as typeof THREE
  const tool: number = row.data.tool
  const order: string = k.tools[tool].order
  holding = row.data.holding !== 0
  const shown: { row: number; part: Part }[] = []
  if (!holding) for (const r of plugins.wire.rows) if (r.kind === 'plant') for (const part of plugins.plants3d.parts(r.id) as Part[]) if (part.orders.includes(order)) shown.push({ row: r.id, part })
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
  ;(handles.material as THREE.MeshBasicMaterial).color.set(k.handles[tool])
  // what the order would do at the handle held glows, worked out again whenever the handle, the tool or the plant changes
  const now = best && { row: best.row, id: best.part.id, tool, parts: plugins.plants3d.parts(best.row) }
  if (now?.row === glowing?.row && now?.id === glowing?.id && now?.tool === glowing?.tool && now?.parts === glowing?.parts) return
  glowing = now
  if (!best) { plugins.plants3d.glow(); return }
  const a = plugins.plants3d.affects(best.row, order, best.part.id)
  if ('why' in a) plugins.plants3d.glow()
  else plugins.plants3d.glow(best.row, a.ids, { colour: k.handles[tool], opacity: k.glow })
}

export function remove(plugins: Plugins) {
  if (!ours) return
  plugins.player.unbind()
  plugins.plants3d.glow()
  if (handles) { plugins.render3d.scene.remove(handles); handles.geometry.dispose(); (handles.material as THREE.Material).dispose(); handles.dispose(); handles = undefined }
}
