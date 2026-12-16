// The kinds of solved and the solved.scene.json file next to this one: main's yard, its stations baked into a world3d
// place from the library's `demo_motion3d` solver (`assets/demo_motion3d.bake.ts`, `PLACES`), each standing where main
// stands it, its walk shapes shapes3d's through world3d and its spaces motion3d's through world3d's `spaces` and `faces`
// mods (`world3d.motion3d.ts`). What the game's rules make and move stays theirs, as in main: the lift
// (`lift.sim.ts`), the jump pad (`jumppad`), the car with its parts and its space (`car.sim.ts`), the dummy and the
// seat's body; their kinds are the scene's shapes3d kinds, and their spaces shapes3d's.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { car } from './car.sim.ts'
import { dummy } from './dummy.sim.ts'
import { lift } from './lift.sim.ts'
import { player } from './player.sim.ts'
import { start } from './start.sim.ts'
import { jumppad } from './plugins/jumppad/jumppad.sim.ts'
import file from './solved.scene.json' with { type: 'json' }

// Every shapes3d kind of the scene, none with a rule but the lift's.
const shapes = Object.fromEntries(Object.keys(file.world.shapes3d.kinds).map(kind => [kind, {}]))

export const sim: Sim = { ...shapes, scenemanager, loader, player, start, car, jumppad, lift, dummy }

export const scene = file as Scene
