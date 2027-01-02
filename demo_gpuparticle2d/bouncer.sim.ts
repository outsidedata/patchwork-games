// The bouncer: one of shapes2d's shapes, which falls under its `gravity` from the height `y` its row starts at, and each time it
// reaches the floor leaves it again at `bounce` a second and counts one more in `bounces`. It goes along `up`, over the point `at`.
// Its numbers are its definition in the scene's `defs`, in the world's steps. The dust it throws up is its actor's, drawn in the page
// (`bouncer.client.ts`).
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { move } from '#plugins/shapes2d/shapes2d.sim.ts'

export const bouncer: Kind = {
  tick(me, dt, w) {
    const d = me.data, k = def(w, me.kind)
    d.vy -= k.gravity * dt
    d.y += d.vy * dt
    if (d.y <= 0) {
      d.y = 0
      d.vy = k.bounce
      d.bounces++
    }
    move(w, me, (k.up as number[]).map((u, i) => (k.at[i] ?? 0) + u * d.y))
  },
}
