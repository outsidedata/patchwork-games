// Somebody who lives in the desert: npc2d has them wander, and run from a jeep they see. Hit by a car, or by anything physics2d throws, harder than `hard` metres a second, they fly: they are given
// its speed, `on` times, and a lift, `lift` metres a second and so much more for each of its own (`dude` of the definitions), fall as motion2d has any body fall, bounce while they still go fast, lie `lie` seconds, and get up. They are no body of the physics, so nothing
// is stopped by them.
//
// Row fields: `thrown`, the times they have bounced, null on their feet; `down`, the seconds they still lie.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { drive, queue } from '#plugins/motion2d/motion2d.sim.ts'
import { live } from '#plugins/npc2d/npc2d.sim.ts'
import { struck } from '#plugins/physics2d/physics2d.sim.ts'

export const dude: Kind = {
  tick(me, dt, w) {
    const d = me.data
    if (d.thrown === null && d.down <= 0) return live(me, w, dt)
    const { bounce, bounces, fast, lie } = def(w, 'dude'), was = d.vel as number[], air = !d.grounded
    drive(me, w, dt, [0, 0], [])
    if (d.thrown !== null && air && d.grounded) {
      if (d.thrown < bounces && math.hypot(was[0], was[1]) > fast) Object.assign(d, { vel: [was[0] * bounce, was[1] * bounce, -was[2] * bounce], grounded: false, on: null, thrown: d.thrown + 1 })
      else Object.assign(d, { thrown: null, down: lie })
    } else if (d.thrown === null) {
      d.down -= dt
      if (d.down <= 0) { d.down = 0; queue(me, w, 'rise') }
    }
  },
  after(me, _dt, w) {
    const d = me.data, { hard, lift, on, most, size } = def(w, 'dude')
    if (d.thrown !== null) return
    const hit = struck(w, d.pos, size)
    if (!hit || hit.speed < hard) return
    const [x, y, h] = hit.vel, l = Math.min(1, most / hit.speed)
    Object.assign(d, { vel: [x * l * on, y * l * on, Math.max(0, h) * l + lift[0] + lift[1] * Math.min(most, hit.speed)], grounded: false, on: null, thrown: 0, down: 0, doing: '', facing: (math.atan2(y, -x) / (2 * Math.PI) + 1) % 1 })
    queue(me, w, 'down')
  },
}
