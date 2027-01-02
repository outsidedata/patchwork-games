// The kinds of limits and the limits.scene.json file next to this one: one car on a flat yard, and along the lane a wedge under its left wheels
// alone, a kicker with its landing and two steep dunes. The car is demo_imprint3d's hatch, with the `limits` box3dvehicle holds it in
// (`world.box3dvehicle.vehicles.hatch`), and the seat turns them on and off (`player.sim.ts`).
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { box3d } from '#plugins/box3d/box3d.sim.ts'
import { box3dvehicle } from '#plugins/box3dvehicle/box3dvehicle.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { weather3d } from '#plugins/weather3d/weather3d.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './limits.scene.json' with { type: 'json' }

export const sim: Sim = {
  scenemanager, loader, box3d, box3dvehicle, skydome3d, weather3d, particle3d, player, start,
  chassis: {}, wheel: {}, joint: {},
  yard: {}, ramp: {}, landing: {}, wedge: {}, dune: {}, far: {},
}

export const scene = file as unknown as Scene
