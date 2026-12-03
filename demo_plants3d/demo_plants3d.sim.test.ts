// demo_plants3d: the manager booted as its page boots it and main loaded; a seat joins and tends the grapevine through
// its keys, as a grower does: pruned back to two buds every winter, a stump left at each cut; each spring the shoots
// break from the buds under that winter's cuts, and every cut stays; replanting sets it back.
// The amaryllis, from the same plugin and other rules, goes through its year: leaves, rest, a stalk with its flower
// at the tip, leaves again. The monstera grows into a clump of stems, every leaf on a stalk of its own; a stem cut
// back grows a new shoot from the bud under the cut. The Japanese maple is in leaf in summer and bare in winter, and a
// limb cut through shoots again from its stub.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { layout } from '#plugins/plants3d/plants3d.sim.ts'
import { sim } from './demo_plants3d.sim.ts'
import file from './demo_plants3d.scene.json' with { type: 'json' }

// the game, entered in the main scene
const main = () => { const f = structuredClone(file) as any; f.prefabs.scenemanager.entry = 'main'; return f as Scene }

const DT = file.prefabs.engine.dt
// A truth read as a rule's `w` is: its world and its rows, which shapes3d's mod reads the trellis off.
const reading = (t: any) => ({ world: t.world, scene: t.scene, all: (kind: string) => t.rows.filter((r: any) => r.kind === kind) }) as any
const count = (str: { s: string }[], s: string) => str.filter(m => m.s === s).length

test('the vine grows, is spur pruned in winter, shoots from under its cuts in spring, and is replanted', async () => {
  const truth = boot(main(), sim)
  const room = (await load(truth, import.meta.url)).get('main')! as any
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
  const vine = room.rows.find((r: any) => r.kind === 'plant')
  expect(layout(reading(room), vine)).toEqual(layout(reading(room), vine))

  const to = (age: number) => {
    send('grow', 1)
    while (vine.data.age < age) truth.step(DT)
    send('grow', 0)
  }
  // its first winter, grown from its seed: only the trunk, cut back to two buds
  delete vine.data.grown
  vine.data.age = 300
  vine.data.planted = 300
  send('prune')
  expect(vine.data.tends).toHaveLength(1)
  expect(count(layout(reading(room), vine).str, 'I')).toBe(2)
  // spring: the two buds under the cut break
  to(400)
  expect(count(layout(reading(room), vine).str, 'A')).toBe(2)
  // its second winter: each of the two canes cut back to two buds, the stumps of every cut still there
  to(660)
  const before = layout(reading(room), vine)
  expect(count(before.str, 'L')).toBe(0)
  send('prune')
  expect(vine.data.tends).toHaveLength(3)
  const cut = layout(reading(room), vine)
  expect(count(cut.str, 'X')).toBe(3)
  expect(count(cut.str, 'I')).toBeLessThan(count(before.str, 'I'))
  // spring: two shoots from under each of this winter's two cuts
  to(760)
  const spring = layout(reading(room), vine)
  expect(count(spring.str, 'X')).toBe(3)
  expect(count(spring.str, 'A')).toBe(4)
  expect(count(spring.str, 'L')).toBeGreaterThan(0)

  send('replant')
  expect(vine.data.tends).toEqual([])
  expect(vine.data.age).toBe(vine.data.planted)
})

test('the vine the scene loads from its grown file is the vine grown from its seed, and grows on the same', async () => {
  const truth = boot(main(), sim)
  const room = (await load(truth, import.meta.url)).get('main')! as any
  truth.step(DT)
  const vine = room.rows.find((r: any) => r.kind === 'plant')
  expect(vine.data.grown).toBe('grapevine_480')
  const seeded = { ...vine, data: { ...vine.data, grown: undefined } }
  delete seeded.data.grown
  expect(layout(reading(room), vine)).toEqual(layout(reading(room), seeded))
  vine.data.age = seeded.data.age = 600
  expect(layout(reading(room), vine)).toEqual(layout(reading(room), seeded))
})

test('the amaryllis goes through its year: leaves, rest, a stalk with its flower at the tip, leaves again', async () => {
  const truth = boot(main(), sim)
  const room = (await load(truth, import.meta.url)).get('main')! as any
  truth.step(DT)
  const bulb = { id: 999, kind: 'plant', data: { plant: 'amaryllis', pos: [0, 0, 0], rot: [0, 0, 0, 1], met: [], got: [], age: 200, planted: 200, tends: [] } } as any
  const at = (age: number) => { bulb.data.age = age; return layout(reading(room), bulb) }
  expect(at(200).cards.filter(c => c.set === 'leaf')).toHaveLength(6)
  expect(at(340).cards).toHaveLength(0)
  const bloom = at(410)
  const flower = bloom.cards.filter(c => c.set === 'flower')
  expect(flower).toHaveLength(1)
  expect(flower[0].at[1]).toBeGreaterThan(0.5)
  expect(bloom.cards.filter(c => c.set === 'leaf')).toHaveLength(0)
  const after = at(500)
  expect(after.cards.filter(c => c.set === 'flower')).toHaveLength(0)
  expect(after.cards.filter(c => c.set === 'leaf').length).toBeGreaterThan(0)
})

test('the monstera grows into a clump of stems, and a stem cut back shoots again from the bud under the cut', async () => {
  const truth = boot(main(), sim)
  const room = (await load(truth, import.meta.url)).get('main')! as any
  truth.step(DT)
  const plant = { id: 998, kind: 'plant', data: { plant: 'monstera', pos: [0, 0, 0], rot: [0, 0, 0, 1], met: [], got: [], age: 720, planted: 720, tends: [] } } as any
  const grown = layout(reading(room), plant)
  expect(count(grown.str, 'A')).toBe(4)
  expect(grown.cards.filter(c => c.set === 'leaf').length).toBeGreaterThan(count(grown.str, 'A'))
  // every leaf is at the end of its own stalk, standing off the ground
  expect(count(grown.str, 'J')).toBe(6 * count(grown.str, 'P'))
  expect(Math.max(...grown.cards.map(c => c.at[1]))).toBeGreaterThan(0.5)
  const stem = grown.str.filter(m => m.s === 'I')
  plant.data.tends = [{ job: 'cut', id: stem[stem.length - 4].id, age: 720 }]
  plant.data.age = 724
  const cut = layout(reading(room), plant)
  expect(count(cut.str, 'X')).toBe(1)
  expect(count(cut.str, 'A')).toBe(3)
  expect(count(cut.str, 'W')).toBe(1)
  plant.data.age = 800
  const after = layout(reading(room), plant)
  expect(count(after.str, 'X')).toBe(1)
  expect(count(after.str, 'W')).toBe(0)
  expect(count(after.str, 'A')).toBe(4)
})

test('the ostrich fern: green fronds gone in winter round the standing spore fronds, which fall next spring; a cut frond is gone past the cut', async () => {
  const truth = boot(main(), sim)
  const room = (await load(truth, import.meta.url)).get('main')! as any
  truth.step(DT)
  const fern = { id: 997, kind: 'plant', data: { plant: 'ostrich_fern', pos: [0, 0, 0], rot: [0, 0, 0, 1], met: [], got: [], age: 0, planted: 0, tends: [] } } as any
  const at = (age: number) => { fern.data.age = age; return layout(reading(room), fern) }
  const sets = (l: ReturnType<typeof layout>, ...s: string[]) => l.cards.filter(c => s.includes(c.set)).length
  // late summer of its second year: green fronds and spore fronds
  expect(sets(at(520), 'pinna')).toBeGreaterThan(0)
  expect(sets(at(520), 'fertile', 'fertile_brown')).toBeGreaterThan(0)
  // its second winter: no green frond, the spore fronds standing
  const winter = at(680)
  expect(sets(winter, 'pinna', 'autumn')).toBe(0)
  expect(sets(winter, 'fertile_brown')).toBeGreaterThan(0)
  // next spring, once the new ring is up, they fall
  expect(sets(at(760), 'pinna')).toBeGreaterThan(0)
  expect(sets(at(780), 'fertile', 'fertile_brown')).toBe(0)
  // a frond cut through its middle in summer: what is past the cut is gone, a stub is left
  const whole = at(1170)
  const middle = whole.str.find(m => m.s === 'I' && m.p.i === 12)!
  fern.data.tends = [{ job: 'cut', id: middle.id, age: 1170 }]
  const cut = layout(reading(room), fern)
  expect(sets(cut, 'pinna')).toBeLessThan(sets(whole, 'pinna'))
  expect(count(cut.str, 'X')).toBe(count(whole.str, 'X') + 1)
})

test('the Japanese maple: in leaf in summer and bare in winter; a limb cut through is gone past the cut, a stub left, and the stub shoots next spring', async () => {
  const truth = boot(main(), sim)
  const room = (await load(truth, import.meta.url)).get('main')! as any
  truth.step(DT)
  const tree = { id: 996, kind: 'plant', data: { plant: 'japanese_maple', pos: [0, 0, 0], rot: [0, 0, 0, 1], met: [], got: [], age: 2280, planted: 2280, tends: [] } } as any
  const summer = layout(reading(room), tree)
  expect(summer.cards.filter(c => c.set === 'leaf').length).toBeGreaterThan(0)
  tree.data.age = 2440
  const winter = layout(reading(room), tree)
  expect(winter.cards).toHaveLength(0)
  // a limb cut near the trunk in winter
  const limb = winter.str.find(m => m.s === 'I' && m.p.o === 1)!
  tree.data.tends = [{ job: 'cut', id: limb.id, age: 2440 }]
  const cut = layout(reading(room), tree)
  expect(count(cut.str, 'I')).toBeLessThan(count(winter.str, 'I'))
  expect(count(cut.str, 'X')).toBe(1)
  // next spring the stub breaks into shoots
  tree.data.age = 2600
  const spring = layout(reading(room), tree)
  const stub = spring.str.findIndex(m => m.s === 'X')
  expect(spring.str[stub].p.s).toBe(1)
  expect(spring.str.slice(stub).some(m => m.s === 'L')).toBe(true)
})
