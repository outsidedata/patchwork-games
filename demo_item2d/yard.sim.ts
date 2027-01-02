// The kinds of yard and the yard.scene.json file next to this one.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { wanderer } from './wanderer.sim.ts'
import file from './yard.scene.json' with { type: 'json' }

// Things with no rule of their own: they stand still.
const still: Kind = {}

export const sim: Sim = {
  scenemanager, loader, player, start, soldier: wanderer, blacksmith: wanderer, oldwoman: wanderer, farmer: wanderer,
  cottage: still, mushroom: still, airplane: still, mailbox: still, signpost: still, well: still, tree: still, barrel: still, crate: still, anvil: still, wrench: still, torch: still, sword: still,
}

export const scene = file as unknown as Scene
