// The kinds of bunker and the bunker.scene.json file next to this one: drone3d's drones flown round, into and through six
// concrete bunkers on grass, the library's stronghold solver `fpv_tracks/bunker`, built by the bake into the place `bunker.art` of
// world3d's (`world.world3d`). The land, the sky and what the drones hit are the place's. The drones' pilot stands under
// where they start.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { pilot } from './pilot.sim.ts'
import file from './bunker.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start, pilot }

export const scene = file as unknown as Scene
