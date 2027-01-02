// What travels: a shape going from one end of its `path` to the other and back at its definition's `speed`, moved by
// shapes2d's `move`, so it carries whoever stands on it. `to` is the end it is going to.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { move } from '#plugins/shapes2d/shapes2d.sim.ts'

export const lift: Kind = {
  tick(me, dt, w) {
    const { pos, path, to } = me.data as { pos: number[]; path: number[][]; to: number }
    const way = path[to].map((v, i) => v - pos[i]), far = math.hypot(...way), step = def(w, me.kind).speed * dt
    if (far <= step) me.data.to = 1 - to
    move(w, me, far <= step ? path[to] : pos.map((v, i) => v + (way[i] / far) * step))
  },
}
export const raft = lift
export const slab = lift
export const hoist = lift
