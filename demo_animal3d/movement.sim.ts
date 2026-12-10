// The kinds of movement and the movement.scene.json file next to this one: the same checkerboard floor as main, with the seat as
// the alligator. Its `player` is animal3d's `controlled` (`plugins/animal3d`): the alligator is the seat's row, moved by the
// keys at the pace of its walk verb and drawn as its item3d item, playing its idle verb standing and its walk verb moving; its
// numbers are `assets/movement.json`. chasecamera3d follows it from behind.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { controlled } from '#plugins/animal3d/animal3d.sim.ts'
import { ocean3d } from '#plugins/ocean3d/ocean3d.sim.ts'
import { start } from './start.sim.ts'
import file from './movement.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, ocean3d, player: controlled, start }

export const scene = file as Scene
