// The kinds of endless and the endless.scene.json file next to this one.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './endless.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, particle2d, player, start }

export const scene = file as unknown as Scene
