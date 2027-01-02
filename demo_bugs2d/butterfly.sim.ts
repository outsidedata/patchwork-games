// A butterfly or a dragonfly, by the bug its row names: bugs2d's `fly` is the whole of its rule, and bugs2d draws it.
import type { Kind } from '#engine/engine.ts'
import { fly } from '#plugins/bugs2d/bugs2d.sim.ts'

export const butterfly: Kind = { tick(me, dt, w) { fly(me, w, dt) } }
