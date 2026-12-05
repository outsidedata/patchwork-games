// The kinds of the mall.scene.json file next to this one: stronghold's mall (the library's
// `stronghold/solvers/mall`), built from its solver by the bake, the place `mall.art` of world3d's
// (`world.world3d`), with no people. Every file of it is under `assets/mall/`. Its definitions are main's (`assets/demo_world3d.json`).
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './mall.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, skydome3d, particle3d, player, start }

export const scene = file as Scene
