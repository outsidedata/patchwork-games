// The wrecking ball: a weight on a rope that hangs from the seat's crane, swung by where the crane goes. Its numbers are the `crane` of the player's definition. shapes2d stands it in the world, and smash2d's buildings are broken by it.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { move } from '#plugins/shapes2d/shapes2d.sim.ts'

export const ball: Kind = {
  tick(me, dt, w) {
    const d = me.data, { heavy, loses } = def(w, 'player').crane, crane = w.find('player')?.data
    if (!crane?.stood) return
    d.vel = [d.vel[0] * (1 - loses * dt), (d.vel[1] + heavy * dt) * (1 - loses * dt)]
    let to = [d.pos[0] + d.vel[0] * dt, d.pos[1] + d.vel[1] * dt]
    // no further from the crane than its rope is long
    const off = [to[0] - crane.pos[0], to[1] - crane.pos[1]], far = math.hypot(off[0], off[1])
    if (far > crane.rope) to = [crane.pos[0] + (off[0] / far) * crane.rope, crane.pos[1] + (off[1] / far) * crane.rope]
    d.vel = [(to[0] - d.pos[0]) / dt, (to[1] - d.pos[1]) / dt]
    move(w, me, to)
  },
}
