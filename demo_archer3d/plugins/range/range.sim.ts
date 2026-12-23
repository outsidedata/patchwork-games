// range: the straw bales demo_archer3d's archers shoot at, the server's half. A bale is a round bale standing on end:
// how big it is and how it stands in the way are its `world.shapes3d` kind's, a cylinder, and it is shot as the same
// cylinder. `bale` is its rule: its `hit` act, which the arrow that meets it calls (a rule's, seat −1), counts the
// arrow on `hits` and its damage on `taken`; a seat's own message is refused.
//
// `bales(w)` is every bale as a shot meets it, for `range.hitscan3d.ts`.
import type { Kind, W } from '#engine/engine.ts'

export const bale: Kind = {
  acts: {
    hit(me, _w, seat, struck: any) {
      if (seat >= 0) return
      me.data.hits += 1
      me.data.taken += struck.damage
    },
  },
}

export const bales = (w: W) => {
  const { radius, height } = w.world.shapes3d.kinds.bale.shape.cylinder
  return w.all('bale').map(r => ({ id: r.id, kind: r.kind, pos: r.data.pos, shapes: [{ part: 'bale', cylinder: { pos: r.data.pos, radius, height } }] }))
}
