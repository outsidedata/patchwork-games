// The seat's animal: animal2d's `controlled`, which the others see for what it is (`seems`). It bites by fight2d, and one that is felled lies a while and begins again at its start.
import type { Kind } from '#engine/engine.ts'
import { controlled } from '#plugins/animal2d/animal2d.sim.ts'
import { able, settle, strike, wound } from '#plugins/fight2d/fight2d.sim.ts'

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data, { health } = w.world.fight2d.kinds[d.as]
    d.seems = d.as
    const go = d.go
    if (!able(me)) Object.assign(d, { go: [0, 0], press: null })
    controlled.tick!(me, dt, w)
    d.go = go
    strike(w, me)
    // up again before it would be gone
    if (d.down > 0 && d.down <= 2 * dt) Object.assign(d, { stood: false, health, down: 0, act: null, mode: null, shove: null })
    settle(w, me, dt)
  },
  acts: {
    ...controlled.acts,
    hit: (me, w, _seat, blow) => wound(w, me, blow),
    animal(me, w, seat, by) {
      if (!able(me)) return
      controlled.acts!.animal(me, w, seat, by)
      me.data.health = w.world.fight2d.kinds[me.data.as].health
    },
  },
}
