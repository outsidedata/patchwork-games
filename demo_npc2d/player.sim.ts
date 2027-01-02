// The seat's hero. `weapon` is its sword and shield while they are drawn, and then it `seems` `armed` to whoever sees it: the villagers
// run, and the guards come for it. `ring` rings the bell on the notice post beside it, which everyone in hearing of it knows of.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { able, foe, settle, strike, wound } from '#plugins/fight2d/fight2d.sim.ts'
import { drive, queue } from '#plugins/motion2d/motion2d.sim.ts'
import { far, raise } from '#plugins/npc2d/npc2d.sim.ts'

const KEYS = ['jump', 'roll', 'light', 'heavy', 'special']

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data
    if (!d.stood) Object.assign(d, { pos: w.find('start', s => s.data.slot === d.seat).data.pos, stood: true })
    d.target = foe(w, me, def(w, me.kind).lock)?.data.pos ?? null
    drive(me, w, dt, able(me) ? d.stick : [0, 0], [...(d.run ? ['fast'] : []), ...(d.guard ? ['guard'] : []), ...(d.weapon ? ['armed', d.weapon] : [])])
    strike(w, me)
    settle(w, me, dt)
  },
  acts: {
    hit: (me, w, _seat, blow) => wound(w, me, blow),
    move(me, _w, _seat, x: unknown, y: unknown) {
      if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) return
      const l = Math.max(1, math.hypot(x, y))
      me.data.stick = [x / l, y / l]
    },
    run(me, _w, _seat, on: unknown) { me.data.run = on === true || on === 1 },
    guard(me, _w, _seat, on: unknown) { me.data.guard = on === true || on === 1 },
    key(me, w, _seat, key: unknown) { if (able(me) && KEYS.includes(key as string)) queue(me, w, key as string) },
    draw(me) {
      const out = me.data.weapon === null
      Object.assign(me.data, { weapon: out ? 'swordshield' : null, holding: out ? ['sword', 'shield'] : [], seems: out ? 'armed' : 'player' })
    },
    ring(me, w) {
      const { ring, loud } = def(w, me.kind), bell = w.all('bell').find(b => far(w, b.data.pos, me.data.pos) < ring)
      if (bell) raise(w, me, 'bell', bell.data.pos, loud)
    },
  },
}
