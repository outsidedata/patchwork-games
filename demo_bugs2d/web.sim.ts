// An orb web, built as the scene begins: bugs2d's `spin` is the whole of its rule, and bugs2d draws it.
import type { Kind } from '#engine/engine.ts'
import { spin } from '#plugins/bugs2d/bugs2d.sim.ts'

export const web: Kind = { tick(me, dt, w) { spin(me, w, dt) } }
