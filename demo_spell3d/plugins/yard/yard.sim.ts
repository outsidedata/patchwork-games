// yard: the posts demo_spell3d's casters cast at, the server's half. How big a post is and how it stands in the way are its
// `world.shapes3d` kind's, a cylinder, and a spell meets it as the same cylinder. `post` is its rule: its `hit` act, which a
// spell that lands on it calls (a rule's, seat −1), counts it on `hits` and its damage on `taken`; a seat's own message is
// refused.
//
// What a spell leaves on someone, a post, a buddy or a caster, is on their row's `worn`, `[{ spell, left }]`, the seconds left of
// each, and their definition's `wears`, `{ <spell>: seconds }`, says which stay on them and how long:
//   wear(me, w, spell)   the spell put on, for the whole of its seconds again when it is on already
//   wearing(me, dt)      once a step: each a step nearer its end, and off at it
//
// `posts(w)` is every post as a spell meets it, for `yard.hitscan3d.ts`.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'

export type On = { spell: string; left: number }
export function wear(me: Row, w: W, spell: string) {
  const left: number | undefined = def(w, me.kind).wears[spell]
  if (left !== undefined) me.data.worn = [...me.data.worn.filter((o: On) => o.spell !== spell), { spell, left }]
}
export function wearing(me: Row, dt: number) {
  if (me.data.worn.length) me.data.worn = me.data.worn.map((o: On) => ({ ...o, left: o.left - dt })).filter((o: On) => o.left > 0)
}

export const post: Kind = {
  tick(me, dt) {
    wearing(me, dt)
  },
  acts: {
    hit(me, w, seat, struck: any) {
      if (seat >= 0) return
      me.data.hits += 1
      me.data.taken += struck.damage
      wear(me, w, struck.spell)
    },
  },
}

export const posts = (w: W) => {
  const { radius, height } = w.world.shapes3d.kinds.post.shape.cylinder
  return w.all('post').map(r => ({ id: r.id, kind: r.kind, pos: r.data.pos, shapes: [{ part: 'post', cylinder: { pos: r.data.pos, radius, height } }] }))
}
