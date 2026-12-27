// The kinds of cinema and the cinema.scene.json file next to this one: the kit's cinema drone flown in drone3d's mode
// `cinema` over the race's hills.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './cinema.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, skydome3d, player, start }

export const scene = file as unknown as Scene
