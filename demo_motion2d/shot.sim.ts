// What a crossbow, a bow or a staff lets go: it flies along `way` at the speed of its look's definition till it meets a
// shape or a dummy, or has flown its `life`.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { ray } from '#plugins/shapes2d/shapes2d.sim.ts'

export const shot: Kind = {
  tick(me, dt, w) {
    const d = me.data, { speed, life } = def(w, me.kind)[d.look], far = speed * dt
    d.age += dt
    const flat = d.pos.length === 2
    const hit = w.all('dummy').find(r => {
      const { tall, wide } = def(w, r.kind), [x, y] = r.data.pos, h = flat ? y - d.pos[1] : d.pos[2] - r.data.pos[2]
      return r.data.health > 0 && h > 0 && h < tall && math.hypot(x - d.pos[0], flat ? 0 : y - d.pos[1]) < wide + far
    })
    if (hit) w.call(hit, 'struck', 0, w.find('player').id)
    if (hit || d.age > life || ray(w, d.pos, d.way, far, d.pos[2])) { w.end(me); return }
    d.pos = d.pos.map((v: number, i: number) => v + (d.way[i] ?? 0) * far)
  },
}
