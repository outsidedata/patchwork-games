// The bandits' camp: while fewer than the definition's `most` brutes are left, another comes every `every` seconds, to one of the places
// `at`, with the `path` it raids by.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'

export const camp: Kind = {
  tick(me, dt, w) {
    const d = me.data, { most, every, health } = def(w, me.kind)
    if (w.all('brute').length >= most) { d.wait = every; return }
    d.wait -= dt
    if (d.wait > 0) return
    d.wait = every
    w.spawn('brute', { pos: [...d.at[Math.floor(w.die() * d.at.length)]], path: d.path, health })
  },
}
