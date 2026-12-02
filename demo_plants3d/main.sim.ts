// The kinds of main and the main.scene.json file next to this one: the seat's eye, its `player` row; where it starts;
// the plant, a row plants3d grows and draws; the posts and wires of the trellis it grows on the stakes the hand puts in and the pots, shapes3d's shapes with no rule. Every number of them that never changes is its definition in
// `assets/demo_plants3d.json`, which the scene's `world.defs` names.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { plant } from './plant.sim.ts'
import file from './main.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start, plant, post: {}, stake: {}, pot: {}, wire: {} }

export const scene = file as Scene
