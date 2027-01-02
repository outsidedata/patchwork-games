// The seat's hero. `use` opens or shuts the door it stands before, or pulls the lever; `torch` takes the torch out and puts it away; `night` turns the day
// to night and back, for everyone.
import type { Kind } from '#engine/engine.ts'
import * as math from '#plugins/math/math.sim.ts'
import { drive } from '#plugins/motion2d/motion2d.sim.ts'
import { use } from '#plugins/world2d/world2d.sim.ts'

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data
    if (!d.stood) Object.assign(d, { pos: w.find('start', s => s.data.slot === d.seat).data.pos, stood: true })
    drive(me, w, dt, d.stick, d.run ? ['fast'] : [])
  },
  acts: {
    move(me, _w, _seat, x: unknown, y: unknown) {
      if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) return
      const l = Math.max(1, math.hypot(x, y))
      me.data.stick = [x / l, y / l]
    },
    run(me, _w, _seat, on: unknown) { me.data.run = on === true || on === 1 },
    use(me, w) { use(w, me.data.pos, me.data.facing) },
    torch(me) { me.data.holding = me.data.holding.length ? [] : ['torch'] },
    night(_me, w, seat) { const place = w.find('world2d'); w.call(place, 'night', seat) },
  },
}
