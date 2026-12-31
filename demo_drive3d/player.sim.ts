// The car a seat drives: drive3d's, on this row (`car` and `track` name its sheets, and `drive` does the rest).
//
// Its acts are the page's keys (`player.client.ts`). Each value comes from outside the program, so one that isn't a finite
// number does nothing, and one past its range is kept to it:
//   pedal    -1 to 1: over 0 the throttle, under 0 the brake, which backs the car up once it has stopped.
//   steer    -1 to 1, left positive.
import type { Kind } from '#engine/engine.ts'
import { drive } from '#plugins/drive3d/drive3d.sim.ts'

const kept = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

export const player: Kind = {
  tick(me, dt, w) { drive(me, w, dt) },
  acts: {
    pedal(me, _w, _seat, v: unknown) {
      if (!kept(v)) return
      me.data.throttle = Math.min(1, Math.max(0, v))
      me.data.brake = Math.min(1, Math.max(0, -v))
    },
    steer(me, _w, _seat, v: unknown) {
      if (kept(v)) me.data.steer = Math.min(1, Math.max(-1, v))
    },
  },
}
