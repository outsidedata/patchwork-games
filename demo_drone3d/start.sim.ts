// Where a seat's drone starts: a `start` actor of the circuit, one per slot, at its `pos` and facing along its
// `yaw`. The `player` row finds the one of its slot. It has no rule and is not drawn.
import type { Kind } from '#engine/engine.ts'

export const start: Kind = {}
