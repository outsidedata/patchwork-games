// A car the game drives: drive3d's, on this row, with a driver of the `driver` plugin's in it.
//
// The row names its `driver`, one of its definition's `drivers`, its `car`, its `track`, and its `slot` on the grid behind the
// track's start. `touching` is the ids of the cars its body is in. The other fields are drive3d's and the driver's.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { drive } from '#plugins/drive3d/drive3d.sim.ts'
import { hands, lineUp, race, rescue, touches } from './plugins/driver/driver.sim.ts'

export const cpu: Kind = {
  before(me, _dt, w) { race(me, w) },
  tick(me, dt, w) {
    if (!me.data.wheels.length) {
      const { row, gap } = def(w, me.kind).grid
      drive(me, w, dt)
      lineUp(me, w, row, gap)
    }
    hands(me, w, dt)
    drive(me, w, dt)
  },
  after(me, dt, w) {
    rescue(me, w, dt, def(w, me.kind).rescue)
    me.data.touching = touches(me, w)
  },
}
