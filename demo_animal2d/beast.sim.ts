// Every animal but the seat's: npc2d has each see, choose and go about it by its kind's entry on animal2d's body, and fight2d fells one that is bitten. Bitten, it knows who by, as if
// it had seen them.
import type { Kind } from '#engine/engine.ts'
import { settle, wound } from '#plugins/fight2d/fight2d.sim.ts'
import { live } from '#plugins/npc2d/npc2d.sim.ts'

export const beast: Kind = {
  tick(me, dt, w) {
    live(me, w, dt)
    settle(w, me, dt)
  },
  acts: {
    hit(me, w, _seat, blow) {
      wound(w, me, blow)
      const by = Object.keys(w.world.npc2d.kinds).concat('player').flatMap(k => w.all(k)).find(r => r.id === blow.by)
      if (!by) return
      const what = by.data.seems ?? by.kind
      me.data.facts = { ...me.data.facts, [what]: { pos: by.data.pos, age: 0, seen: false, id: by.id } }
      me.data.wait = 0
    },
  },
}
