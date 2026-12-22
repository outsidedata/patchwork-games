// A body that strolls between the scene's posts: an X Bot walked by walker as one of its agents (its numbers
// `world.walker.kinds.wanderer`), played by anim (`world.anim.kinds.wanderer`), whose feet leave
// their prints in the soft ground. It stands at `pos` [x, y, z] in its `actors` entry; its own fields, beside walker's and anim's:
// `post`, the id of the `post` row it heads for or rests at (0 before it has chosen one), and `wait`, the
// seconds it rests there yet.
//
// Each step, resting, it stands; otherwise walker's `seek` takes it toward its post at the kind's `seekSpeed`
// over the land, round the other bodies, and it strides (`plugins/gait`). Within its definition's `stop`
// metres of the post it rests for a time between the definition's `rest` [least, most] seconds, rolled on the
// scene's die, and then chooses, on the die, a post no other wanderer holds; the post a row has chosen is its
// `post` field, so two never head for one.
//
// A car that runs into it (`hit`, called by hitscan3d's mod for box3dvehicle, never by a seat) knocks it limp: ragdoll3d
// throws it the way the car went at the definition's `thrown` of its speed, struck `struck` metres up, it lies `lies`
// seconds, and then stands where it was struck and walks on.
import type { Kind, Row, W } from '#engine/engine.ts'
import { rest } from '#plugins/anim/anim.sim.ts'
import { die, lie, rise } from '#plugins/ragdoll3d/ragdoll3d.sim.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { groundOf, seek } from '#plugins/walker/walker.sim.ts'
import { stride } from './plugins/gait/gait.sim.ts'

// A post no other wanderer holds, chosen on the die, other than the one it is at.
function choose(me: Row, w: W): number {
  const held = new Set(w.all('wanderer').filter(o => o.id !== me.id).map(o => o.data.post))
  const free = w.all('post').filter(s => s.id !== me.data.post && !held.has(s.id))
  if (!free.length) return me.data.post
  return free[Math.floor(w.die() * free.length)].id
}

export const wanderer: Kind = {
  tick(me, dt, w) {
    const d = me.data
    const k = def(w, me.kind)
    if (d.limp) {
      lie(me)
      if (d.limpFor * dt >= k.lies) { rise(w, me); rest(me); d.vel = [0, 0, 0] }
      return
    }
    if (!d.post) d.post = choose(me, w)
    if (d.wait > 0) {
      d.wait = Math.max(0, d.wait - dt)
      d.want = [0, 0]
      if (d.wait === 0) d.post = choose(me, w)
    } else {
      const [x, z] = w.get(d.post).data.pos
      if (seek(me, w, [x, z], k.stop, groundOf(w))) d.wait = k.rest[0] + w.die() * (k.rest[1] - k.rest[0])
    }
    d.face = null
    stride(me, w, dt)
  },
  acts: {
    hit(me, w, seat, struck) {
      if (seat >= 0) return
      const k = def(w, me.kind)
      die(w, me, { dir: [struck.dir[0], struck.dir[2]], speed: struck.speed * k.thrown, height: k.struck })
    },
  },
}
