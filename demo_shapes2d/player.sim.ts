// The seat's body, moved among shapes2d's shapes by nothing but shapes2d: `side` in the scene seen from the side and
// `field` in the one seen from above, as its `view` says. Its numbers are its definition's for that view. Each step it
// writes what a line from its eye along `way` meets (`seen`) and the spaces it is in (`within`).
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { field, holds, ray, side, spaces, type Body } from '#plugins/shapes2d/shapes2d.sim.ts'

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data, { sight, eye } = def(w, me.kind), is = def(w, me.kind)[d.view]
    if (!d.stood) Object.assign(d, { pos: w.find('start', s => s.data.slot === d.seat).data.pos, stood: true })
    const [x, y] = d.stick
    if (d.view === 'side') {
      if (x) d.way = [Math.sign(x), 0]
      d.vel = [x * is.walk, Math.min(is.most, d.vel[1] + is.gravity * dt)]
      Object.assign(d, side(w, d as Body, is.size, dt))
      d.seen = ray(w, [d.pos[0], d.pos[1] - eye], d.way, sight) ?? null
    } else {
      if (x || y) d.way = [x, y]
      d.vel = [x * is.walk, y * is.walk, Math.max(-is.most, d.vel[2] - is.gravity * dt)]
      Object.assign(d, field(w, d as Body, is.size, dt))
      d.seen = ray(w, d.pos, d.way, sight, d.pos[2] + eye) ?? null
    }
    d.through = false
    d.within = spaces(w).filter(s => holds(s.piece, d.pos)).map(s => s.id)
  },
  acts: {
    // the way its keys point in the world, kept to a unit's length
    move(me, _w, _seat, x: unknown, y: unknown) {
      if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) return
      const l = Math.max(1, math.hypot(x, y))
      me.data.stick = [x / l, y / l]
    },
    jump(me, w) {
      const d = me.data, { jump } = def(w, me.kind)[d.view]
      if (!d.grounded) return
      // down and jump drops it through what it stands on
      if (d.view === 'side' && d.stick[1] > 0.5) { d.through = true; return }
      d.vel = d.view === 'side' ? [d.vel[0], -jump] : [d.vel[0], d.vel[1], jump]
      d.grounded = false
    },
    go(me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, me.data.view === 'side' ? 'field' : 'side') },
  },
}
