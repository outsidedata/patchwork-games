// The training dummy: a body of motion2d's that stands where it is, takes the blows that land on it, and at the end of its
// `health` falls, gets up and has it again. `struck` turns it to whoever struck it.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { drive, queue } from '#plugins/motion2d/motion2d.sim.ts'

export const dummy: Kind = {
  tick(me, dt, w) {
    drive(me, w, dt, [0, 0])
    if (me.data.health <= 0 && me.data.play.motion === 'stand') me.data.health = def(w, me.kind).health
  },
  acts: {
    struck(me, w, _seat, by: number) {
      const d = me.data, from = w.get(by).data
      if (d.health <= 0) return
      const [x, y] = [from.pos[0] - d.pos[0], from.pos[1] - d.pos[1]]
      d.facing = d.pos.length === 2 ? (x < 0 ? 0.5 : 0) : ((math.atan2(-y, x) / (2 * Math.PI)) + 1) % 1
      d.health -= 1
      d.queued = []
      queue(me, w, d.health > 0 ? 'hit' : 'die')
      d.stop = def(w, 'player').freeze
    },
  },
}
