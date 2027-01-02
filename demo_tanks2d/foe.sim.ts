// A tank that fights by itself: tanks2d's, fought by its crew (`world.tanks2d.crews`, the row's `crew`) round its `route`, and after whoever of another team it sees. It is placed on its first step where its `pos` and its
// `yaw` have it. Its wreck is gone after its definition's `lies` seconds.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { crew } from '#plugins/tanks2d/tanks2d.crew.ts'
import { drive, place, wound, type Blow } from '#plugins/tanks2d/tanks2d.sim.ts'

export const foe: Kind = {
  tick(me, dt, w) {
    const d = me.data
    if (d.health == null) place(me, w, d.pos, d.yaw)
    crew(me, w, dt)
    drive(me, w, dt)
    if (d.wrecked && (d.lies += dt) > def(w, me.kind).lies) w.end(me)
  },
  acts: { hit(me, w, _seat, blow: Blow) { wound(me, w, blow) } },
}
