// What the seat plays as: in the yard a jeep physics2d drives, by its row's `car`, and in the hopper a spout that slides along the top. Either
// pours: while `pouring` is held, a load of the chosen material every few steps, put down before the jeep or out of the spout. The last of them are on
// `loads`, each `{ id, material, at, size }`, where the tipper hands them to pbd2d once each, and `tipped` is how many there have been.
import type { Kind } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { drive, place } from '#plugins/physics2d/physics2d.sim.ts'

const kept = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const within = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
// how many loads stay on the row: more than a page ever draws the steps of at once
const KEPT = 8

export const player: Kind = {
  before(me, dt, w) {
    const d = me.data, { pour, spout, materials } = def(w, 'player')
    if (!d.stood) {
      const { pos, yaw } = w.find('start', s => s.data.slot === d.seat).data
      if (d.car) place(me, w, pos, yaw)
      else d.pos = [...pos]
      d.stood = true
    }
    if (d.car) drive(me, w, { throttle: d.throttle, brake: d.brake, steer: d.steer })
    else d.pos = [within(d.pos[0] - d.steer * spout.speed * dt, spout.from, spout.to), d.pos[1]]
    d.since++
    if (!d.pouring || d.since < pour.every || d.tipped >= pour.most) return
    const { high, ahead, size } = d.car ? pour.yard : { ...pour.hopper, high: 0, ahead: 0 }
    const at = d.car ? [d.pos[0] + math.cos(d.yaw) * ahead, d.pos[1] - math.sin(d.yaw) * ahead, high] : [d.pos[0], d.pos[1] + 0.6]
    d.since = 0
    d.loads = [...d.loads.slice(1 - KEPT), { id: `${me.id}.${d.tipped++}`, material: materials[d.material], at, size }]
  },
  acts: {
    throttle(me, _w, _seat, v: unknown) { if (kept(v)) me.data.throttle = within(v, -1, 1) },
    steer(me, _w, _seat, v: unknown) { if (kept(v)) me.data.steer = within(v, -1, 1) },
    brake(me, _w, _seat, v: unknown) { if (kept(v)) me.data.brake = within(v, 0, 1) },
    pour(me, _w, _seat, on: unknown) { me.data.pouring = on === 1 || on === true },
    take(me, w, _seat, n: unknown) { if (kept(n) && def(w, 'player').materials[n]) me.data.material = n },
    reset(me) { me.data.stood = false },
    go(_me, w, seat, where: unknown) { w.call(w.find('scenemanager'), 'go', seat, w.world[where === 'camera' ? 'camera' : 'next'] ?? w.world.next) },
  },
}
