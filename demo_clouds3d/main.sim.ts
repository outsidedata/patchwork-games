// The kinds of main and the main.scene.json file next to this one: clouds3d's clouds over terrain3d's land
// (`assets/land.json`, hills round the start and mountains past them that stand up into the clouds), lit by
// skydome3d, and one plane of flight3d's to fly through them, or the ground to look up at them from.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './main.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, skydome3d, player, start }

export const scene = file as unknown as Scene
