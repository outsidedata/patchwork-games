// The light lab as world3d draws it, which the bake shoots lab's layers from (`demo_world2d.bake.ts`). The game never lists it.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { world3d } from '#plugins/world3d/world3d.sim.ts'
import file from './town3d.scene.json' with { type: 'json' }

// Nobody is in it.
const player: Kind = {}
const start: Kind = {}

export const sim: Sim = { scenemanager, loader, particle3d, world3d, player, start }

export const scene = file as unknown as Scene
