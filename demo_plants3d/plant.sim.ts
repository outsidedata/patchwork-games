// A plant of the greenhouse: a row of plants3d's (`plugins/plants3d/plants3d.sim.ts` says its fields), drawn by
// plants3d from its entry in the plant sheet `assets/plants.json`. Each step it grows by plants3d's `grow`, at the
// greenhouse row's `pace` (`greenhouse.sim.ts`). Its one act, `replant`, which only the greenhouse calls, cuts it back to
// planted.
import type { Kind } from '#engine/engine.ts'
import { grow } from '#plugins/plants3d/plants3d.sim.ts'

export const plant: Kind = {
  tick(me, dt, w) {
    grow(me, w, dt * w.find('greenhouse').data.pace)
  },
  acts: {
    replant(me) {
      me.data.grown = 0
    },
  },
}
