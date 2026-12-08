// A bug of a place: one the place's solvers placed, spawned by world3d at its home from the place's bugs file
// (`plugins/world3d/world3d.sim.ts`, Bugs), a row bugs3d flies and draws (`plugins/bugs3d`), its entry in
// `assets/bugs.json`. Each step it flies, lands or waits as bugs3d's `fly` has it. Nothing controls it.
import type { Kind } from '#engine/engine.ts'
import { fly } from '#plugins/bugs3d/bugs3d.sim.ts'

export const bug: Kind = {
  tick(me, dt, w) {
    fly(me, w, dt)
  },
}
