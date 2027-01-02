// The car a seat drives: physics2d's, on this row (`car` names its sheet, and `drive` does the rest, whichever way the scene is seen).
//
// Its acts are the page's keys (`player.client.ts`). Each value comes from outside the program, so one that isn't a finite number does nothing, and one past its range is kept to it:
//   throttle  -1 to 1, backwards below 0
//   steer     -1 to 1, left positive; from the side it drives, right on and left back
//   brake     0 to 1
//   blast     an explosion: at the place the page names, or with none, before the car (`blast` of the definitions)
//   reset     stands the car still on the scene's start
//   go        the seat goes to the scene this one names as its `next`, or as its `camera`
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { emit } from '#plugins/particle2d/particle2d.sim.ts'
import { drive, explode, place } from '#plugins/physics2d/physics2d.sim.ts'
import { modeOf } from '#plugins/render2d/render2d.sim.ts'

const kept = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const within = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export const player: Kind = {
  before(me, _dt, w) {
    if (!me.data.stood) {
      const { pos, yaw } = w.find('start', s => s.data.slot === me.data.seat).data
      place(me, w, pos, yaw)
      me.data.stood = true
    }
    const { throttle, brake, steer } = me.data, side = modeOf(w.world) === 'side'
    // down a hole, it starts again
    if (side && me.data.pos[1] > def(w, 'fell')) me.data.stood = false
    // from the side there is nowhere to steer: right is on and left is back
    drive(me, w, { throttle: side ? within(throttle - steer, -1, 1) : throttle, brake, steer: side ? 0 : steer })
  },
  acts: {
    throttle(me, _w, _seat, v: unknown) { if (kept(v)) me.data.throttle = within(v, -1, 1) },
    steer(me, _w, _seat, v: unknown) { if (kept(v)) me.data.steer = within(v, -1, 1) },
    brake(me, _w, _seat, v: unknown) { if (kept(v)) me.data.brake = within(v, 0, 1) },
    blast(me, w, _seat, x: unknown, y: unknown) {
      const { ahead, radius, falloff, impulse, effect } = def(w, 'blast'), { pos, yaw } = me.data, side = modeOf(w.world) === 'side'
      const at = kept(x) && kept(y) ? [x, y, ...pos.slice(2)] : [pos[0] + math.cos(yaw) * ahead, pos[1] - math.sin(yaw) * ahead, ...pos.slice(2)]
      explode(w, at, { radius, falloff, impulse: impulse[side ? 'side' : 'above'] })
      emit(w, effect, at)
    },
    reset(me) { me.data.stood = false },
    go(_me, w, seat, where: unknown) { w.call(w.find('scenemanager'), 'go', seat, w.world[where === 'camera' ? 'camera' : 'next'] ?? w.world.next) },
  },
}
