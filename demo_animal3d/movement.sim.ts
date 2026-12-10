// The kinds of movement and the movement.scene.json file next to this one: the checkerboard floor and one alligator,
// the seat's `player` row (`rider.sim.ts`), walked with W, A, S and D at its gait clips' pace, the camera behind it.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { rider } from './rider.sim.ts'
import { start } from './start.sim.ts'
import file from './movement.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player: rider, start }

export const scene = file as Scene
