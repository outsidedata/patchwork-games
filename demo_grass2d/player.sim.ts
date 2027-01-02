// What the seat plays as: in meadow and hills a hero motion2d moves, and in drive a car drive2d drives, by its row's `car`. Either way one
// stick moves it: the hero the way it points, and the car ahead, back and round. `next` is the scene its `go` goes to.
import type { Kind, Row, W } from '#engine/engine.ts'
import * as math from '#plugins/math/math.sim.ts'
import { drive as roll, place } from '#plugins/drive2d/drive2d.sim.ts'
import { drive as walk, queue } from '#plugins/motion2d/motion2d.sim.ts'

const start = (me: Row, w: W) => w.find('start', s => s.data.slot === me.data.seat).data

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data
    if (d.car) {
      if (d.surface === null) { const { pos, yaw } = start(me, w); place(me, w, pos, yaw) }
      return roll(me, w, dt)
    }
    if (!d.stood) Object.assign(d, { pos: start(me, w).pos, stood: true })
    walk(me, w, dt, d.stick, d.run ? ['fast'] : [])
  },
  acts: {
    move(me, _w, _seat, x: unknown, y: unknown) {
      if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) return
      const l = Math.max(1, math.hypot(x, y))
      if (me.data.car) Object.assign(me.data, { steer: -x / l, throttle: Math.max(0, -y / l), brake: Math.max(0, y / l) })
      else me.data.stick = [x / l, y / l]
    },
    run(me, _w, _seat, on: unknown) { if (me.data.car) me.data.handbrake = on === true || on === 1 ? 1 : 0; else me.data.run = on === true || on === 1 },
    key(me, w, _seat, key: unknown) { if (!me.data.car && (key === 'jump' || key === 'roll')) queue(me, w, key) },
    go(me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, me.data.next) },
  },
}
