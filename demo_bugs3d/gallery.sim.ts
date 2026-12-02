// The kinds of gallery and the gallery.scene.json file next to this one: every bug of the sheet perched on the ground
// in rows, resting longer than anyone watches and frightened by nothing, so each is looked at still; each swarm
// species held in rows at the top, in each state its parts show (a `colony` row with `hold`, which no rule moves);
// the seat's eye,
// its `player` row; where it starts. Every number of them that never changes is its definition in
// `assets/demo_bugs3d.json`, the bug sheet `assets/bugs.json`, or the scene's `world`.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { bug } from './bug.sim.ts'
import file from './gallery.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, player, start, bug, colony: {} }

export const scene = file as Scene
