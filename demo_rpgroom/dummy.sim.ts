// The practice zombie of the arena: a zombie that notices nobody and never fights, there to be hit. It is rpg3d's `mob`
// (`plugins/rpg3d/rpg3d.sim.ts`) as the others are, so a blow freezes it, shoves it, knocks it down and kills it the same way.
// Its row's `post` is where it first stood, [x, y, z]. Its definition's `post` `{ key, within, after, stand }`: standing further
// than `within` metres from there, `after` seconds of play since it was last struck (fight3d's `since`), it starts its
// behaviour `key` (npc3d's `go`, committed), which walks it back; there again, it starts its behaviour `stand`.
import type { Kind } from '#engine/engine.ts'
import * as math from '#plugins/math/math.sim.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { npc } from '#plugins/npc3d/npc3d.sim.ts'
import { mob } from '#plugins/rpg3d/rpg3d.sim.ts'

const body = mob(npc)

export const dummy: Kind = {
  tick(me, dt, w) {
    body.tick!(me, dt, w)
    const d = me.data
    d.post ??= [...d.pos]
    const post = def(w, me.kind).post
    if (d.dead || d.fell !== '') return
    const there = math.hypot(d.pos[0] - d.post[0], d.pos[2] - d.post[2]) <= post.within
    if (d.doing === post.key) return there ? w.call(me, 'force', -1, post.stand) : undefined
    if (there || d.since < post.after) return
    w.call(me, 'order', -1, post.key, d.post[0], d.post[1], d.post[2])
  },
  acts: body.acts,
}
