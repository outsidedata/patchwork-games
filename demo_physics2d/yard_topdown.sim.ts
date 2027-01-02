// The kinds of yard_topdown and the yard_topdown.scene.json file next to this one: the yard seen from straight before, its ground not turned, on the same files but for the camera. physics2d moves and draws every one of its
// bodies (`world.physics2d.kinds`), so they have no rule of their own.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import file from './yard_topdown.scene.json' with { type: 'json' }

export const sim: Sim = {
  scenemanager, loader, particle2d, player, start,
  crate: {}, barrel: {}, ball: {}, bigball: {}, log: {}, rock: {},
}

export const scene = file as unknown as Scene
