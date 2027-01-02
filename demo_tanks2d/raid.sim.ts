// The raid on the town: every tank in it knocked out and every dump blown up, against the clock. Its definition's `foes` and `dumps` say who and what is there, and where. `state` is null before they are put there, then `on`,
// and `won` when none is left; `t` is the seconds of this one and `best` of the quickest; `foes` and `dumps` are how many are left. `again` puts them all back. Fences that were driven down stay down.
import type { Kind, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { heightAt } from '#plugins/terrain2d/terrain2d.sim.ts'

const left = (w: W) => ({ foes: w.all('foe').filter(r => !r.data.wrecked).length, dumps: w.all('dump').length })

export const raid: Kind = {
  tick(me, dt, w) {
    const d = me.data
    if (d.state === null) {
      const { foes, dumps } = def(w, me.kind)
      for (const f of foes) w.spawn('foe', structuredClone(f))
      for (const [x, y] of dumps) w.spawn('dump', { pos: [x, y, heightAt(w, x, y) ?? 0] })
      Object.assign(d, { state: 'on', t: 0, ...left(w) })
      return
    }
    Object.assign(d, left(w))
    if (d.state === 'won') return
    d.t += dt
    if (!d.foes && !d.dumps) Object.assign(d, { state: 'won', best: Math.min(d.best ?? Infinity, d.t) })
  },
  acts: {
    again(me, w) {
      for (const kind of ['foe', 'dump']) for (const r of w.all(kind)) w.end(r)
      me.data.state = null
    },
  },
}
