// The kinds of yard and the yard.scene.json file next to this one: a concrete yard with ramps, seen isometrically, and things to knock over. physics2d moves and draws every one of its
// bodies (`world.physics2d.kinds`), so they have no rule of their own.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './yard.scene.json' with { type: 'json' }

export const sim: Sim = {
  scenemanager, loader, particle2d, player, start,
  crate: {}, barrel: {}, ball: {}, bigball: {}, log: {}, rock: {},
}

export const scene = file as unknown as Scene
