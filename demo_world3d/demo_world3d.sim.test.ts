// demo_world3d: the manager booted as its page boots it and main, the light lab, loaded as `yarn bake demo_world3d`
// wrote it. Its bear, dog, bird and bugs go about it on their own verbs.
import { expect, test } from 'vitest'
import { boot, type Row, type Scene, type W } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { animalsOf, bugsOf, type Bugs } from '#plugins/world3d/world3d.sim.ts'
import { paceOf } from '#plugins/animal3d/animal3d.npc3d.ts'
import { sim } from './demo_world3d.sim.ts'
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

test("in the light lab, its solver's bear stands at its den in the crowded room and goes between its dens on the animals' own verbs; its bugs live at their homes", async () => {
  const { truth, room } = await main()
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
  const { truth, room } = await main()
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

// The light lab has physics because its solver says so (`w3d_physics`): main's scene file says nothing of it. Balls let go
// in it come to rest on the land, on the sun room's floor and on its wall's top, and one rolled at that wall is stopped.
test("the light lab has physics from its solver's hint alone, and it and its land are solid", async () => {
  const { truth, room } = await main()
  const w = room as unknown as W
  const R = 0.2
  w.world.box3d.kinds.wheel = { type: 'dynamic', angularDamping: 2, linearDamping: 0.2, shapes: [{ sphere: { center: [0, 0, 0], radius: R } }] }
  const ball = (pos: number[], vel = [0, 0, 0]) => w.spawn('wheel', { pos, rot: [0, 0, 0, 1], vel, spin: [0, 0, 0], awake: true })
  const land = ball([7, 3, -1]), floor = ball([7.29, 1.5, -6.975]), wall = ball([10.43, 4, -9.475]), rolled = ball([7.29, 1, -6.975], [6, 0, 0])
  let far = 0
  for (let i = 0; i < 6 / DT; i++) { truth.step(DT); far = Math.max(far, rolled.data.pos[0]) }
  expect(land.data.pos[1]).toBeCloseTo(R, 1)
  expect(floor.data.pos[1]).toBeCloseTo(R + 0.02, 1)
  expect(wall.data.pos[1]).toBeCloseTo(3.2 + R, 1)
  expect(far).toBeGreaterThan(9)
  expect(far).toBeLessThan(10.1)
}, 60000)
