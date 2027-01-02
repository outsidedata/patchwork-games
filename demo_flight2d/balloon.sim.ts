// A balloon on a cable over the truck that winds it in. So many hits (its definition's `holds`) and it goes up, and is gone.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { emit } from '#plugins/particle2d/particle2d.sim.ts'
import type { Blow } from '#plugins/flight2d/flight2d.sim.ts'

export const balloon: Kind = {
  acts: {
    hit(me, w, _seat, { damage, at }: Blow) {
      const d = me.data, { holds, up } = def(w, me.kind)
      d.taken += damage
      emit(w, 'spark', at)
      if (d.taken < holds) return
      emit(w, 'burst', [d.pos[0], d.pos[1], d.pos[2] + up])
      w.end(me)
    },
  },
}
