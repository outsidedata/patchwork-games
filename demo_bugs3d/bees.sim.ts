// The kinds of bees and the bees.scene.json file next to this one: main's yard with three flowerbeds, the guide points
// the honeybees fly between; the swarms, rows bugs3d leads and the page's GPU carries out (the honeybees, a cloud of
// gnats, a few stag beetles); and six of main's butterflies, flown on the server one by one, beside them. Every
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
import { bug } from './bug.sim.ts'
import { swarm } from './swarm.sim.ts'
import file from './bees.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, skydome3d, particle3d, world3d, player, start, bug, swarm, crate: {}, table: {}, stump: {}, board: {}, flowers: {} }

export const scene = file as Scene
