// The training dummy: a body of motion2d's that stands where it is. fight2d has it take the blows that land on it, fall at the
// end of its health, lie, and get up with it again.
import type { Kind } from '#engine/engine.ts'
import { settle, wound } from '#plugins/fight2d/fight2d.sim.ts'
import { drive } from '#plugins/motion2d/motion2d.sim.ts'

export const dummy: Kind = {
  tick(me, dt, w) {
    drive(me, w, dt, [0, 0])
    settle(w, me, dt)
  },
  acts: { hit: (me, w, _seat, blow) => wound(w, me, blow) },
}
