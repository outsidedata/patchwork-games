// yard: the posts demo_spell3d's casters cast at, the server's half. How big a post is and how it stands in the way are its
// `world.shapes3d` kind's, a cylinder, and a spell meets it as the same cylinder. `post` is its rule: its `hit` act, which a
// spell that lands on it calls (a rule's, seat −1), counts it on `hits` and its damage on `taken`; a seat's own message is
// refused.
//
// `posts(w)` is every post as a spell meets it, for `yard.hitscan3d.ts`.
import type { Kind, W } from '#engine/engine.ts'

export const post: Kind = {
  acts: {
    hit(me, _w, seat, struck: any) {
      if (seat >= 0) return
      me.data.hits += 1
      me.data.taken += struck.damage
    },
  },
}

export const posts = (w: W) => {
  const { radius, height } = w.world.shapes3d.kinds.post.shape.cylinder
  return w.all('post').map(r => ({ id: r.id, kind: r.kind, pos: r.data.pos, shapes: [{ part: 'post', cylinder: { pos: r.data.pos, radius, height } }] }))
}
