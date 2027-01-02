// One of the place's people, whom world2d spawns: npc2d has them go about their day by the entry of who they are (`as`).
import type { Kind } from '#engine/engine.ts'
import { live } from '#plugins/npc2d/npc2d.sim.ts'

export const person: Kind = { tick: (me, dt, w) => live(me, w, dt) }
