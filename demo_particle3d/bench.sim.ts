// The kinds of bench and the bench.scene.json file next to this one: the room of main with nobody in it and a still
// camera, where five `thrower` rows throw particle3d's effects without stopping, each a different thing for particle3d to
// make and let go of: `hits`, many short effects a step, sparks that bounce, a puff and a hole left on the floor;
// `flashes`, lamps that come and go; `tracks`, a tyre's track laid by an effect that never ends; `grenades` and
// `fireworks`, particles that carry effects of their own. It is measured with benchmarking-a-game and has no controls.
import type { Scene, Sim } from '#engine/engine.ts'
import { scenemanager } from '#plugins/scenemanager/scenemanager.sim.ts'
import { loader } from '#plugins/loader/loader.sim.ts'
import { particle3d } from '#plugins/particle3d/particle3d.sim.ts'
import { thrower } from './thrower.sim.ts'
import file from './bench.scene.json' with { type: 'json' }

export const sim: Sim = { scenemanager, loader, particle3d, thrower, floor: {}, wall: {} }

export const scene = file as Scene
