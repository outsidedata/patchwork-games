// The course over the airfield: hoops in the air, `hoop` rows numbered from 0, flown through in order. The clock starts at the first and stops at the last. `next` is the hoop to fly through, `t` the seconds so far, `last` the
// whole course's time, and `best` the best of them. The seat put back on its start starts the course again.
import type { Kind, Row } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { emit } from '#plugins/particle2d/particle2d.sim.ts'

export const course: Kind = {
  after(me, dt, w) {
    const d = me.data, mine = w.all('player')[0]?.data, hoops = w.all('hoop')
    if (mine?.health == null) return
    if (mine.on && mine.speed === 0 || mine.crashed) Object.assign(d, { next: 0, t: 0 })
    if (d.next > 0) d.t += dt
    const { pos, yaw } = hoops.find((h: Row) => h.data.n === d.next)!.data, { radius } = def(w, 'hoop'), from = mine.pos.map((x: number, i: number) => x - mine.vel[i] * dt)
    // how far past the hoop's own flat it was and is, and how far from its middle it went through
    const past = (p: number[]) => (p[0] - pos[0]) * Math.cos(yaw) - (p[1] - pos[1]) * Math.sin(yaw), a = past(from), b = past(mine.pos)
    if (Math.sign(a) === Math.sign(b)) return
    const k = a / (a - b), off = Math.hypot(...pos.map((x: number, i: number) => from[i] + (mine.pos[i] - from[i]) * k - x))
    if (off > radius) return
    if (d.next === 0) d.t = 0
    emit(w, 'through', pos)
    d.next++
    if (d.next < hoops.length) return
    Object.assign(d, { next: 0, last: d.t, best: d.best === null ? d.t : Math.min(d.best, d.t), t: 0 })
  },
}
