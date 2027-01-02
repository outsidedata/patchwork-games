// The kinds of coast and the coast.scene.json file next to this one: a sea from the side, off a beach, and everything that floats there.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { ocean2d } from '#plugins/ocean2d/ocean2d.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { speedboat } from './speedboat.sim.ts'
import { crate } from './crate.sim.ts'
import file from './coast.scene.json' with { type: 'json' }

// Things with no rule of their own: they stand still.
const still: Kind = {}

export const sim: Sim = {
  scenemanager, loader, ocean2d, particle2d, player, start, speedboat, crate, barrel: crate, container_red: crate, container_blue: crate, rowing_boat: crate, pontoon_boat: crate, sloop: crate, trawler: crate,
  buoy_red: crate, buoy_green: crate, jetty: still, palm: still, boulder: still, lighthouse: still, ring_post: still,
}

export const scene = file as unknown as Scene
