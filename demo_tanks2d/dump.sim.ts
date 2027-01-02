// A dump of fuel drums: so much damage (its definition's `holds`) and it goes up, and hurts every tank near it, whoever's.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { emit } from '#plugins/particle2d/particle2d.sim.ts'
import { tanks, type Blow, type V3 } from '#plugins/tanks2d/tanks2d.sim.ts'

export const dump: Kind = {
  acts: {
    hit(me, w, _seat, { damage }: Blow) {
      const d = me.data, { holds, up, blast } = def(w, me.kind)
      if (d.taken >= holds || (d.taken += damage) < holds) return
      const at: V3 = [d.pos[0], d.pos[1], d.pos[2] + up]
      emit(w, 'blast', at)
      for (const r of tanks(w)) {
        const x = r.data.pos[0] - at[0], y = r.data.pos[1] - at[1], away = math.hypot(x, y)
        if (away < blast.radius && !r.data.wrecked) w.call(r, 'hit', -1, { by: me.id, damage: blast.damage * (1 - away / blast.radius), at, way: [x / (away || 1), y / (away || 1), 0.2] } satisfies Blow as never)
      }
      w.end(me)
    },
  },
}
