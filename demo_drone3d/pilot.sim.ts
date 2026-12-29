// The pilot of bunker: Mixamo's X Bot, standing where its actor puts it at `pos`, facing along `yaw`, in the pose `holding` of its rig
// (`assets/pilot.rig.json`), one frame of a clip held. It is posed once and never moved again. anim draws it, with the goggles on its
// head and the radio in its hands (`world.anim.kinds.pilot`). It has no shape, so a drone flies through it.
import type { Kind } from '#engine/engine.ts'
import { pose } from '#plugins/anim/anim.sim.ts'

export const pilot: Kind = {
  before(me, _dt, w) {
    if (!me.data.clip) pose(me, w, 'holding')
  },
}
