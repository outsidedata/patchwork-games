// The kinds of the court and the isometric.scene.json file next to this one: the court seen in render2d's mode `isometric`. The court, its effects and its
// numbers are `assets/court.shapes2d.json`, `assets/court.effects.json` and `assets/court.json`, which isometric and topdown share.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { gpuparticle2d } from '#plugins/gpuparticle2d/gpuparticle2d.sim.ts'
import { player } from './player.sim.ts'
import { shelf } from './shelf.sim.ts'
import { kite } from './kite.sim.ts'
import { bouncer } from './bouncer.sim.ts'
import { cart } from './cart.sim.ts'
import file from './isometric.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, gpuparticle2d, player, shelf, kite, bouncer, cart }

export const scene = file as unknown as Scene
