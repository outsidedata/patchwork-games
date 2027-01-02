// The seat: one robot of them all, driven. Its row goes where that robot is, and the camera on it.
//   drives            the kind of the robot it drives. The scene's prefab names the first; `next` goes on to the one after, or before, in
//                     the order of `world.mech3d.kinds`, and `choose` to one by name.
//   stick, run        what its keys say. orbit, the right stick; heading, pitch, where it looks.
//   lift, look        what chasecamera3d reads: the robot's height and how far off it is looked at, from its definition's `size`.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'

const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))
const driven = (me: Row, w: W): Row => w.find(me.data.drives, () => true)!
const toward = (me: Row, w: W, kind: string) => {
  w.call(driven(me, w), 'drive', me.data.seat, false)
  me.data.drives = kind
  me.data.taken = false
}

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data, it = driven(me, w), { size } = def(w, it.kind)
    if (!d.taken) { w.call(it, 'drive', d.seat, true); Object.assign(d, { taken: true, heading: it.data.yaw, pitch: 0 }) }
    d.heading -= d.orbit[0] * 2.2 * dt
    d.pitch = Math.min(0.9, Math.max(-0.5, d.pitch + d.orbit[1] * 1.4 * dt))
    w.call(it, 'steer', d.seat, d.stick[0], d.stick[1], d.run, d.heading, d.pitch)
    const big = Math.max(size.high, size.wide, size.long)
    d.pos = [...it.data.pos]
    d.lift = size.high * 0.62
    d.look = { yaw: d.heading + d.round, pitch: 0.2 + d.pitch, dist: big * d.far }
  },
  acts: {
    stick(me, _w, _seat, x: unknown, y: unknown) { if (finite(x, y)) me.data.stick = [x, y] },
    orbit(me, _w, _seat, x: unknown, y: unknown) { if (finite(x, y)) me.data.orbit = [x, y] },
    run(me, _w, _seat, v: unknown) { me.data.run = finite(v) && (v as number) > 0 },
    look(me, _w, _seat, across: unknown, down: unknown) {
      if (!finite(across, down)) return
      me.data.heading -= across as number
      me.data.pitch = Math.min(0.9, Math.max(-0.5, me.data.pitch + (down as number)))
    },
    next(me, w, _seat, by: unknown) {
      const all = Object.keys(w.world.mech3d.kinds), n = all.indexOf(me.data.drives) + (by === -1 ? -1 : 1)
      toward(me, w, all[(n + all.length) % all.length])
    },
    choose(me, w, _seat, kind: unknown) { if (typeof kind === 'string' && Object.hasOwn(w.world.mech3d.kinds, kind)) toward(me, w, kind) },
    // where the camera stands round it, radians from behind it, and how far off, times its size
    view(me, _w, _seat, round: unknown, far: unknown) { if (finite(round, far)) Object.assign(me.data, { round, far: Math.min(8, Math.max(1, far as number)) }) },
    take(me, w, seat) { w.call(driven(me, w), 'take', seat) },
    kneel(me, w, seat) { w.call(driven(me, w), 'kneel', seat) },
    collapse(me, w, seat) { w.call(driven(me, w), 'collapse', seat) },
  },
}
