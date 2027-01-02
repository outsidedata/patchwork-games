// The battle for the farm: waves of tanks, each a little harder than the last, as its definition's `waves` say, [how many of each of its `sorts`]. Each comes in by one of its `gates`, not one within `near` metres of the
// seat's tank, and goes round its `route` till it sees somebody. The next comes `rest` seconds after the last is knocked out. It counts what has been, and `again` begins it again.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { blocked } from '#plugins/tanks2d/tanks2d.sim.ts'
import { sheets } from '#plugins/tanks2d/tanks2d.sheets.ts'

const left = (w: W) => w.all('foe').filter((r: Row) => !r.data.wrecked)

export const battle: Kind = {
  tick(me, dt, w) {
    const d = me.data, { waves, sorts, rest, gates, apart, near, route } = def(w, me.kind), mine = w.all('player')[0]?.data
    if (mine?.health == null) return
    for (const r of w.all('foe')) if (r.data.wrecked && !d.counted.includes(r.id)) Object.assign(d, { counted: [...d.counted, r.id], downed: d.downed + 1 })
    d.best = Math.max(d.best, d.downed)
    if (left(w).length || mine.wrecked) return
    d.wait -= dt
    if (d.wait > 0) return
    d.wave++
    d.wait = rest
    const away = (g: number[]) => math.hypot(g[0] - mine.pos[0], g[1] - mine.pos[1]), open = gates.filter((g: number[]) => away(g) > near), gate = open[Math.floor(w.die() * open.length)], taken: number[][] = []
    ;(waves[Math.min(d.wave, waves.length - 1)] as number[]).forEach((count, sort) => {
      for (let i = 0; i < count; i++) {
        // the first place by the gate where it stands clear of the trees and of the others
        const tank = sheets(w.world).tanks[sorts[sort].tank], yaw = math.atan2(-(mine.pos[1] - gate[1]), mine.pos[0] - gate[0])
        for (let n = 0; n < 200; n++) {
          const a = w.die() * 2 * Math.PI, r = Math.sqrt(w.die()) * (apart + n * 0.25), pos = [gate[0] + math.cos(a) * r, gate[1] + math.sin(a) * r]
          if (taken.some(t => math.hypot(t[0] - pos[0], t[1] - pos[1]) < apart) || blocked(w, tank, [...pos, 40], yaw)) continue
          taken.push(pos)
          w.spawn('foe', { ...sorts[sort], pos, yaw, route })
          break
        }
      }
    })
  },
  acts: {
    again(me, w) {
      for (const r of w.all('foe')) w.end(r)
      Object.assign(me.data, { wave: -1, wait: def(w, me.kind).rest / 2, downed: 0, counted: [] })
    },
  },
}
