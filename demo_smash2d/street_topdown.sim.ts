// The kinds of street_topdown and the street_topdown.scene.json file next to this one.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { smash2d } from '#plugins/smash2d/smash2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './street_topdown.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, smash2d, player, start, building: {} }

export const scene = file as unknown as Scene
