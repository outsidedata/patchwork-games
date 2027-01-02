// A canister a robot takes. It is where the hand that has it puts it (`plugins/mech3d/words/grip.ts`), or where it was last set down.
import type { Kind } from '#engine/engine.ts'
import { rotate } from '#plugins/mech3d/mech3d.body.ts'
import * as math from '#plugins/math/math.sim.ts'
import { move } from '#plugins/shapes3d/shapes3d.sim.ts'

export const canister: Kind = {
  acts: {
    held(me, w, _seat, x: number, y: number, z: number, ...rot: number[]) {
      const ahead = rotate(rot, [0, 0, 1])
      move(w, me, [x, y, z], math.atan2(ahead[0], ahead[2]))
    },
  },
}
