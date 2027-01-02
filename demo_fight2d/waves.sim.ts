// The waves: when nobody of the last one is left, and `rest` seconds have gone, the next of the definition's `list` comes in at the
// places `at`, each with what it holds, and past the last of them the first again.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'

export const waves: Kind = {
  tick(me, dt, w) {
    const { list, rest, holds, weapon, health } = def(w, me.kind), d = me.data
    if (['brute', 'guard', 'archer'].some(k => w.all(k).length)) { d.rest = rest; return }
    d.rest -= dt
    if (d.rest > 0) return
    const wave = list[d.nth % list.length] as string[]
    wave.forEach((kind, i) => w.spawn(kind, { pos: [...d.at[i]], holding: [...holds[kind]], weapon: weapon[kind], health: health[kind] }))
    d.nth += 1
  },
}
