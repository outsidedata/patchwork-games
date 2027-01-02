// The kite: it goes round a circle of `radius` about `centre`, as high as that is, `speed` radians a
// second, and its comet's tail is one gpuparticle2d effect spawned `from` it, so every page draws it on
// the kite for as long as the kite is here. `trail` is the entry's id, 0 until it is emitted. Its
// numbers are its definition in the scene's `defs`.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { emit } from '#plugins/gpuparticle2d/gpuparticle2d.sim.ts'
import * as math from '#plugins/math/math.sim.ts'

export const kite: Kind = {
  tick(me, dt, w) {
    const d = me.data, k = def(w, me.kind)
    d.angle += k.speed * dt
    d.pos = [k.centre[0] + k.radius * math.cos(d.angle), k.centre[1] + k.radius * math.sin(d.angle), ...k.centre.slice(2)]
    if (!d.trail) d.trail = emit(w, k.effect, d.pos, { from: me.id }).id
  },
}
