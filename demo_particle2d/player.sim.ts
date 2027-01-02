// The row one seat possesses. `addons/player` spawns it, sends it to that seat alone, and writes the
// slot it gave the connection into `seat`. Every scene plays itself, so the seat only watches, and goes on to the scene its `next` names.
import type { Kind } from '#engine/engine.ts'

export const player: Kind = {
  acts: {
    go(me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, me.data.next) },
  },
}
