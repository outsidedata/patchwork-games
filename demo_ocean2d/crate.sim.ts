// What floats and nobody drives: a crate, and every other kind of the scenes that does (`island.sim.ts`, `coast.sim.ts`). One whose row has a `moor`, a place on
// the water, is held to it as by a slack line, pulled back the harder the farther it has gone, and round to the way it lay.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { collide, float } from '#plugins/ocean2d/ocean2d.sim.ts'

export const crate: Kind = {
  tick(me, dt, w) {
    const d = me.data
    if (d.moor) {
      const { pull, turn } = def(w, 'moor'), [c, s] = d.rot, flat = d.moor.length === 1
      d.lay ??= d.rot
      d.vel = d.vel.map((v: number, i: number) => (i < d.moor.length ? v + (d.moor[i] - d.pos[i]) * pull * dt : v))
      // from above it swings back to the way it lay; from the side the water alone rights it
      if (!flat) d.spin += (c * d.lay[1] - s * d.lay[0]) * turn * dt
    }
    float(w, me, dt)
  },
  after(me, _dt, w) { collide(w, me) },
}
