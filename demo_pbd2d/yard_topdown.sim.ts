// The kinds of yard_topdown and the yard_topdown.scene.json file next to this one.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './yard_topdown.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start, crate: {}, barrel: {} }

export const scene = file as unknown as Scene
