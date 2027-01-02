// The seat's hero, moved by motion2d. `stick` is the way its keys point in the world, `run` and `guard` the keys held, and
// `weapon` what is in its hands, a name of its definition's `order`, or null; `holding` is the items of it, which item2d draws.
// Every other key goes into motion2d's buffer as it is.
//
// A blow lands while its clip's `blow` is open on the nearest dummy its hand or foot is within the weapon's `reach` of, once
// a swing (`struck`), and both are frozen for the definition's `freeze`. A clip's `loose` lets a shot go, seen from above
// straight at the dummy its blows go to, since a hand is out to one side.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { drive, queue, where } from '#plugins/motion2d/motion2d.sim.ts'

const KEYS = ['jump', 'use', 'light', 'heavy', 'special', 'taunt', 'hit', 'die']
const LIMBS = ['LeftHand', 'RightHand', 'LeftFoot', 'RightFoot']
const apart = (a: number[], b: number[]) => math.hypot(a[0] - b[0], a[1] - b[1])
const nearest = (w: W, pos: number[], far: number): Row | undefined =>
  w.all('dummy').filter(r => r.data.health > 0 && apart(r.data.pos, pos) < far).sort((a, b) => apart(a.data.pos, pos) - apart(b.data.pos, pos))[0]

// The way it faces, along the world's x and y.
const ahead = (d: Row['data']) => [math.cos(d.facing * 2 * Math.PI), d.view === 'side' ? 0 : -math.sin(d.facing * 2 * Math.PI)]

function arm(me: Row, w: W, weapon: string | null) {
  me.data.weapon = weapon
  me.data.holding = weapon ? [...def(w, me.kind).holds[weapon]] : []
  if (weapon) queue(me, w, 'draw')
}

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data, is = def(w, me.kind)
    if (!d.stood) Object.assign(d, { pos: w.find('start', s => s.data.slot === d.seat).data.pos, stood: true })
    d.target = nearest(w, d.pos, is.lock)?.data.pos ?? null
    drive(me, w, dt, d.stick, [...(d.run ? ['fast'] : []), ...(d.guard ? ['guard'] : []), ...(d.weapon ? ['armed', d.weapon] : [])])
    if (d.markers.includes('blow')) d.struck = false
    if (!d.struck && d.windows.includes('blow')) {
      const reach = is.reach[d.weapon ?? 'fists'], flat = d.view === 'side', way = ahead(d)
      for (const limb of LIMBS) {
        const at = where(me, w, limb)
        const hit = w.all('dummy').find(r => {
          const { tall, wide } = def(w, r.kind), [x, y] = r.data.pos, h = flat ? y - at[1] : at[2] - r.data.pos[2]
          const off = [x - d.pos[0], flat ? 0 : y - d.pos[1]]
          return r.data.health > 0 && h > 0 && h < tall + 0.3 && off[0] * way[0] + off[1] * way[1] > 0 && apart(flat ? [x, 0] : [x, y], flat ? [at[0], 0] : at) < reach + wide
        })
        if (!hit) continue
        w.call(hit, 'struck', d.seat, me.id)
        d.struck = true
        d.stop = is.freeze
        break
      }
    }
    const shot = is.shots[d.weapon]
    if (shot && d.markers.includes('loose')) {
      const pos = where(me, w, shot.bone), to = d.view === 'field' && d.target ? [d.target[0] - pos[0], d.target[1] - pos[1]] : ahead(d), l = math.hypot(...to)
      w.spawn('shot', { pos, way: to.map(v => v / l), look: shot.look })
    }
  },
  acts: {
    move(me, _w, _seat, x: unknown, y: unknown) {
      if (typeof x !== 'number' || typeof y !== 'number' || !Number.isFinite(x) || !Number.isFinite(y)) return
      const l = Math.max(1, math.hypot(x, y))
      me.data.stick = [x / l, y / l]
    },
    run(me, _w, _seat, on: unknown) { me.data.run = on === true || on === 1 },
    guard(me, _w, _seat, on: unknown) { me.data.guard = on === true || on === 1 },
    key(me, w, _seat, key: unknown) { if (KEYS.includes(key as string)) queue(me, w, key as string) },
    // the weapon drawn, or put away
    draw(me, w) {
      const { order } = def(w, me.kind)
      arm(me, w, me.data.weapon ? null : order[0])
    },
    next(me, w, _seat, by: unknown) {
      const { order } = def(w, me.kind), step = by === -1 ? -1 : 1, at = order.indexOf(me.data.weapon)
      arm(me, w, order[(at + step + order.length) % order.length])
    },
    go(me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, me.data.view === 'side' ? 'field' : 'side') },
  },
}
