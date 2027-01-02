// The tour: an eye to go anywhere on the planet with, from a person's height to space. The seat's `player` row holds the scene's `eye`. Every number is tour.scene.json's, or a file's it
// names: the planet's land is assets/planet.json.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { ocean3d } from '#plugins/ocean3d/ocean3d.sim.ts'
import { planet3d } from '#plugins/planet3d/planet3d.sim.ts'
import { eye } from './eye.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './tour.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, ocean3d, planet3d, player, start, eye }

export const scene = file as Scene
