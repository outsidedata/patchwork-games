// A safe of the gravity gun's room: a box too heavy for the gun to lift, which it can only punt.
// A body of box3d: its kind's Body is `world.box3d.kinds.safe` in grav.scene.json, and box3d moves
// its row. It has no rule of its own.
import type { Kind } from '#engine/engine.ts'

export const safe: Kind = {}
