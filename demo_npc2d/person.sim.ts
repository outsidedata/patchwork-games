// Everyone in the village and the camp but the hero: npc2d has each see, hear, choose and go about it by its kind's entry, and fight2d
// lands its blows and takes those it is struck by. Struck, it knows who by, as if it had seen them.
import type { Kind } from '#engine/engine.ts'
import { settle, strike, wound } from '#plugins/fight2d/fight2d.sim.ts'
import { live } from '#plugins/npc2d/npc2d.sim.ts'

export const person: Kind = {
  tick(me, dt, w) {
    live(me, w, dt)
    strike(w, me)
    settle(w, me, dt)
  },
  acts: {
    hit(me, w, _seat, blow) {
      wound(w, me, blow)
      const by = w.get(blow.by), what = by.data.seems ?? by.kind
      me.data.facts = { ...me.data.facts, [what]: { pos: by.data.pos, age: 0, seen: false, id: by.id } }
      me.data.noticing = { ...me.data.noticing, [by.id]: 1 }
      me.data.wait = 0
    },
  },
}
