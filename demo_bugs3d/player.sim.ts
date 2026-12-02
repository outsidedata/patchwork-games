// The row one seat possesses: the eye that circles a point on the ground, which the camera sits on (chasecamera3d),
// and which the bugs take fright at (`world.bugs3d.scare`). `before` stands it once on its slot's `start`: looking at
// the start's `pos`, round it at the start's `yaw`, `pitch` and `dist`. Each step it moves its `pos` across the ground
// the way its `stick` points, turned by the orbit's yaw, at the definition's `speed`.
//
// Its acts are the page's keys and mouse:
//   look(dyaw, dpitch)   turns the orbit, its pitch held within the definition's `pitch`
//   zoom(d)              moves the eye in or out by `d` times `zoom`, within `near` and `far` metres
//   move(x, z)           the stick: x right, z ahead, each from −1 to 1
// A seat's message arrives from outside the program, so each act refuses arguments of the wrong kind.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'

const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))

export const player: Kind = {
  before(me, _dt, w) {
    if (me.data.stood) return
    const s = w.find('start', r => r.data.slot === me.data.seat)
    me.data.pos = [...s.data.pos]
    me.data.look = { yaw: s.data.yaw, pitch: s.data.pitch, dist: s.data.dist }
    me.data.stood = true
  },
  tick(me, dt, w) {
    const [x, z] = me.data.stick
    if (!x && !z) return
    const k = def(w, me.kind)
    const yaw = me.data.look.yaw, c = math.cos(yaw), s = math.sin(yaw)
    // ahead is the way the eye looks across the ground, (sin yaw, cos yaw), and right square to it (chasecamera3d)
    const ahead = [s, c], right = [-c, s]
    const p = me.data.pos
    me.data.pos = [p[0] + (ahead[0] * z + right[0] * x) * k.speed * dt, p[1], p[2] + (ahead[1] * z + right[1] * x) * k.speed * dt]
  },
  acts: {
    look(me, w, _seat, dyaw: number, dpitch: number) {
      if (!finite(dyaw, dpitch)) return
      const k = def(w, me.kind)
      me.data.look.yaw += dyaw
      me.data.look.pitch = Math.min(k.pitch[1], Math.max(k.pitch[0], me.data.look.pitch + dpitch))
    },
    zoom(me, w, _seat, d: number) {
      if (!finite(d)) return
      const k = def(w, me.kind)
      me.data.look.dist = Math.min(k.far, Math.max(k.near, me.data.look.dist * (1 + d * k.zoom)))
    },
    move(me, _w, _seat, x: number, z: number) {
      if (!finite(x, z) || Math.abs(x) > 1 || Math.abs(z) > 1) return
      me.data.stick = [x, z]
    },
  },
}
