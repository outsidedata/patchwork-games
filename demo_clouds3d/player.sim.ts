// The row one seat plays as, in one of two modes, `mode`:
//   fly    a plane of flight3d's (`plugins/flight3d`), its fields this row's own, flown by flight3d's `step`. Its
//          stick, `pitch`, `roll` and `yaw`, comes over to what the keys ask, `hands`, at the definition's `ease` a
//          second. It starts on its slot's `start` actor, and starts there again when it hits the ground.
//   walk   a pair of eyes at `eye`, on the land, looking along `yaw` and up by `tilt`, and walking by `hands`.
// `swap` goes between them: down to the ground under the plane, and back into the plane where it was left. `jumps`
// counts each time the camera has to be put somewhere new. `placed` is false until it first stands.
//
// The acts are the seat's keys, each refused unless it is the number it should be: `stick(x, y)`, `yaw(v)`,
// `throttle(v)`, `look(yaw, tilt)`, `swap` and `again`.
import type { Act, Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { flightOf, fromHeading, groundOf, noseOf, step, type Plane } from '#plugins/flight3d/flight3d.sim.ts'
import { heightAt } from '#plugins/terrain3d/terrain3d.sim.ts'
import * as math from '#plugins/math/math.sim.ts'

const unit = (v: unknown): v is number => typeof v === 'number' && Math.abs(v) <= 1
const finite = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

function launch(me: Row, w: W) {
  const { pos, heading, speed, throttle } = w.find('start', s => s.data.slot === me.data.seat).data
  Object.assign(me.data, {
    pos: [...pos], rot: fromHeading(heading), vel: noseOf(heading).map(v => v * speed), spin: [0, 0, 0],
    aileron: 0, elevator: 0, rudder: 0, pitch: 0, roll: 0, yaw: 0, throttle, throttling: 0, crashed: false,
    mode: 'fly', hands: [0, 0, 0], placed: true, jumps: me.data.jumps + 1,
  })
}

function walk(me: Row, w: W, dt: number) {
  const d = me.data, k = def(w, me.kind).walk
  const s = math.sin(d.heading), c = math.cos(d.heading), [x, y] = d.hands, run = k.speed * (d.throttling > 0 ? k.fast : 1) * dt
  const at = [d.eye[0] + (s * y + c * x) * run, d.eye[2] + (s * x - c * y) * run]
  d.eye = [at[0], heightAt(w, at[0], at[1]) + k.eye, at[1]]
}

const hand = (i: number): Act => (me, _w, _seat, v: unknown) => {
  if (unit(v)) me.data.hands = me.data.hands.map((was: number, j: number) => (j === i ? v : was))
}

export const player: Kind = {
  before(me, _dt, w) {
    if (!me.data.placed || me.data.crashed) launch(me, w)
  },
  tick(me, dt, w) {
    const d = me.data
    if (d.mode === 'walk') return walk(me, w, dt)
    const most = def(w, me.kind).ease * dt
    const over = (was: number, to: number) => was + Math.max(-most, Math.min(most, to - was))
    d.roll = over(d.roll, d.hands[0])
    d.pitch = over(d.pitch, 0 - d.hands[1])
    d.yaw = over(d.yaw, d.hands[2])
    step(d as Plane, flightOf(w), dt, groundOf(w))
  },
  acts: {
    stick(me, _w, _seat, x: unknown, y: unknown) {
      if (unit(x) && unit(y)) me.data.hands = [x, 0 - y, me.data.hands[2]]
    },
    yaw: hand(2),
    throttle(me, _w, _seat, v: unknown) { if (unit(v)) me.data.throttling = v },
    look(me, w, _seat, yaw: unknown, tilt: unknown) {
      if (!finite(yaw) || !finite(tilt) || me.data.mode !== 'walk') return
      const [lo, hi] = def(w, me.kind).walk.pitch
      me.data.heading += yaw
      me.data.tilt = Math.max(-hi, Math.min(-lo, me.data.tilt + tilt))
    },
    swap(me, w) {
      const d = me.data
      if (d.mode === 'fly') {
        const nose = flat(d.rot)
        Object.assign(d, { mode: 'walk', heading: nose, tilt: 0.15, eye: [d.pos[0], heightAt(w, d.pos[0], d.pos[2]) + def(w, me.kind).walk.eye, d.pos[2]] })
      } else d.mode = 'fly'
      d.jumps += 1
    },
    again(me, w) { launch(me, w) },
  },
}

// The heading a turn's nose points along, over the ground.
const flat = ([x, y, z, w]: number[]) => math.atan2(-2 * (x * z + w * y), 1 - 2 * (x * x + y * y))
