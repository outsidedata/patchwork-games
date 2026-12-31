// The car a seat drives: drive3d's, on this row (`car` and `track` name its sheets, and `drive` does the rest).
//
// Its acts are the page's keys (`player.client.ts`). Each value comes from outside the program, so one that isn't a finite
// number does nothing, and one past its range is kept to it:
//   throttle 0 to 1.
//   brake    0 to 1. It backs the car up once it has stopped.
//   steer    -1 to 1, left positive.
//   handbrake, boost  0 or 1.
//   reset    stands the car still on the middle of the road, at the place nearest it.
//
// `slot` is its place on the grid the cpu cars stand on (the `cpu` definition's `grid`), -1 for the track's start itself.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { drive, put } from '#plugins/drive3d/drive3d.sim.ts'
import { spot } from './plugins/driver/driver.sim.ts'

const kept = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

export const player: Kind = {
  tick(me, dt, w) {
    if (me.data.cut < 0 && me.data.slot >= 0) {
      const { row, gap } = def(w, 'cpu').grid
      put(me, w, ...spot(w, me.data.track, me.data.slot, row, gap))
    }
    drive(me, w, dt)
  },
  acts: {
    throttle(me, _w, _seat, v: unknown) {
      if (kept(v)) me.data.throttle = Math.min(1, Math.max(0, v))
    },
    brake(me, _w, _seat, v: unknown) {
      if (kept(v)) me.data.brake = Math.min(1, Math.max(0, v))
    },
    steer(me, _w, _seat, v: unknown) {
      if (kept(v)) me.data.steer = Math.min(1, Math.max(-1, v))
    },
    handbrake(me, _w, _seat, v: unknown) {
      if (kept(v)) me.data.handbrake = v > 0 ? 1 : 0
    },
    boost(me, _w, _seat, v: unknown) {
      if (kept(v)) me.data.boost = v > 0 ? 1 : 0
    },
    reset(me, w) {
      if (me.data.cut >= 0) put(me, w, me.data.cut, 0)
    },
  },
}
