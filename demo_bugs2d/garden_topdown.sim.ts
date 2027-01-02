// The kinds of garden_topdown and the garden_topdown.scene.json file next to this one.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { butterfly } from './butterfly.sim.ts'
import { swarm } from './swarm.sim.ts'
import { web } from './web.sim.ts'
import file from './garden_topdown.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start, butterfly, swarm, web }

export const scene = file as unknown as Scene
