// A paddle that turns about its middle, `turn` of the definitions in radians a second, the way its row says. shapes2d stands it in the world and
// draws it, and the grains are pushed about by it.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { move } from '#plugins/shapes2d/shapes2d.sim.ts'

export const paddle: Kind = {
  tick(me, dt, w) {
    me.data.angle += me.data.way * def(w, 'paddle').turn * dt
    move(w, me, me.data.pos, { rot: [math.cos(me.data.angle), math.sin(me.data.angle)] })
  },
}
