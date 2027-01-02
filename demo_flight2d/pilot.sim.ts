// A plane that flies itself: flight2d's, flown by its pilot (`world.flight2d.pilots`, the row's `pilot`) round its `route`, and after whoever of another team it sees. It is launched on its first step where its `pos` and its
// `yaw` have it. Shot down and lying wrecked, it is gone after its definition's `lies` seconds.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { fly, launch, wound, type Blow } from '#plugins/flight2d/flight2d.sim.ts'
import { pilot as thinks } from '#plugins/flight2d/flight2d.pilot.ts'

export const pilot: Kind = {
  tick(me, dt, w) {
    const d = me.data
    if (d.health == null) launch(me, w, d.pos, d.yaw)
    thinks(me, w, dt)
    fly(me, w, dt)
    if (d.crashed && (d.lies += dt) > def(w, me.kind).lies) w.end(me)
  },
  acts: { hit(me, w, _seat, blow: Blow) { wound(me, w, blow) } },
}
