// The kinds of stage and the stage.scene.json file next to this one: a rally stage and the car a seat drives on it. The road, its
// surfaces and the car are drive3d's sheets, `world.drive3d` in the scene file.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import file from './stage.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player }

export const scene = file as unknown as Scene
