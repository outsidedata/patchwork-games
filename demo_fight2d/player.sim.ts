// The seat's hero: motion2d moves it, fight2d lands its blows and takes those it is struck by. `weapon` is what it holds, a name of its
// definition's `order`, or null for its fists; `holding` the items of it, which item2d draws.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { able, foe, settle, strike, wound } from '#plugins/fight2d/fight2d.sim.ts'
import { drive, queue } from '#plugins/motion2d/motion2d.sim.ts'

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
    // the next weapon, past the last of them its fists
    next(me, w) {
      const { order, holds } = def(w, me.kind), at = order.indexOf(me.data.weapon) + 1
      me.data.weapon = order[at] ?? null
      me.data.holding = me.data.weapon ? [...holds[me.data.weapon]] : []
    },
    go(me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, me.data.view === 'side' ? 'field' : 'side') },
  },
}
