// What the seat plays as: on the street a jeep physics2d drives, by its row's `car`, and on the site a crane that slides along the top with a ball on its rope (`ball.sim.ts`). Either sets off explosions, where the page
// says or before the jeep, and `reset` has every building whole again: `mended` counts how many times, which every page mends its own by.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { drive, place } from '#plugins/physics2d/physics2d.sim.ts'
import { blast } from '#plugins/smash2d/smash2d.sim.ts'

const kept = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const within = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export const player: Kind = {
  before(me, dt, w) {
    const d = me.data, { crane } = def(w, 'player')
    if (!d.stood) {
      const { pos, yaw } = w.find('start', s => s.data.slot === d.seat).data
      if (d.car) place(me, w, pos, yaw)
      else d.pos = [...pos]
      d.stood = true
    }
    if (d.car) return drive(me, w, { throttle: d.throttle, brake: d.brake, steer: d.steer })
    d.pos = [within(d.pos[0] - d.steer * crane.speed * dt, crane.from, crane.to), d.pos[1]]
    d.rope = within(d.rope - d.throttle * crane.speed * 0.5 * dt, crane.low, crane.long)
  },
  acts: {
    throttle(me, _w, _seat, v: unknown) { if (kept(v)) me.data.throttle = within(v, -1, 1) },
    steer(me, _w, _seat, v: unknown) { if (kept(v)) me.data.steer = within(v, -1, 1) },
    brake(me, _w, _seat, v: unknown) { if (kept(v)) me.data.brake = within(v, 0, 1) },
    blast(me, w, _seat, x: unknown, y: unknown) {
      const d = me.data, { radius, speed, up, ahead } = def(w, 'player').blast[w.world.here], own = d.car ? [d.pos[0] + math.cos(d.yaw) * ahead, d.pos[1] - math.sin(d.yaw) * ahead] : undefined
      const at = kept(x) && kept(y) ? [x, y] : own
      if (at) blast(w, d.car ? [...at, up] : at, { radius, speed })
    },
    reset(me) { me.data.mended++ },
    go(_me, w, seat, where: unknown) { w.call(w.find('scenemanager'), 'go', seat, w.world[where === 'camera' ? 'camera' : 'next'] ?? w.world.next) },
  },
}
