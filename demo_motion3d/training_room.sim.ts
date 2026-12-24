// The kinds of training_room and the training_room.scene.json file next to this one: the library's `training_room` solver
// baked into a world3d place (`assets/demo_motion3d.bake.ts`, `PLACES`), and the seat's body in it.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './training_room.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start }

export const scene = file as Scene
