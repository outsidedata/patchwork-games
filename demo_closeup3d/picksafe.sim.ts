// The second safe, beside the first: the same item3d item `safe`, picked with the gamepad's two sticks
// (`plugins/lockpick`). Its row is `{ pos, rot, open, since }`: `open` once both sticks point at their marks, and
// `since` the seconds since, the time its look (`picksafe.client.ts`, the safe's own) poses its clips at. Its
// definition gives `lockpick`, the pick's numbers and look.
import type { Kind } from '#engine/engine.ts'

export const picksafe: Kind = {
  tick(me, dt) {
    if (me.data.open) me.data.since += dt
  },
}
