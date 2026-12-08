// The kinds of ants and the ants.scene.json file next to this one: main's yard, its shapes for the ants to climb, and
// a trail, the spline over them the wood ants follow; two colonies, rows the page's GPU carries out member by member,
// each walking by itself. A colony has no rule: its row stays at its home, and its members walk about it. Every
// number of them that never changes is its definition in `assets/demo_bugs3d.json`, the bug sheet `assets/bugs.json`,
// or the scene's `world`.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './ants.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, skydome3d, particle3d, world3d, player, start, colony: {}, crate: {}, table: {}, stump: {}, board: {}, trail: {} }

export const scene = file as Scene
