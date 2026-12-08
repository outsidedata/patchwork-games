// The kinds of pier and the pier.scene.json file next to this one: open's sea under its fixed light, with
// shapes3d's shapes standing in it, three round piles, a square post, a wall and a ramp running down into the
// water, each drawn by solids. The sea draws its foam round each where it meets the water, through shapes3d's
// mod for ocean3d (`world.ocean3d.mods`, `world.ocean3d.wash`). The shapes are rows that no rule moves, so
// their kinds have no rule. The seat flies its `player` row, the eye, from its slot's start.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { ocean3d } from '#plugins/ocean3d/ocean3d.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { sun } from './sun.sim.ts'
import file from './pier.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, ocean3d, player, start, sun, pile: {}, post: {}, wall: {}, ramp: {} }

export const scene = file as Scene
