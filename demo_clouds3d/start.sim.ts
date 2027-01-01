// Where a seat's plane starts, a `start` actor of the scene, one per slot: at `pos`, its nose along `heading`
// (radians clockwise from -z), level, flying at `speed` metres a second with its lever at `throttle`. It has no
// rule and is not drawn.
import type { Kind } from '#engine/engine.ts'

export const start: Kind = {}
