// The buddy: an X Bot (`as: "xbot"`) that walks round and round the points of its definition's `walk`, [x, z] each, to cast a
// spell for a friend on. It is moved by kinematics3d and played and drawn by motion3d, as the caster is. It starts at the first
// point, and turns for the next once it is within `near` metres of the one it is walking to, `next`. What is on it is its `worn`
// (`plugins/yard`), put there by its `given` act, spell3d's, which refuses a seat.
import type { Kind } from '#engine/engine.ts'
import { nearest } from '#plugins/kinematics3d/kinematics3d.sim.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { drive } from '#plugins/motion3d/motion3d.sim.ts'
import { wear, wearing } from './plugins/yard/yard.sim.ts'

export const buddy: Kind = {
  before(me, _dt, w) {
    const d = me.data
    if (d.stood) return
    const [x, z] = def(w, me.kind).walk[0]
    d.pos = nearest(w, { triangles: {} }, [x, 0, z], me)
    d.stood = true
  },
  tick(me, dt, w) {
    const d = me.data
    if (!d.stood) return
    const { walk, near } = def(w, me.kind)
    let [x, z] = walk[d.next].map((v: number, i: number) => v - d.pos[2 * i])
    if (math.hypot(x, z) < near) {
      d.next = (d.next + 1) % walk.length
      ;[x, z] = walk[d.next].map((v: number, i: number) => v - d.pos[2 * i])
    }
    const far = math.hypot(x, z)
    d.want = [x / far, z / far]
    d.face = math.atan2(x, z)
    drive(me, w, dt, [0, 1])
    wearing(me, dt)
  },
  acts: {
    given(me, w, seat, struck: any) {
      if (seat < 0) wear(me, w, struck.spell)
    },
  },
}
