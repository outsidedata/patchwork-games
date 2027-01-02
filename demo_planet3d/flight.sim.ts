// The flight scene: flight3d's jet over the south of France, and the whole planet to fly round. The seat's `player` row holds the scene's `plane`. Every number is flight.scene.json's, or a file's it
// names: the planet's land is assets/planet.json.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { ocean3d } from '#plugins/ocean3d/ocean3d.sim.ts'
import { planet3d } from '#plugins/planet3d/planet3d.sim.ts'
import { plane } from './plane.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './flight.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, ocean3d, planet3d, player, start, plane }

export const scene = file as Scene
