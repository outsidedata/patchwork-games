// The seat's hero: motion2d moves it, and fight2d lands its blows, lets its shots go and has it reel and fall. `stick` is the way its
// keys point in the world, `run` and `guard` the keys held, and `weapon` what is in its hands, a name of its definition's `order`, or null;
// `holding` is the items of it, which item2d draws. Every other key goes into motion2d's buffer as it is.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { modeOf } from '#plugins/render2d/render2d.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { able, foe, settle, strike, wound, type Blow } from '#plugins/fight2d/fight2d.sim.ts'
import { drive, queue } from '#plugins/motion2d/motion2d.sim.ts'

const KEYS = ['jump', 'use', 'light', 'heavy', 'special', 'taunt']
// A blow from nobody, to see it reel, and one it does not get up from at once. It goes no way: a way along the ground is one number from the side.
const blow = (w: W, me: Row, damage: number): Blow => ({ by: me.id, at: me.data.pos, way: modeOf(w.world) === 'side' ? [0] : [0, 0], damage, knock: 0, stop: 0, weapon: 'fists' })

function arm(me: Row, w: W, weapon: string | null) {
  me.data.weapon = weapon
  me.data.holding = weapon ? [...def(w, me.kind).holds[weapon]] : []
  if (weapon) queue(me, w, 'draw')
}

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data, is = def(w, me.kind)
    if (!d.stood) Object.assign(d, { pos: w.find('start', s => s.data.slot === d.seat).data.pos, stood: true })
    d.target = foe(w, me, is.lock)?.data.pos ?? null
    drive(me, w, dt, able(me) ? d.stick : [0, 0], [...(d.run ? ['fast'] : []), ...(d.guard ? ['guard'] : []), ...(d.weapon ? ['armed', d.weapon] : [])])
    strike(w, me)
    settle(w, me, dt)
  },
  acts: {
    hit: (me, w, _seat, struck) => wound(w, me, struck),
    reel(me, w) { wound(w, me, blow(w, me, 0)) },
    fall(me, w) { wound(w, me, blow(w, me, me.data.health)) },
    move(me, _w, _seat, x: unknown, y: unknown) {
      if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) return
      const l = Math.max(1, math.hypot(x, y))
      me.data.stick = [x / l, y / l]
    },
    run(me, _w, _seat, on: unknown) { me.data.run = on === true || on === 1 },
    guard(me, _w, _seat, on: unknown) { me.data.guard = on === true || on === 1 },
    key(me, w, _seat, key: unknown) { if (able(me) && KEYS.includes(key as string)) queue(me, w, key as string) },
    // the weapon drawn, or put away
    draw(me, w) {
      const { order } = def(w, me.kind)
      arm(me, w, me.data.weapon ? null : order[0])
    },
    next(me, w, _seat, by: unknown) {
      const { order } = def(w, me.kind), step = by === -1 ? -1 : 1, at = order.indexOf(me.data.weapon)
      arm(me, w, order[(at + step + order.length) % order.length])
    },
    go(me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, me.data.next) },
  },
}
