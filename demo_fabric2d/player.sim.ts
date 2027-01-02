// The seat's hero, moved by motion2d over terrain2d's land. Its cape is fabric2d's, by the scene's `attach`. `next` is the scene its `go` goes to; `stick` the way its keys point.
import type { Kind } from '#engine/engine.ts'
import * as math from '#plugins/math/math.sim.ts'
import { drive, queue } from '#plugins/motion2d/motion2d.sim.ts'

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
    key(me, w, _seat, key: unknown) { if (key === 'jump' || key === 'roll') queue(me, w, key) },
    go(me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, me.data.next) },
  },
}
