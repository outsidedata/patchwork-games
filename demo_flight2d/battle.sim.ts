// The battle over the front: waves of planes, each a little bigger than the last, as its definition's `waves` say, [how many of each of its `sorts`]. The next comes so many seconds after the last is down. It counts what has
// been brought down, and when the seat's own plane is a wreck the battle begins again.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'

const left = (w: W) => w.all('pilot').filter((r: Row) => r.data.team === 'red' && !r.data.down && !r.data.crashed)

export const battle: Kind = {
  tick(me, dt, w) {
    const d = me.data, { waves, sorts, rest, out, height, route } = def(w, me.kind), mine = w.all('player')[0]?.data
    if (mine?.health == null) return
    d.downed = w.all('pilot').filter((r: Row) => r.data.team === 'red' && (r.data.down || r.data.crashed) && !d.counted.includes(r.id)).reduce((n: number, r: Row) => { d.counted = [...d.counted, r.id]; return n + 1 }, d.downed)
    if (mine.crashed) {
      if (d.wave >= 0) Object.assign(d, { best: Math.max(d.best, d.downed), wave: -1, wait: rest })
      for (const r of left(w)) w.end(r)
      return
    }
    if (d.wave < 0 && d.wait === rest) d.downed = 0
    if (left(w).length) return
    d.wait -= dt
    if (d.wait > 0) return
    d.wave++
    d.wait = rest
    const many = waves[Math.min(d.wave, waves.length - 1)] as number[], all = many.reduce((a, b) => a + b, 0), from = w.die() * 2 * Math.PI
    let n = 0
    many.forEach((count, sort) => {
      for (let i = 0; i < count; i++, n++) {
        // side by side, out of one quarter of the sky, toward the seat's plane
        const a = from + (n - (all - 1) / 2) * 0.14, pos = [mine.pos[0] + Math.cos(a) * out, mine.pos[1] - Math.sin(a) * out, height[0] + w.die() * (height[1] - height[0])]
        w.spawn('pilot', { ...sorts[sort], team: 'red', pos, yaw: a + Math.PI, route: route.map((p: number[]) => [mine.pos[0] + p[0], mine.pos[1] + p[1], p[2]]) })
      }
    })
  },
}
