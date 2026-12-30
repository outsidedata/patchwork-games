// What the bench scene (`bench.scene.json`) throws particle3d's effects from, over and over, so a benchmark reads what
// throwing, moving and ending them costs. Its row: `pos` [x, y, z], the middle of the ground it throws over; `throws`,
// the name of the entry of its definition's `throws` it plays; `t`, the seconds since it last threw; `turn`, how far
// round its circle it has gone, radians; and `fx`, the id of the ledger entry it keeps running, 0 when it has none.
// Every number is the thrower's definition in `assets/demo_particle3d.json`, each entry the `effect` it throws and one of:
//   every    a burst every so many seconds, `n` of them at once, each at a point rolled evenly over a rectangle `over`
//            [x, z] metres either side of `pos`. The rolls are the scene's `seed`'s, so every run throws the same.
//   radius   one effect that never ends, its point carried round a circle of that many metres about `pos` at `speed`
//            metres a second.
// Every effect is thrown up, with the floor, y 0, as the height its particles come to rest at. It is not drawn.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { emit, entry } from '#plugins/particle3d/particle3d.sim.ts'

type Throw = { effect: string; every?: number; n?: number; over?: number[]; radius?: number; speed?: number }

export const thrower: Kind = {
  tick(me, dt, w) {
    const d = me.data
    const k = def(w, me.kind)
    const it = k.throws[d.throws] as Throw
    const [x, y, z] = d.pos
    if (it.radius !== undefined) {
      d.turn += (it.speed! / it.radius) * dt
      const at = [x + it.radius * math.sin(d.turn), y, z + it.radius * math.cos(d.turn)]
      const running = d.fx ? entry(w, d.fx) : undefined
      if (!running) d.fx = emit(w, it.effect, at, { life: k.hold, dir: [0, 1, 0], floor: 0 }).id
      else {
        running.at = at
        running.life = running.age + k.hold
      }
      return
    }
    d.t += dt
    if (d.t < it.every!) return
    d.t -= it.every!
    for (let i = 0; i < it.n!; i++) {
      const at = [x + (2 * w.die() - 1) * it.over![0], y, z + (2 * w.die() - 1) * it.over![1]]
      emit(w, it.effect, at, { dir: [0, 1, 0], floor: 0 })
    }
  },
}
