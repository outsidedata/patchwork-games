// demo_world3d: the manager booted as its page boots it and main loaded, on pro-ng's town as
// `yarn bake demo_world3d` wrote it, which world3d hands shapes3d and nav3d. A seat joins on the town's start place and
// stands on it; and the visitors go about the town until one reaches a place along nav3d's route. In the tavern, its
// people loiter on the verbs of its crowd file.
import { expect, test } from 'vitest'
import { boot, type Row, type Scene, type W } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { graph } from '#plugins/nav3d/nav3d.sim.ts'
import { bodies } from '#plugins/npc3d/npc3d.sim.ts'
import { GRAPH, animalsOf, bugsOf, type Bugs } from '#plugins/world3d/world3d.sim.ts'
import { paceOf } from '#plugins/animal3d/animal3d.npc3d.ts'
import { sim } from './demo_world3d.sim.ts'
import { root } from './player.sim.ts'
import file from './demo_world3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

// The game booted with its entry `entry` and a seat in it, which steps only while a seat is in it.
async function main(entry = 'main') {
  const top = { ...file, prefabs: { ...file.prefabs, scenemanager: { ...file.prefabs.scenemanager, entry } } }
  const truth = boot(top as Scene, sim)
  const room = (await load(truth, import.meta.url)).get(entry)!
  const heard: Down[] = []
  const seat = connection(manager(truth), d => heard.push(d))
  truth.step(DT)
  return { truth, room, heard, seat }
}

test('a seat starts on the town\'s start place and stands there', async () => {
  const { truth, room } = await main()
  const me = () => room.rows.find(r => r.kind === 'player')!
  const w = { world: room.world, find: (kind: string) => room.rows.find(r => r.kind === kind)! } as unknown as W
  const [px, , pz] = root(w, GRAPH).point.at
  expect(me().data.pos[0]).toBeCloseTo(px, 5)
  expect(me().data.pos[2]).toBeCloseTo(pz, 5)
  for (let i = 0; i < 1 / DT; i++) truth.step(DT)
  expect(me().data.grounded).toBe(true)
  expect(me().data.pos[0]).toBeCloseTo(px, 2)
  expect(me().data.pos[2]).toBeCloseTo(pz, 2)
})

test('a visitor walks the town to one of its places and stops on it, its course written once a leg', async () => {
  const { truth, room } = await main()
  // a rule's view of the truth, as far as the loader and nav3d read it
  const w = { world: room.world, find: (kind: string) => room.rows.find(r => r.kind === kind)! } as unknown as W
  const places = graph(w, GRAPH).places
  const visitors = room.rows.filter(r => r.kind === 'visitor') as Row[]
  const time = () => room.rows.find(r => r.kind === 'npc3d')!.data.time
  const node = (going: number) => places[going].point
  // each visitor's walk: the row's lane (z) it set out from, how many times its course was written and how many legs
  type Walk = { from: number; writes: number; legs: number; since: number; leg: number }
  const walks = new Map<number, Walk>()
  let arrived: { v: Row; walk: Walk } | undefined
  for (let i = 0; i < 120 / DT && !arrived; i++) {
    truth.step(DT)
    for (const v of visitors) {
      let walk = walks.get(v.id)
      if (typeof v.data.going === 'number' && v.data.speed > 0 && !walk) walks.set(v.id, walk = { from: v.data.pos[2], writes: 1, legs: 1, since: v.data.since, leg: v.data.route?.leg ?? 0 })
      if (!walk) continue
      if (v.data.since !== walk.since) { walk.writes++; walk.since = v.data.since }
      if ((v.data.route?.leg ?? walk.leg) !== walk.leg) { walk.legs++; walk.leg = v.data.route.leg }
      if (v.data.speed === 0) {
        walks.delete(v.id)
        if (Math.abs(node(v.data.going).at[2] - walk.from) > 1) arrived = { v, walk }
      }
    }
  }
  expect(arrived).toBeDefined()
  const { v, walk } = arrived!
  // it stands on its place, at its height
  const [x, y, z] = bodies.crowd3d.where(v, time())
  const at = node(v.data.going).at
  expect(x).toBeCloseTo(at[0], 5)
  expect(z).toBeCloseTo(at[2], 5)
  expect(y).toBeCloseTo(at[1], 5)
  // its course was written as it set out on each leg and as it stopped, never every step
  expect(walk.legs).toBeGreaterThan(1)
  expect(walk.writes).toBeLessThanOrEqual(walk.legs + 1)
})

test('in the tavern, each person loiters on a clip of a loiter verb of its landmark: a drinker seated, the barmaid serving or talking', async () => {
  const { truth, room } = await main('tavern')
  const people = room.rows.filter(r => r.kind === 'person') as Row[]
  expect(people.length).toBeGreaterThan(1)
  const SEATED = ['sittingDrinking', 'sittingTalking', 'sittingLaughing']
  const BAR = ['bartending', 'talking']
  for (let i = 0; i < 60 / DT; i++) {
    truth.step(DT)
    for (const p of people) {
      expect(p.data.speed).toBe(0)
      expect(p.data.at === 'tavern_bar' ? BAR : SEATED).toContain(p.data.clip)
    }
  }
})

test("in the light lab, its solver's bear stands at its den in the crowded room and goes between its dens on the animals' own verbs; its bugs live at their homes", async () => {
  const { truth, room } = await main('lightlab')
  const animals = animalsOf(room as unknown as W)
  const bugs = bugsOf(room as unknown as W)
  expect(animals.animals.map(a => a.animal).sort()).toEqual(['bear', 'bird', 'dog'])
  const bears = room.rows.filter(r => r.kind === 'bear') as Row[]
  expect(bears.length).toBe(1)
  const bear = bears[0]
  expect(bear.data.at.startsWith('crowded room/')).toBe(true)
  // the bear's own clips of the animals' verbs, and none of the people's
  const clips = Object.values(bear.data.clips as Record<string, string[]>).flat()
  const flies = room.rows.filter(r => r.kind === 'bug' && bugs.bugs.find(b => b.home === homeOf(bugs, r))?.bug === 'fly')
  const butterflies = room.rows.filter(r => r.kind === 'bug' && bugs.bugs.find(b => b.home === homeOf(bugs, r))?.bug === 'butterfly')
  expect(flies.length).toBe(6)
  expect(butterflies.length).toBe(12)
  const dens = new Set<string>([bear.data.at])
  for (let i = 0; i < 120 / DT; i++) {
    truth.step(DT)
    dens.add(bear.data.at)
    if (bear.data.doing === 'den') expect(clips).toContain(bear.data.clip)
  }
  expect(dens.size).toBeGreaterThan(1)
  for (const b of [...flies, ...butterflies]) {
    const [x, , z] = b.data.pos, [hx, , hz] = b.data.home
    expect(Math.hypot(x - hx, z - hz)).toBeLessThan(3)
  }
}, 120000)

// the home a bug was spawned at, by its `home` point
const homeOf = (bugs: Bugs, r: Row) => Object.entries(bugs.landmarks).find(([, h]) => h.at.every((v, i) => v === r.data.home[i]))?.[0]

// Each animal's speed over the ground while it goes between its dens, sampled each step it walks or flies with a goal,
// against the pace of the clip it was told to go on: every animal goes at its own clip's speed, no speed given it.
test("in the light lab, the bear, the dog and the bird each go at the speed of the clip they go on; the bird flies, lands and walks", async () => {
  const { truth, room } = await main('lightlab')
  const w = room as unknown as W
  const of = (kind: string) => room.rows.find(r => r.kind === kind) as Row
  const kinds = ['bear', 'dog', 'bird']
  const near: Record<string, number> = Object.fromEntries(kinds.map(k => [k, 0]))
  const steps: Record<string, number> = Object.fromEntries(kinds.map(k => [k, 0]))
  // each step it walks on its gears: the clip anim plays goes as fast as its pace, so it plays at rate 1, its feet planted
  const played: Record<string, number> = Object.fromEntries(kinds.map(k => [k, 0]))
  const planted: Record<string, number> = Object.fromEntries(kinds.map(k => [k, 0]))
  let flew = false, landed = false, walked = false
  for (let i = 0; i < 240 / DT; i++) {
    truth.step(DT)
    for (const kind of kinds) {
      const me = of(kind)
      if (me.data.goal === null || !me.data.clip) continue
      const told = me.data.pace as number
      const [vx, , vz] = me.data.vel as number[]
      const speed = Math.hypot(vx, vz)
      // a step past the start's speeding up and the end's slowing down: at the clip's pace within 5%
      if (speed > 0.5 * told) {
        steps[kind]++
        if (Math.abs(speed - told) <= 0.05 * told) near[kind]++
        if (me.data.state === 'loco' && me.data.grounded) {
          played[kind]++
          if (Math.abs(paceOf(me, w, me.data.clip) - told) <= 0.05 * told) planted[kind]++
        }
      }
    }
    const bird = of('bird')
    if (!bird.data.grounded) flew = true
    if (flew && bird.data.grounded) landed = true
    if (landed && bird.data.walking && bird.data.goal !== null) walked = true
  }
  for (const kind of kinds) {
    expect(steps[kind], kind).toBeGreaterThan(0)
    expect(near[kind] / steps[kind], kind).toBeGreaterThan(0.8)
    if (played[kind]) expect(planted[kind] / played[kind], kind).toBeGreaterThan(0.95)
  }
  expect(played.dog).toBeGreaterThan(0)
  expect(played.bear).toBeGreaterThan(0)
  expect(played.bird).toBeGreaterThan(0)
  expect([paceOf(of('dog'), w, 'walk_fwd_01'), paceOf(of('dog'), w, 'trot_fwd_01')]).toContain(of('dog').data.pace)
  expect(flew).toBe(true)
  expect(landed).toBe(true)
  expect(walked).toBe(true)
}, 240000)
