// The kinds of swarm and the swarm.scene.json file next to this one: a grid of cars the game drives, and the seat's own car on
// the road ahead of them.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { cpu } from './cpu.sim.ts'
import file from './swarm.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, cpu }

export const scene = file as unknown as Scene
