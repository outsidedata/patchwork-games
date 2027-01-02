// The kinds of field and the field.scene.json file next to this one.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { hoist, slab } from './lift.sim.ts'
import file from './field.scene.json' with { type: 'json' }

// Things with no rule of their own: they stand still.
const still: Kind = {}

export const sim: Sim = { scenemanager, loader, player, start, slab, hoist, lawn: still, wall: still, fence: still, step: still, box: still, post: still, incline: still, deck: still, ring: still }

export const scene = file as unknown as Scene
