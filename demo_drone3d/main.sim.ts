// The kinds of main and the main.scene.json file next to this one: a drone flown round a circuit of gates over
// hills. What stands on it is `assets/circuit.actors.json`.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { gate } from './gate.sim.ts'
import file from './main.scene.json' with { type: 'json' }

// What the gates are made of, and the poles at the turns: shapes3d's shapes, standing still.
const post: Kind = {}
const bar: Kind = {}
const flag: Kind = {}

export const sim: Sim = { scenemanager, loader, skydome3d, player, start, gate, post, bar, flag }

export const scene = file as Scene
