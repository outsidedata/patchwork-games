// A hoop of the course (`course.sim.ts`): `pos` its middle, `yaw` the way it is flown through, `n` which it is. `under` is the ground below it, found on its first step.
import type { Kind } from '#engine/engine.ts'
import { over } from '#plugins/flight2d/flight2d.sim.ts'

export const hoop: Kind = { before(me, _dt, w) { if (me.data.under === null) me.data.under = over(w, me.data.pos[0], me.data.pos[1]) } }
