// A swarm of bees, gnats or ants, by the species its row names: bugs2d's `lead` is the whole of its rule, and bugs2d draws it.
import type { Kind } from '#engine/engine.ts'
import { lead } from '#plugins/bugs2d/bugs2d.sim.ts'

export const swarm: Kind = { tick(me, dt, w) { lead(me, w, dt) } }
