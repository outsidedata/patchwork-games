// A foe of the hero's, by its kind's numbers in the definition `foe`: it goes to where it stands between `near` and `far` of the hero, strikes
// every so often, `every` seconds the die picks between, its next blow chained by the chance `chain`, and raises its guard
// against a blow it sees by the chance `guards`.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { able, foe as nearest, settle, strike, wound } from '#plugins/fight2d/fight2d.sim.ts'
import { drive, queue } from '#plugins/motion2d/motion2d.sim.ts'
import { modeOf } from '#plugins/render2d/render2d.sim.ts'

export const foe: Kind = {
  tick(me, dt, w) {
    const d = me.data, all = def(w, 'foe'), { near, far, every, chain, guards } = all[me.kind]
    const hero = able(me) ? nearest(w, me, all.sees) : undefined
    let stick = [0, 0]
    d.target = hero?.data.pos ?? null
    if (hero) {
      const to = [hero.data.pos[0] - d.pos[0], modeOf(w.world) === 'side' ? 0 : hero.data.pos[1] - d.pos[1]], l = math.hypot(to[0], to[1]) || 1
      const idle = ['stand', 'walk', 'guard'].includes(d.play?.motion)
      if (l > far) stick = [to[0] / l, to[1] / l]
      else if (l < near * 0.6) stick = [-to[0] / l, -to[1] / l]
      // it faces who it fights as it backs away
      const turn = ((math.atan2(-to[1], to[0]) / (2 * Math.PI)) + 1) % 1
      d.face = l < far * 1.3 ? turn : null
      if (idle && d.face !== null) d.facing = turn
      // a blow coming, seen as it begins
      const coming = hero.data.play?.key === 'light' || hero.data.play?.key === 'heavy'
      if (coming && !d.saw) d.guard = l < 2.5 && w.die() < guards
      if (!coming) d.guard = false
      d.saw = coming
      d.wait -= dt
      if (d.wait <= 0 && l <= far && !d.guard) {
        queue(me, w, 'light')
        d.wait = w.die() < chain ? 0.35 : every[0] + w.die() * (every[1] - every[0])
      }
    }
    drive(me, w, dt, stick, d.guard ? ['guard'] : [])
    strike(w, me)
    settle(w, me, dt)
  },
  acts: { hit: (me, w, _seat, blow) => wound(w, me, blow) },
}
