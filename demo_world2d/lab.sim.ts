// The kinds of lab and the lab.scene.json file next to this one: the library's light lab, a row of rooms each built to try one condition of light inside,
// drawn in two dimensions by world2d (`world.world2d`).
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { sky2d } from '#plugins/sky2d/sky2d.sim.ts'
import { world2d } from '#plugins/world2d/world2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { person } from './person.sim.ts'
import file from './lab.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, particle2d, sky2d, world2d, player, start, person }

export const scene = file as unknown as Scene
