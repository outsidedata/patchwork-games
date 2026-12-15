// demo_animal3d: the manager booted as its server boots it. main holds one row of each rigged animal of the
// pro-ng kit, and after five seconds every one still stands where the scene put it, playing its idle verb.
import { describe, expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { possessed } from '#addons/player/player.addon.ts'
import { sim } from './demo_animal3d.sim.ts'
import file from './demo_animal3d.scene.json' with { type: 'json' }
import main from './main.scene.json' with { type: 'json' }
import alligatorVerbs from './assets/alligator.verbs.json' with { type: 'json' }
import ratVerbs from './assets/rat.verbs.json' with { type: 'json' }
import elephantVerbs from './assets/elephant.verbs.json' with { type: 'json' }
import defs from './assets/movement.json' with { type: 'json' }

const DT = file.prefabs.engine.dt
const animals = Object.keys(main.world.walker.kinds)
const verbOf = (kind: string) => (main.prefabs as unknown as Record<string, { verb: string }>)[kind].verb

test('every animal stands where they were put, each on its idle', async () => {
  const truth = boot(structuredClone(file) as Scene, sim)
  const room = (await load(truth, new URL('./', import.meta.url).href)).get('main')!
  const rows = () => room.rows.filter(r => animals.includes(r.kind))
  expect(rows().map(r => r.kind).sort()).toEqual([...animals].sort())
  const start = Object.fromEntries(rows().map(r => [r.kind, [...r.data.pos]]))
  for (let i = 0; i < 300; i++) truth.step(DT)
  for (const r of rows()) {
    const [x, , z] = r.data.pos, [sx, , sz] = start[r.kind]
    expect(Math.hypot(x - sx, z - sz), r.kind).toBeLessThan(0.01)
    expect(r.data.verb, r.kind).toBe(verbOf(r.kind))
  }
})


// The seat enters `movement` and is one of three animals, named by the one word `as` of its row. W walks it at the pace of its move slot's
// verb; a slot pressed plays that slot's verb, once or held; a slot it does not fill does nothing.
type Fill = string | { in?: string; hold: string; out?: string }
const tables: Record<string, Record<string, { dur: number; forward: number }>> = { alligator: alligatorVerbs, rat: ratVerbs, elephant: elephantVerbs }
const animalDefs = defs as unknown as Record<string, { slots: Record<string, Fill> }>

async function seatAs(animal: string) {
  const f = structuredClone(file) as Scene & { prefabs: { scenemanager: { entry: string } } }
  f.prefabs.scenemanager.entry = 'movement'
  const truth = boot(f, sim)
  const room = (await load(truth, new URL('./', import.meta.url).href)).get('movement')!
  const heard: Down[] = []
  const seat = connection(manager(truth), d => heard.push(d))
  const me = () => room.rows.find(r => r.kind === 'player')!
  me().data.as = animal
  let seq = 0
  const press = (action: string, ...args: (number | string)[]) => {
    const last = heard[heard.length - 1]
    seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id: possessed(last.packet.rows)!.id, action, args } })
  }
  truth.step(DT)
  truth.step(DT)
  const until = (done: () => boolean) => {
    for (let i = 0; i < 3000 && !done(); i++) truth.step(DT)
    expect(done()).toBe(true)
  }
  return { truth, me, press, until }
}

describe.each(['alligator', 'rat', 'elephant'])('the seat as the %s', animal => {
  const slots = animalDefs[animal].slots
  const table = tables[animal]
  const move = slots.move as string, stand = slots.stand as string

  test('held forward it goes at the pace of its move slot\'s verb, let go it stands', async () => {
    const { truth, me, press } = await seatAs(animal)
    expect(me().data.verb).toBe(stand)
    const [x0, y0, z0] = [...me().data.pos]
    press('stick', 0, -1)
    truth.step(DT)
    expect(me().data.verb).toBe(move)
    const [x1, , z1] = [...me().data.pos]
    expect(Math.hypot(x1 - x0, z1 - z0)).toBeCloseTo((table[move].forward / table[move].dur) * DT, 6)
    for (let i = 0; i < 60; i++) truth.step(DT)
    const [x2, y2, z2] = me().data.pos
    expect(Math.hypot(x2 - x1, z2 - z1)).toBeCloseTo((table[move].forward / table[move].dur) * 60 * DT, 6)
    expect(y2).toBe(y0)
    press('stick', 0, 0)
    truth.step(DT)
    expect(me().data.verb).toBe(stand)
    const [x3, , z3] = [...me().data.pos]
    for (let i = 0; i < 30; i++) truth.step(DT)
    expect(Math.hypot(me().data.pos[0] - x3, me().data.pos[2] - z3)).toBe(0)
  })

  test('a slot it fills with a once verb plays it once; one it does not fill does nothing', async () => {
    const { truth, me, press, until } = await seatAs(animal)
    press('slot', 'attack')
    truth.step(DT)
    if (slots.attack === undefined) {
      expect(me().data.verb).toBe(stand)
      expect(me().data.doing).toBeNull()
      return
    }
    expect(me().data.verb).toBe(slots.attack)
    until(() => me().data.doing === null)
    truth.step(DT)
    expect(me().data.verb).toBe(stand)
  })

  test('a slot it fills with a state goes in, holds and does not move, comes out; one it does not fill does nothing', async () => {
    const { truth, me, press, until } = await seatAs(animal)
    press('slot', 'sleep')
    truth.step(DT)
    if (slots.sleep === undefined) {
      expect(me().data.verb).toBe(stand)
      expect(me().data.doing).toBeNull()
      return
    }
    const sleep = slots.sleep as { in: string; hold: string; out: string }
    expect(me().data.verb).toBe(sleep.in)
    until(() => me().data.verb === sleep.hold)
    const at = [...me().data.pos]
    press('stick', 0, -1)
    for (let i = 0; i < 30; i++) truth.step(DT)
    expect(me().data.pos).toEqual(at)
    expect(me().data.verb).toBe(sleep.hold)
    press('slot', 'sleep')
    truth.step(DT)
    expect(me().data.verb).toBe(sleep.out)
    until(() => me().data.doing === null)
    press('stick', 0, 0)
    press('stick', 0, -1)
    truth.step(DT)
    truth.step(DT)
    expect(me().data.verb).toBe(move)
  })
})

test('[ and ] change the seat to the previous and next animal, in place, standing', async () => {
  const { truth, me, press } = await seatAs('alligator')
  press('slot', 'attack')
  truth.step(DT)
  const at = [...me().data.pos]
  const list = (defs as unknown as { player: { animals: string[] } }).player.animals
  const seen: string[] = []
  for (const dir of [1, 1, 1, -1]) {
    press('animal', dir)
    truth.step(DT)
    seen.push(me().data.as)
    expect(me().data.pos).toEqual(at)
    expect(me().data.verb).toBe((animalDefs[me().data.as].slots.stand as string))
    expect(me().data.doing).toBeNull()
  }
  expect(seen).toEqual([list[1], list[2], list[3], list[2]])
  for (let i = 0; i < list.length - 2; i++) press('animal', 1)
  truth.step(DT)
  expect(me().data.as).toBe(list[0])
})

// The pond: `assets/pond.json`'s heightmap, its middle 45 m ahead of the start, its floor 0.2 m over the waterline, its water deeper than any animal's wade
// from z = 30 to z = 60 along x = 0. An animal is put at the shore at z = 20, facing the water.
type Water = { wade: number; float: number; climb: number }
const waterOf = (animal: string) => (defs as unknown as Record<string, { water: Water }>)[animal].water
const slotsOf = (animal: string) => animalDefs[animal].slots as Record<string, string>
const listOf = (animal: string, slot: string) => animalDefs[animal].slots[slot] as string[]
const airOf = (animal: string) => (defs as unknown as Record<string, { air: { floor: number; reach: number; sag: number } }>)[animal].air

async function atShore(animal: string) {
  const seat = await seatAs(animal)
  seat.me().data.pos = [0, 0, 20]
  seat.truth.step(DT)
  return seat
}

test('the duck held forward walks into the pond, paddles across on its surface verb, and walks out the far side', async () => {
  const { truth, me, press } = await atShore('duck')
  const shore = me().data.pos[1]
  press('stick', 0, -1)
  const modes: string[] = []
  let paddled = false
  for (let i = 0; i < 400 / DT && me().data.pos[2] < 70; i++) {
    truth.step(DT)
    const d = me().data
    if (modes[modes.length - 1] !== d.mode) modes.push(d.mode)
    if (d.mode === 'paddle') {
      paddled = true
      expect(d.verb).toBe(slotsOf('duck').paddle)
      expect(d.pos[1]).toBeCloseTo(-waterOf('duck').float, 6)
    } else expect(d.verb).toBe(slotsOf('duck').move)
  }
  expect(paddled).toBe(true)
  expect(modes).toEqual(['walk', 'paddle', 'walk'])
  expect(me().data.pos[2]).toBeGreaterThan(60)
  expect(me().data.pos[1]).toBe(shore)
})

test('the rat held forward goes no further into the pond than it wades', async () => {
  const { truth, me, press } = await atShore('rat')
  press('stick', 0, -1)
  for (let i = 0; i < 120 / DT; i++) truth.step(DT)
  expect(me().data.mode).toBe('walk')
  expect(me().data.pos[2]).toBeGreaterThan(25)
  expect(me().data.pos[1]).toBeGreaterThanOrEqual(-waterOf('rat').wade - 0.01)
})

test('the duck takes off with K on its takeoff verbs, climbs under S, turns under A, comes down under W to its floor and lands only on K near it', async () => {
  const { truth, me, press, until } = await seatAs('duck')
  const air = airOf('duck')
  press('slot', 'fly')
  truth.step(DT)
  expect(me().data.mode).toBe('fly')
  expect(me().data.verb).toBe(listOf('duck', 'takeoff')[0])
  until(() => me().data.flight === 'flap')
  expect(me().data.pos[1]).toBeGreaterThan(0.5)
  press('stick', 0, 1)
  for (let i = 0; i < 120; i++) truth.step(DT)
  expect(me().data.verb).toBe(slotsOf('duck').fly)
  expect(me().data.pos[1]).toBeGreaterThan(air.reach + 1)
  // high up, K does nothing
  press('slot', 'fly')
  truth.step(DT)
  expect(me().data.flight).not.toBe('land')
  const yaw = me().data.yaw
  press('stick', -1, 0)
  for (let i = 0; i < 30; i++) truth.step(DT)
  expect(me().data.yaw).toBeGreaterThan(yaw)
  press('stick', 0, -1)
  for (let i = 0; i < 600; i++) truth.step(DT)
  expect(me().data.mode).toBe('fly')
  const low = me().data.pos[1]
  press('slot', 'fly')
  truth.step(DT)
  expect(me().data.verb).toBe(listOf('duck', 'land')[0])
  until(() => me().data.mode === 'walk')
  // it held at its floor over the ground it then landed on
  expect(low - me().data.pos[1]).toBeCloseTo(air.floor, 1)
})

test('the goose let go coasts on its glide, sinks, and flaps back up; the duck, with no glide, flaps', async () => {
  for (const bird of ['goose', 'duck']) {
    const { truth, me, press, until } = await seatAs(bird)
    press('slot', 'fly')
    truth.step(DT)
    until(() => me().data.flight === 'flap')
    press('stick', 0, 1)
    for (let i = 0; i < 120; i++) truth.step(DT)
    press('stick', 0, 0)
    const base = me().data.pos[1]
    until(() => me().data.flight === 'coast')
    expect(me().data.verb).toBe(bird === 'goose' ? slotsOf('goose').glide : slotsOf('duck').fly)
    until(() => me().data.flight === 'flap')
    expect(me().data.pos[1]).toBeLessThan(base)
    expect(me().data.verb).toBe(slotsOf(bird).fly)
    until(() => me().data.flight === 'coast')
    expect(me().data.pos[1]).toBeGreaterThanOrEqual(base - airOf(bird).sag)
  }
})

test('the bear has no fly verb: K does nothing', async () => {
  const { truth, me, press } = await seatAs('bear')
  press('slot', 'fly')
  truth.step(DT)
  expect(me().data.mode).toBe('walk')
})

test('the alligator dives with Q, swims forward under W and not under S, rises under E and paddles again', async () => {
  const { truth, me, press, until } = await atShore('alligator')
  press('stick', 0, -1)
  until(() => me().data.mode === 'paddle')
  for (let i = 0; i < 4 / DT; i++) truth.step(DT)
  press('stick', 0, 0)
  press('rise', -1)
  truth.step(DT)
  expect(me().data.mode).toBe('swim')
  for (let i = 0; i < 60; i++) truth.step(DT)
  const surface = -waterOf('alligator').float
  expect(me().data.pos[1]).toBeLessThan(surface)
  expect(me().data.verb).toBe(slotsOf('alligator').swim)
  press('rise', 0)
  const z0 = me().data.pos[2]
  press('stick', 0, 1)
  for (let i = 0; i < 30; i++) truth.step(DT)
  expect(me().data.pos[2]).toBe(z0)
  press('stick', 0, -1)
  for (let i = 0; i < 30; i++) truth.step(DT)
  expect(me().data.pos[2]).toBeGreaterThan(z0)
  press('stick', 0, 0)
  press('rise', 1)
  until(() => me().data.mode === 'paddle')
  expect(me().data.pos[1]).toBeCloseTo(surface, 6)
})

test('the duck has no underwater verb: Q at the surface does nothing', async () => {
  const { truth, me, press, until } = await atShore('duck')
  press('stick', 0, -1)
  until(() => me().data.mode === 'paddle')
  press('stick', 0, 0)
  press('rise', -1)
  for (let i = 0; i < 30; i++) truth.step(DT)
  expect(me().data.mode).toBe('paddle')
})
