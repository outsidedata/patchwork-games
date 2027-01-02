// The kinds of hill and the hill.scene.json file next to this one: hills, a rope bridge, a jump and a tower, seen from the side. physics2d moves and draws every one of its
// bodies (`world.physics2d.kinds`), so they have no rule of their own.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle2d } from '#plugins/particle2d/particle2d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { bridge } from './bridge.sim.ts'
import file from './hill.scene.json' with { type: 'json' }

export const sim: Sim = {
  scenemanager, loader, particle2d, player, start, bridge,
  crate: {}, beam: {}, deck: {}, ball: {}, boulder: {}, plank: {}, post: {}, hinge: {},
}

export const scene = file as unknown as Scene
