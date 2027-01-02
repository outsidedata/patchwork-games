// The boat a hero drives. `by` is the row at its wheel, null with nobody there, and `helm` what that one asks of it: `throttle` and `steer`, -1 to 1. From the
// side it has no wheel to turn: `throttle` is the way it goes, left or right, and it turns to face it.
import type { Kind } from '#engine/engine.ts'
import { collide, float } from '#plugins/ocean2d/ocean2d.sim.ts'
import { modeOf } from '#plugins/render2d/render2d.sim.ts'

export const speedboat: Kind = {
  tick(me, dt, w) {
    const d = me.data
    if (modeOf(w.world) === 'side' && d.helm.throttle) d.facing = d.helm.throttle > 0 ? 0 : 0.5
    float(w, me, dt, d.helm)
  },
  after(me, _dt, w) { collide(w, me) },
  acts: {
    // Somebody takes the wheel, or lets it go.
    board(me, _w, _seat, by: unknown) { if (me.data.by === null && typeof by === 'number') me.data.by = by },
    leave(me) { Object.assign(me.data, { by: null, helm: { throttle: 0, steer: 0 } }) },
    drive(me, _w, _seat, throttle: unknown, steer: unknown) { if (typeof throttle === 'number' && typeof steer === 'number') me.data.helm = { throttle, steer } },
  },
}
