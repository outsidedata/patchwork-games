// The car a seat drives: drive2d's, on this row (`car` names its sheet, `track` the road it is on, null for the open land, and `drive` does the rest).
//
// Its acts are the page's keys (`player.client.ts`). Each value comes from outside the program, so one that isn't a finite number does nothing, and one
// past its range is kept to it:
//   throttle, brake  0 to 1. The brake backs the car up once it has stopped.
//   steer    -1 to 1, left positive.
//   handbrake, boost  0 or 1.
//   lights   its lamps on or off.
//   drive    another car, by its name, where this one is and as it stands.
//   reset    stands the car still: on the middle of its track at the place nearest it, or on the scene's start.
//   go       the seat goes to the scene this one names as its `next`.
// `holding` is what of it shines on a place (`world.world2d.lights`): its headlights, and its brake lamps.
import type { Kind, Row, W } from '#engine/engine.ts'
import { drive, place, put } from '#plugins/drive2d/drive2d.sim.ts'
import { sheets } from '#plugins/drive2d/drive2d.sheets.ts'

const kept = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const within = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

// The car on its scene's start: on the land where the `start` stands, or on its track's.
function stand(me: Row, w: W) {
  if (me.data.track != null) return put(me, w, Math.max(0, me.data.cut), 0)
  const { pos, yaw } = w.find('start', s => s.data.slot === me.data.seat).data
  place(me, w, pos, yaw, pos[2])
}

export const player: Kind = {
  tick(me, dt, w) {
    if (me.data.surface == null) stand(me, w)
    drive(me, w, dt)
    me.data.holding = [...(me.data.lit ? ['headlight'] : []), ...(me.data.lights.includes('brake') ? ['brake'] : [])]
  },
  acts: {
    throttle(me, _w, _seat, v: unknown) { if (kept(v)) me.data.throttle = within(v, 0, 1) },
    brake(me, _w, _seat, v: unknown) { if (kept(v)) me.data.brake = within(v, 0, 1) },
    steer(me, _w, _seat, v: unknown) { if (kept(v)) me.data.steer = within(v, -1, 1) },
    handbrake(me, _w, _seat, v: unknown) { if (kept(v)) me.data.handbrake = v > 0 ? 1 : 0 },
    boost(me, _w, _seat, v: unknown) { if (kept(v)) me.data.boost = v > 0 ? 1 : 0 },
    lights(me) { me.data.lit = !me.data.lit },
    drive(me, w, _seat, car: unknown) {
      if (typeof car !== 'string' || !Object.hasOwn(sheets(w.world).cars, car) || me.data.surface == null) return
      Object.assign(me.data, { car, side: 0, swing: 0, wound: 0, weight: 0, boosting: false, charge: 0 })
    },
    reset(me, w) { if (me.data.surface != null) stand(me, w) },
    go(_me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, w.world.next) },
  },
}
