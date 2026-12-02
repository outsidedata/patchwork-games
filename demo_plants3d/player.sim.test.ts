// The hand, in the tend scene: a seat holds each of the definition's tools and clicks (`use`), as its page sends them,
// and what each did is read off the rows. A ripe strawberry plucked is picked and gone; a grapevine pinched branches;
// a cutting taken from the sunflower is a plant of its own, carried and put down; a stake put in beside the vine does
// not change the vine it was; a vine lifted off its trellis keeps the plant it grew there; a shoot hanging off the
// trellis, tied, lies on it; a pot lifted takes the strawberry in it, which stays the plant it was.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { layout, nearest } from '#plugins/plants3d/plants3d.sim.ts'
import { behaviors, solids } from '#plugins/shapes3d/shapes3d.plants3d.ts'
import { sim } from './demo_plants3d.sim.ts'
import file from './demo_plants3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

async function tend() {
  const f = structuredClone(file) as any
  f.prefabs.scenemanager.entry = 'tend'
  const truth = boot(f as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('tend')! as any
  const heard: Down[] = []
  const seat = connection(manager(truth), d => heard.push(d))
  truth.step(DT)
  let seq = 0
  const send = (action: string, ...args: number[]) => {
    const last = heard[heard.length - 1]
    const me = last.packet.rows.find(r => r.kind === 'player')!
    seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id: me.id, action, args } })
    truth.step(DT)
  }
  const w = { world: room.world, scene: room.scene, all: (k: string) => room.rows.filter((r: any) => r.kind === k) } as any
  const player = room.rows.find((r: any) => r.kind === 'player')
  const plant = (name: string) => room.rows.find((r: any) => r.data.plant === name && !r.data.taken)
  // the hand holds the definition's tool that is `tool`
  const hold = (tool: Record<string, unknown>) => {
    const i = def(w, 'player').tools.findIndex((t: Record<string, unknown>) => JSON.stringify(t) === JSON.stringify(tool))
    expect(i).toBeGreaterThanOrEqual(0)
    send('hold', i)
  }
  return { room, w, send, player, plant, hold }
}

test('a ripe strawberry plucked is picked, and gone the next step', async () => {
  const { w, send, player, plant, hold } = await tend()
  const s = plant('strawberry')
  const ripe = layout(w, s).cards.filter(c => c.set === 'ripe')
  expect(ripe.length).toBeGreaterThan(0)
  hold({ order: 'pluck', keep: false })
  send('use', s.id, ripe[0].id)
  expect(player.data.harvest).toBe(1)
  s.data.age += 3
  expect(layout(w, s).cards.some(c => c.id === ripe[0].id)).toBe(false)
})

test('a grapevine pinched at its last node branches there', async () => {
  const { w, send, plant, hold } = await tend()
  const v = plant('grapevine')
  const I = layout(w, v).str.filter(m => m.s === 'I')
  const apexes = layout(w, v).str.filter(m => m.s === 'A').length
  hold({ order: 'pinch', keep: false })
  send('use', v.id, I[I.length - 1].id)
  v.data.age += 6
  expect(layout(w, v).str.filter(m => m.s === 'A').length).toBeGreaterThan(apexes)
})

test('a cutting taken from the sunflower is a plant of its own, carried and put down', async () => {
  const { room, w, send, player, plant, hold } = await tend()
  const sun = plant('sunflower')
  const I = layout(w, sun).str.filter(m => m.s === 'I')
  const whole = layout(w, sun).str.length
  hold({ order: 'cut', keep: true })
  send('use', sun.id, I[15].id)
  const cutting = room.rows.find((r: any) => r.id === player.data.holding)
  expect(cutting.data.taken.from.plant).toBe('sunflower')
  const piece = layout(w, cutting).str.length
  expect(piece + layout(w, sun).str.length).toBeGreaterThanOrEqual(whole)
  send('carry', -0.3, 0, 0.9)
  send('use', -1, -1)
  expect(player.data.holding).toBe(0)
  expect(cutting.data.pos).toEqual([-0.3, 0, 0.9])
  expect(layout(w, cutting).str.length).toBe(piece)
  cutting.data.age += 30
  expect(layout(w, cutting).cards.some(c => c.set === 'seeds')).toBe(true)
})

test('a stake put in beside the vine leaves the vine it was, and the vine grows among it from then', async () => {
  const { room, w, send, player, plant, hold } = await tend()
  const v = plant('grapevine')
  const was = JSON.stringify(layout(w, v).str)
  hold({ put: 'stake' })
  send('use', -1, -1, -0.2, 0, 0.1)
  send('carry', -0.12, 0, 0.04)
  send('use', -1, -1)
  expect(player.data.holding).toBe(0)
  expect(room.rows.filter((r: any) => r.kind === 'stake').map((r: any) => r.data.pos)).toEqual([[-0.12, 0, 0.04]])
  expect(JSON.stringify(layout(w, v).str)).toBe(was)
  expect(v.data.met.at(-1)).toMatchObject({ age: v.data.age, solid: { word: 'cylinder', shape: { pos: [-0.12, 0, 0.04] } } })
})

test('a vine lifted off its trellis keeps the plant it grew there, and droops as it grows on away from it', async () => {
  const { w, send, player, plant, hold } = await tend()
  const v = plant('grapevine')
  const droop = () => layout(w, v).str.filter(m => m.s === 'I').map(m => m.p.d)
  const held = droop()
  expect(held.every(d => d === 0)).toBe(true)
  hold({ lift: 'plant' })
  send('use', v.id, -1)
  expect(player.data.holding).toBe(v.id)
  send('carry', 1.5, 0, 1.5)
  send('use', -1, -1)
  expect(v.data.pos).toEqual([1.5, 0, 1.5])
  expect(droop()).toEqual(held)
  v.data.age += 30
  expect(droop().slice(held.length).some(d => d > 0)).toBe(true)
})

test('a piece of shoot hanging off the trellis, tied, lies on the trellis', async () => {
  const { w, send, plant, hold } = await tend()
  const v = plant('grapevine')
  v.data.age = 130
  const near = nearest(solids(w), behaviors())
  // how near each piece of the vine comes to the trellis
  const gaps = () => {
    const m = new Map<number, number>()
    for (const s of layout(w, v).stems) s.points.forEach((p, i) => m.set(s.ids[i], Math.min(m.get(s.ids[i]) ?? Infinity, near(p)!.gap)))
    return m
  }
  const I = new Set(layout(w, v).str.filter(m => m.s === 'I').map(m => m.id))
  const [id] = [...gaps()].find(([id, g]) => I.has(id) && g > 0.05 && g < 0.3)!
  hold({ order: 'tie', keep: false })
  send('use', v.id, id)
  expect(gaps().get(id)!).toBeLessThan(0.01)
})

test('a pot lifted takes the strawberry rooted in it, which stays the plant it was', async () => {
  const { room, w, send, player, hold } = await tend()
  const pot = room.rows.find((r: any) => r.kind === 'pot')
  const potted = room.rows.find((r: any) => r.data.plant === 'strawberry' && r.data.pos[1] > 0)
  const was = JSON.stringify(layout(w, potted).str)
  // its runners hang over the rim, below the soil
  expect(Math.min(...layout(w, potted).stems.flatMap(s => s.points.map(p => p[1])))).toBeLessThan(potted.data.pos[1] - 0.1)
  hold({ lift: 'pot' })
  send('use', pot.id, -1)
  expect(player.data.holding).toBe(pot.id)
  send('carry', -1, 0, -1)
  send('use', -1, -1)
  expect(pot.data.pos).toEqual([-1, 0, -1])
  expect(potted.data.pos).toEqual([-1, 0.5, -1])
  expect(JSON.stringify(layout(w, potted).str)).toBe(was)
})
