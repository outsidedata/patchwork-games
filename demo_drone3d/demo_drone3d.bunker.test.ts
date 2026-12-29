// The scene bunker, booted as its server boots it, with the place `yarn bake demo_drone3d bunker` wrote: each drone hangs in the air
// at the start and is put back there after a crash, hits the bunkers and the land, and flies through a doorway and a window. A plane picked flies level over the roofs from the
// start, and so does one that crashed. The pilot stands on the ground, still, and a drone flies through it.
import { expect, test } from 'vitest'
import { boot, type Scene, type W } from '#engine/engine.ts'
import { connection, load, manager } from '#addons/scenemanager/scenemanager.addon.ts'
import { heightAt } from '#plugins/terrain3d/terrain3d.sim.ts'
import { sim } from './demo_drone3d.sim.ts'
import file from './demo_drone3d.scene.json' with { type: 'json' }
import scene from './bunker.scene.json' with { type: 'json' }
import defs from './assets/demo_drone3d.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

async function seated() {
  const top = structuredClone(file)
  top.prefabs.scenemanager.entry = 'bunker'
  const truth = boot(top as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('bunker')!
  connection(manager(truth), () => {})
  truth.step(DT)
  const me = room.rows.find(r => r.kind === 'player')!
  const run = (seconds: number) => { for (let i = 0; i < Math.round(seconds / DT); i++) truth.step(DT) }
  const over = ({ data: { pos } } = me) => pos[1] - heightAt(room as unknown as W, pos[0], pos[2])
  return { room, me, run, over }
}

test.each(Object.keys(scene.world.drone3d.drones))('%s hangs 15 m over the ground, and flown into it is put back there', async drone => {
  const { me, run, over } = await seated()
  me.data.drone = drone
  run(1)
  expect(over()).toBeGreaterThan(14)
  expect(over()).toBeLessThan(16)
  // A dive's last metre, faster than any of them crashes at.
  Object.assign(me.data, { pos: [me.data.pos[0], me.data.pos[1] - over() + 1, me.data.pos[2]], vel: [0, -30, 0] })
  for (let t = 0; t < 5 && !me.data.crashed; t += DT) run(DT)
  expect(me.data.crashed).toBe(true)
  expect(over()).toBeLessThan(1)
  run(defs.player.down + 0.1)
  expect(me.data.crashed).toBe(false)
  expect(over()).toBeGreaterThan(14)
}, 10000)

test('the second bunker\'s wall and roof stop it, and its doorway and a window let it through', async () => {
  const { me, run } = await seated()
  // Where it is most of a second after it is level at `pos`, going at `vel`.
  const sent = (pos: number[], vel: number[]) => {
    Object.assign(me.data, { pos, vel, rot: [0, 0, 0, 1], spin: [0, 0, 0], crashed: false, down: 0, flight: null })
    run(0.9)
    return me.data.pos
  }
  // Its front is at z −24, its back at −34 and its roof 18.66 m up.
  expect(sent([44, 15, -20], [0, 0, -8])[2]).toBeGreaterThan(-24)
  expect(sent([50, 21, -29], [0, -8, 0])[1]).toBeGreaterThan(18.6)
  expect(sent([50, 15, -20], [0, 0, -8])[2]).toBeLessThan(-25)
  expect(sent([46.5, 15.5, -38], [0, 0, 8])[2]).toBeGreaterThan(-33)
}, 10000)

test.each(Object.entries(scene.world.drone3d.planes))('%s picked while a drone hangs flies level over the roofs, starts so again after a crash, and a drone picked back hangs at the start', async (plane, { cruise }) => {
  const { me, run } = await seated()
  const [, high, near] = me.data.back.pos
  const level = () => {
    expect(Math.abs(me.data.pos[1] - high)).toBeLessThan(1)
    expect(Math.abs(Math.hypot(...(me.data.vel as number[])) - cruise)).toBeLessThan(1)
  }
  run(1)
  me.data.drone = plane
  run(0.1)
  expect(me.data.pos[2]).toBeGreaterThan(near - 3)
  level()
  // Past the last bunker in its way, whose back is at z −71.
  for (let t = 0; t < 8 && me.data.pos[2] > -72; t += DT) run(DT)
  expect(me.data.pos[2]).toBeLessThan(-72)
  level()
  me.data.vel = [0, -60, 0]
  for (let t = 0; t < 5 && !me.data.crashed; t += DT) run(DT)
  expect(me.data.crashed).toBe(true)
  run(defs.player.down + 0.1)
  expect(me.data.pos[2]).toBeGreaterThan(near - 5)
  level()
  run(2)
  me.data.drone = 'racer_5inch_4s'
  run(0.5)
  me.data.pos.forEach((v: number, i: number) => expect(Math.abs(v - me.data.back.pos[i])).toBeLessThan(1))
}, 10000)

test('a drone changed for another flies on from where it is', async () => {
  const { me, run } = await seated()
  Object.assign(me.data, { pos: [30, 25, -40], vel: [0, 0, 0] })
  run(DT)
  me.data.drone = 'racer_5inch_6s'
  run(0.5)
  expect(Math.hypot(me.data.pos[0] - 30, me.data.pos[2] + 40)).toBeLessThan(2)
}, 10000)

test('one pilot stands on the ground and never moves, and a drone flies through it', async () => {
  const { room, me, run, over } = await seated()
  const pilots = room.rows.filter(r => r.kind === 'pilot')
  expect(pilots.length).toBe(1)
  expect(over(pilots[0])).toBeCloseTo(0, 2)
  const was = structuredClone(pilots[0].data), [x, y, z] = was.pos
  Object.assign(me.data, { pos: [x - 3, y + 1.2, z], vel: [8, 0, 0] })
  run(0.9)
  expect(me.data.crashed).toBe(false)
  expect(me.data.pos[0]).toBeGreaterThan(x + 2)
  run(5)
  expect(pilots[0].data).toEqual(was)
}, 10000)
