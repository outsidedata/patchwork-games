// The safe: the library's kit safe (`modern/office/storage/safe`), item3d's item `safe`, standing in the vault. Its row
// is `{ pos, rot, open, since }`: `open` once the right code is put in on its keypad (`plugins/keypad`), and `since`
// the seconds since, the time its look (`safe.client.ts`) poses its clips at. Its definition gives `code`, the keys
// that open it, and the keypad's look.
import type { Kind } from '#engine/engine.ts'

export const safe: Kind = {
  tick(me, dt) {
    if (me.data.open) me.data.since += dt
  },
}
