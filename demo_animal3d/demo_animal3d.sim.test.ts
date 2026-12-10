// demo_animal3d: the manager booted as its server boots it. main holds one row of each rigged animal of the
// pro-ng kit, and after five seconds every one still stands where the scene put it, playing its idle.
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
const animals = Object.keys(main.world.anim.kinds)
const clipOf = (kind: string) => (main.prefabs as unknown as Record<string, { clip: string }>)[kind].clip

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
    expect(r.data.clip, r.kind).toBe(clipOf(r.kind))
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
  const seen: string[] = []
  for (const dir of [1, 1, 1, -1]) {
    press('animal', dir)
    truth.step(DT)
    seen.push(me().data.as)
    expect(me().data.pos).toEqual(at)
    expect(me().data.verb).toBe((animalDefs[me().data.as].slots.stand as string))
    expect(me().data.doing).toBeNull()
  }
  expect(seen).toEqual(['rat', 'elephant', 'alligator', 'elephant'])
})
