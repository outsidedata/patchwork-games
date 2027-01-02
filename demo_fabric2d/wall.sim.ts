// The kinds of wall and the wall.scene.json file next to this one.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './wall.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start, mast1: {}, mast2: {}, mast3: {}, hook: {} }

export const scene = file as unknown as Scene
