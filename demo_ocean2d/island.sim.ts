// The kinds of island and the island.scene.json file next to this one: a sea from above round an island, and everything that floats there.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { ocean2d } from '#plugins/ocean2d/ocean2d.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { speedboat } from './speedboat.sim.ts'
import { crate } from './crate.sim.ts'
import file from './island.scene.json' with { type: 'json' }

// Things with no rule of their own: they stand still.
const still: Kind = {}

export const sim: Sim = {
  scenemanager, loader, ocean2d, particle2d, player, start, speedboat, crate, barrel: crate, container_red: crate, container_blue: crate, rowing_boat: crate, rib: crate, pontoon_boat: crate, sloop: crate,
  trawler: crate, buoy_red: crate, buoy_green: crate, jetty: still, palm: still, boulder: still, lighthouse: still, umbrella: still, ring_post: still, bollard: still,
}

export const scene = file as unknown as Scene
