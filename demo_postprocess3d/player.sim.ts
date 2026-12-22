// The row one seat possesses. `addons/player` spawns it, sends it to that seat alone, and writes the
// slot it gave the connection into `seat`. It plays as nothing: what its keys turn on and off is the
// page's own picture.
import type { Kind } from '#engine/engine.ts'

export const player: Kind = {}
