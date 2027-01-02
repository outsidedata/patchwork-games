// The one scene: every low-poly robot of the library on one floor, each going about by itself, one of them driven by the seat.
// Every kind that `world.mech3d.kinds` lists is a robot, all with one rule; the shapes of the place have none.
import type { Kind, Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { canister } from './canister.sim.ts'
import { player } from './player.sim.ts'
import { robot } from './robot.sim.ts'
import file from './main.scene.json' with { type: 'json' }

const every = (kinds: object, rule: Kind) => Object.fromEntries(Object.keys(kinds).map((kind): [string, Kind] => [kind, rule]))

export const sim: Sim = { ...every(file.world.shapes3d.kinds, {}), ...every(file.world.mech3d.kinds, robot), ...every(file.world.mech3d.things, canister), scenemanager, loader, player }

export const scene = file as unknown as Scene
