// The cart: one of shapes2d's shapes, driven round a circle of `radius` about `centre` on the ground, `speed` radians a second, its front the way
// it goes. Its `effect` is one gpuparticle2d effect spawned `from` it, the track it leaves and the dust it raises; `trail` is that
// entry's id, 0 until it is emitted. Its numbers are its definition in the scene's `defs`.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { emit } from '#plugins/gpuparticle2d/gpuparticle2d.sim.ts'
import { move } from '#plugins/shapes2d/shapes2d.sim.ts'
import * as math from '#plugins/math/math.sim.ts'

export const cart: Kind = {
  tick(me, dt, w) {
    const d = me.data, k = def(w, me.kind)
    d.angle += k.speed * dt
    const c = math.cos(d.angle), s = math.sin(d.angle)
    move(w, me, [k.centre[0] + k.radius * c, k.centre[1] + k.radius * s, 0], { rot: [-s, c] })
    if (!d.trail) d.trail = emit(w, k.effect, d.pos, { from: me.id }).id
  },
}
