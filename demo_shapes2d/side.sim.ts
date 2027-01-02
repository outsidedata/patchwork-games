// The kinds of side and the side.scene.json file next to this one.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { tilemap } from '#plugins/tilemap/tilemap.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { lift, raft } from './lift.sim.ts'
import file from './side.scene.json' with { type: 'json' }

// Things with no rule of their own: they stand still.
const still: Kind = {}

export const sim: Sim = { scenemanager, loader, tilemap, player, start, lift, raft, kerb: still, pillar: still, ledge: still, boulder: still, ramp: still, roof: still, crate: still, glade: still }

export const scene = file as unknown as Scene
