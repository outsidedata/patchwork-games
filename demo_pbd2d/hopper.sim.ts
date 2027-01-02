// The kinds of hopper and the hopper.scene.json file next to this one.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { paddle } from './paddle.sim.ts'
import file from './hopper.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start, paddle }

export const scene = file as unknown as Scene
