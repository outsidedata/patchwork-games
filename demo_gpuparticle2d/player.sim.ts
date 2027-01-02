// The row one seat possesses. Every scene plays itself, so the seat watches, throws an effect where it clicks, the one its row names as its `throws`, and goes on to the
// scene its `next` names.
import type { Kind } from '#engine/engine.ts'
import { emit } from '#plugins/gpuparticle2d/gpuparticle2d.sim.ts'

export const player: Kind = {
  acts: {
    go(me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, me.data.next) },
    throw(me, w, _seat, ...at: unknown[]) {
      if (me.data.throws && at.length === me.data.throws.at.length && at.every(v => typeof v === 'number' && Number.isFinite(v))) emit(w, me.data.throws.effect, at.map((v, i) => (v as number) + me.data.throws.at[i]))
    },
  },
}
