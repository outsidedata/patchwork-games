// Where animals come from: while fewer than its definition's `most` of the kind `of` are left, another comes every `every` seconds, to one of the places `at`.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'

export const den: Kind = {
  tick(me, dt, w) {
    const d = me.data, { most, every } = def(w, me.kind)[d.of]
    if (w.all(d.of).length >= most) { d.wait = every; return }
    d.wait -= dt
    if (d.wait > 0) return
    d.wait = every
    w.spawn(d.of, { pos: [...d.at[Math.floor(w.die() * d.at.length)]] })
  },
}
