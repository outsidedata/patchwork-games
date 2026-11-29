// Where a seat's eye starts: a `start` actor of the scene, one per slot, `up` metres over the floor at `at` [x, z],
// looking along `yaw` and down by `pitch`. The `player` row stands its eye on the start of its slot. It has no rule
// and is not drawn.
import type { Kind } from '#engine/engine.ts'

export const start: Kind = {}
