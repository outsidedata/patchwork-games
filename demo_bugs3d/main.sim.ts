// The kinds of main and the main.scene.json file next to this one: the seat's eye, its `player` row; where it starts;
// the bugs, rows bugs3d flies and draws; the web, strung between the crate and the table, which holds the bugs that
// fly into it once it is built; and the crate, table, stumps and board they land on, shapes3d's shapes with no
// rule. Every number of them that never changes is its definition in `assets/demo_bugs3d.json`, the bug sheet
// `assets/bugs.json`, or the scene's `world`.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { bug } from './bug.sim.ts'
import { web } from './web.sim.ts'
import file from './main.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, skydome3d, particle3d, world3d, player, start, bug, web, crate: {}, table: {}, stump: {}, board: {} }

export const scene = file as Scene
