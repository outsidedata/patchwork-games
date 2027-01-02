// The kinds of town and the town.scene.json file next to this one.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { world2d } from '#plugins/world2d/world2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './town.scene.json' with { type: 'json' }

// A streetlight's light: where it hangs, and what it sheds, its `holding` (`world.world2d.lights`).
const lamp: Kind = {}

export const sim: Sim = { scenemanager, loader, world2d, player, start, lamp }

export const scene = file as unknown as Scene
