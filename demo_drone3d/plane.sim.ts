// The kinds of plane and the plane.scene.json file next to this one: drone3d's FPV planes, a flying wing and a Bixler, flown over
// the race's hills with no gates.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { skydome3d } from '#plugins/skydome3d/skydome3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './plane.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, skydome3d, player, start }

export const scene = file as unknown as Scene
