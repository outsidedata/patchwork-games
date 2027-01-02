// The storm of the scene: its `streams`, each kept running by an entry of gpuparticle2d's ledger, and one of its `bursts` in turn every `every` seconds. Its acts
// throw one where the seat clicks.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { emit, entry } from '#plugins/gpuparticle2d/gpuparticle2d.sim.ts'

type Stream = { effect: string; at: number[] }

export const squall: Kind = {
  tick(me, dt, w) {
    const d = me.data, { hold, every, streams, bursts } = def(w, me.kind), was = d.t
    d.t += dt
    ;(streams as Stream[]).forEach(({ effect, at }, i) => {
      const held = d.held[i] ? entry(w, d.held[i]) : undefined
      if (held) held.life = held.age + hold
      else d.held = { ...d.held, [i]: emit(w, effect, at, { life: hold }).id }
    })
    const n = Math.floor(d.t / every)
    if (n !== Math.floor(was / every)) emit(w, 'burst', bursts[n % bursts.length])
  },
}
