// Someone who walks from place to place along their row's `path` and back, resting at each for a while the die picks between
// the definition's `rest` seconds. motion2d moves them; what they carry and wear is their row's `holding`.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { drive } from '#plugins/motion2d/motion2d.sim.ts'

export const wanderer: Kind = {
  tick(me, dt, w) {
    const d = me.data, { near, rest } = def(w, 'wanderer')
    const [x, y] = [d.path[d.to][0] - d.pos[0], d.path[d.to][1] - d.pos[1]], far = math.hypot(x, y)
    if (d.rest > 0) d.rest -= dt
    else if (far < near) {
      d.to = (d.to + 1) % d.path.length
      d.rest = rest[0] + w.die() * (rest[1] - rest[0])
    }
    drive(me, w, dt, d.rest > 0 || far < near ? [0, 0] : [x / far, y / far])
  },
}
