// The kinds of village and the village.scene.json file next to this one.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { camp } from './camp.sim.ts'
import { person } from './person.sim.ts'
import file from './village.scene.json' with { type: 'json' }

// Things with no rule of their own: they stand still.
const still: Kind = {}

export const sim: Sim = {
  scenemanager, loader, particle2d, player, start, camp, farmer: person, oldwoman: person, blacksmith: person, guard: person, brute: person,
  cottage: still, mushroom: still, well: still, signpost: still, barrel: still, crate: still, mailbox: still, bell: still, campfire: still,
}

export const scene = file as unknown as Scene
