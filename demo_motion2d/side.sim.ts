// The kinds of side and the side.scene.json file next to this one.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { shot } from '#plugins/fight2d/fight2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { dummy } from './dummy.sim.ts'
import { lift } from './lift.sim.ts'
import file from './side.scene.json' with { type: 'json' }

// Things with no rule of their own: they stand still.
const still: Kind = {}

export const sim: Sim = { scenemanager, loader, player, start, dummy, shot, lift, crate: still, barrel: still, chair: still, cart: still, well: still, hay: still, brazier: still, ladder: still }

export const scene = file as unknown as Scene
