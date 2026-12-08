// demo_bugs3d: the manager booted as its page boots it and main loaded; a seat joins. The bugs fly about their homes,
// and in time land on the conservatory's shapes, perched on the face shapes3d hands them; the seat walks its eye up to
// the nearest perched bug and the bug takes off. In bees, the honeybees' swarm row flies to the flowerbeds'
// guide points, lands on a shape and says which in `on`, and takes fright. A dragonfly hovers, still while it flies,
// darts from each place to the next, and lands on the same spot every time. No scene places a web now, so the test
// spawns main's old one, strung where it stood; it holds no bug while it is built; finished, it holds a hero bug at the point it flew into it, on its sheet, and keeps it there.
import { expect, test } from 'vitest'
import { boot, type Row, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { shapes, words } from '#plugins/shapes3d/shapes3d.sim.ts'
import { sim } from './demo_bugs3d.sim.ts'
import file from './demo_bugs3d.scene.json' with { type: 'json' }
import sheet from './assets/bugs.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('bugs land on the shapes, and one flies off when the seat comes near', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')! as any
  const heard: Down[] = []
  const seat = connection(manager(truth), d => heard.push(d))
  truth.step(DT)
  let seq = 0
  const send = (action: string, ...args: number[]) => {
    const last = heard[heard.length - 1]
    const me = last.packet.rows.find(r => r.kind === 'player')!
    seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id: me.id, action, args } })
  }
  const bugs = (): Row[] => room.rows.filter((r: Row) => r.kind === 'bug')
  const w = { world: room.world, all: (k: string) => room.rows.filter((r: Row) => r.kind === k) } as any

  // within 30 seconds some bugs are perched, each on top of a shape
  let perched: Row[] = []
  for (let i = 0; i < 30 * 60 && perched.length < 3; i++) {
    truth.step(DT)
    perched = bugs().filter(b => b.data.state === 'perch')
  }
  expect(perched.length).toBeGreaterThanOrEqual(3)
  for (const b of perched) {
    const [x, y, z] = b.data.pos
    const on = shapes(w).some(s => {
      const top = words[s.word].top(s.shape[s.word], x, z)
      return top !== undefined && Math.abs(top - y) < 1e-6
    })
    expect(on).toBe(true)
  }

  // the seat walks its eye to the nearest perched bug (some perch metres up the conservatory, out of its reach), and before it is there the bug is flying
  const eye = () => room.rows.find((r: Row) => r.kind === 'player')!
  const away = (b: Row) => Math.hypot(...b.data.pos.map((v: number, k: number) => v - eye().data.pos[k]))
  const target = perched.reduce((a, b) => (away(b) < away(a) ? b : a))
  let flew = false
  for (let i = 0; i < 10 * 60 && !flew; i++) {
    const { pos, look } = eye().data
    const dx = target.data.pos[0] - pos[0], dz = target.data.pos[2] - pos[2]
    const s = Math.sin(look.yaw), c = Math.cos(look.yaw)
    // ahead is (sin yaw, cos yaw) across the ground, right (−cos yaw, sin yaw)
    const ahead = dx * s + dz * c, right = -dx * c + dz * s, most = Math.max(Math.abs(ahead), Math.abs(right), 1e-9)
    send('move', right / most, ahead / most)
    truth.step(DT)
    flew = target.data.state !== 'perch'
  }
  expect(flew).toBe(true)
  // it took fright, not its time up: it went with time left to rest, the eye within its scare reach
  expect(target.data.rest).toBeGreaterThan(0)
  const reach = sheet.bugs[target.data.bug as keyof typeof sheet.bugs].scare.reach
  const at = eye().data.pos
  expect(Math.hypot(at[0] - target.data.pos[0], at[1] - target.data.pos[1], at[2] - target.data.pos[2])).toBeLessThanOrEqual(reach)
})

test('the honeybees fly to the guide points, land on a shape and say which, and take fright', async () => {
  // the manager booted with bees its entry, as dev.html's `?scene=bees` boots it, and a seat in it
  const entered = JSON.parse(JSON.stringify(file))
  entered.prefabs.scenemanager.entry = 'bees'
  const truth = boot(entered as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('bees')! as any
  connection(manager(truth), () => {})
  truth.step(DT)
  const swarm = (): Row => room.rows.find((r: Row) => r.kind === 'swarm' && r.data.swarm === 'honeybee')
  // each flowerbed's bloom, 0.55 metres over its foot (bees.scene.json)
  const guides = room.rows.filter((r: Row) => r.kind === 'flowers').map((r: Row) => [r.data.pos[0], r.data.pos[1] + 0.55, r.data.pos[2]])
  expect(guides.length).toBe(3)

  // it aims at a guide point, a flowerbed's bloom
  const aimed = swarm().data.aim
  expect(guides.some((g: number[]) => Math.hypot(g[0] - aimed[0], g[1] - aimed[1], g[2] - aimed[2]) < 1e-9)).toBe(true)

  // in time it lands, and `on` names the shape it is on (the conservatory's nearest, high over the beds, about two
  // minutes away)
  let landed = false
  for (let i = 0; i < 180 * 60 && !landed; i++) {
    truth.step(DT)
    landed = swarm().data.state === 'perch'
  }
  expect(landed).toBe(true)
  expect(['box', 'cylinder', 'plane']).toContain(Object.keys(swarm().data.on)[0])

  // the seat's eye put by the swarm, it flies with its rest not yet out
  const eye = room.rows.find((r: Row) => r.kind === 'player')!
  eye.data.pos = [...swarm().data.pos]
  truth.step(DT)
  expect(swarm().data.state).toBe('fly')
  expect(swarm().data.on).toBeNull()
  expect(swarm().data.rest).toBeGreaterThan(0)
})

test('a dragonfly hovers, darts, and lands on the same spot again', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')! as any
  connection(manager(truth), () => {})
  truth.step(DT)
  const darner = (): Row => room.rows.find((r: Row) => r.kind === 'bug' && r.data.bug === 'dragonfly')
  const id = darner().id
  const me = (): Row => room.rows.find((r: Row) => r.id === id)
  const { flight } = sheet.bugs.dragonfly

  let hovered = 0, darted = 0, landings: number[][] = []
  let was = [...me().data.pos], state = me().data.state
  for (let i = 0; i < 600 * 60 && landings.length < 2; i++) {
    truth.step(DT)
    const d = me().data
    const moved = Math.hypot(d.pos[0] - was[0], d.pos[1] - was[1], d.pos[2] - was[2])
    // hovering: flying, and not moved a hair
    if (d.state === 'fly' && moved === 0) hovered++
    // darting: flying at its full speed
    if (d.state === 'fly' && Math.abs(moved - flight.speed * DT) < flight.speed * DT * 0.05) darted++
    if (d.state === 'perch' && state !== 'perch') landings.push([...d.pos])
    was = [...d.pos]
    state = d.state
  }
  // it hovered at least a least hover's worth of steps, and darted
  expect(hovered).toBeGreaterThanOrEqual(Math.floor(flight.hover[0] / DT))
  expect(darted).toBeGreaterThan(0)
  // it landed twice, both times on the spot it first landed on
  expect(landings.length).toBe(2)
  expect(landings[1]).toEqual(landings[0])
  expect(me().data.haunt.at).toEqual(landings[0])
})

test("main's web holds nothing while it is built; finished, it holds a bug where it hit and keeps it", async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')! as any
  connection(manager(truth), () => {})
  truth.step(DT)
  // the crate and the table it is strung between, where they stood
  room.spawn('crate', { pos: [7.5, 0.026, -4], yaw: 0.4 })
  room.spawn('table', { pos: [9.1, 0.026, -3.3], yaw: -0.2 })
  room.spawn('web', { web: 'orb', pos: [8.2, 0.276, -3.7], yaw: -0.412, floor: 0.026 })
  const web = room.rows.find((r: Row) => r.kind === 'web')
  const caught = (): Row[] => room.rows.filter((r: Row) => r.kind === 'bug' && r.data.state === 'caught')

  // a minute of it being built: no bug held
  for (let i = 0; i < 60 * 60; i++) truth.step(DT)
  expect(web.data.done).toBe(false)
  expect(caught()).toEqual([])

  // finished at once, with no step run
  web.data.done = true
  truth.step(DT)
  for (let i = 0; i < 120 * 60 && !caught().length; i++) truth.step(DT)
  const held = caught()[0]
  expect(held).toBeDefined()
  // on the web's sheet: its way out of the hub square to the way the web faces
  const yaw = web.data.yaw, d = held.data.pos.map((v: number, k: number) => v - web.data.pos[k])
  expect(Math.abs(d[0] * Math.sin(yaw) + d[2] * Math.cos(yaw))).toBeLessThan(1e-9)
  // and there it stays, the eye beside it
  const at = [...held.data.pos]
  room.rows.find((r: Row) => r.kind === 'player')!.data.pos = [...at]
  for (let i = 0; i < 10 * 60; i++) truth.step(DT)
  expect(held.data.state).toBe('caught')
  expect(held.data.pos).toEqual(at)
})
