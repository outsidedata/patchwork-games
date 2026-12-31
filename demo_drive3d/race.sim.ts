// The kinds of race and the race.scene.json file next to this one: five cars the game drives on a grid, and the seat's own car
// behind them.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { cpu } from './cpu.sim.ts'
import file from './race.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, cpu }

export const scene = file as unknown as Scene
