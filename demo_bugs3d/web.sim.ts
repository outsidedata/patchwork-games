// A web: a row bugs3d builds and draws (`plugins/bugs3d`, `web.ts`), its entry in `assets/bugs.json`'s `webs`, strung
// from the shapes round its hub. Each step its building plays on as bugs3d's `spin` has it, and once finished it holds
// the bugs that fly into it.
import type { Kind } from '#engine/engine.ts'
import { spin } from '#plugins/bugs3d/bugs3d.sim.ts'

export const web: Kind = {
  tick(me, dt, w) {
    spin(me, w, dt)
  },
}
