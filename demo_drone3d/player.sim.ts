// The drone a seat flies: drone3d's (`plugins/drone3d/drone3d.sim.ts`), the one its `drone` names of
// `world.drone3d.drones` or `planes`, and its two sticks the acts `left` and `right`. Beside a drone's own fields it carries:
//   next   the `order` of the gate to fly next. Flown through, it is the one after it, and after the last the first. The scene
//          `cinema` has no gates, nor have `plane` and `bunker`.
//   mode   how its sticks fly it, `flight` its battery, motors and controller, with realistic modeling: drone3d's.
//   back   where a crash puts it, `{ pos, yaw }`: its slot's start, and then the last gate it flew through.
//   down   the seconds since it crashed, or came down on an empty battery. At its definition's `down` it is put back, hanging
//          still in the air, whole and on a full battery, or, a plane, flying level at its `cruise`.
//   flown  in a scene with planes, the drone or plane it was the step before. Changed to a plane, or from one, it is put back
//          too, since a plane that takes over from a drone hanging still would fall.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { fly, sticks, thrustOf } from '#plugins/drone3d/drone3d.sim.ts'
import { launched } from '#plugins/drone3d/drone3d.plane.ts'
import { through } from './gate.sim.ts'

// Its motors already hold it up. The drone's nose is −Z, so facing along `yaw` it is turned half way round from it.
function stand(me: Row, w: W) {
  const { pos, yaw } = me.data.back
  const { gravity, drones, planes } = w.world.drone3d, plane = planes?.[me.data.drone]
  const half = (yaw + Math.PI) / 2
  const start = plane ? launched(plane, gravity, yaw) : { rot: [0, math.sin(half), 0, math.cos(half)], vel: [0, 0, 0], thrust: thrustOf(drones[me.data.drone], gravity, 0) }
  Object.assign(me.data, { pos: [...pos], ...start, spin: [0, 0, 0], crashed: false, down: 0, flight: null })
}

export const player: Kind = {
  before(me, dt, w) {
    if (!me.data.back) {
      const { pos, yaw } = w.find('start', s => s.data.slot === me.data.seat).data
      me.data.back = { pos, yaw }
      stand(me, w)
    }
    const { drone, flown } = me.data, { planes } = w.world.drone3d
    if (planes) {
      me.data.flown = drone
      if (flown && flown !== drone && (planes[flown] || planes[drone])) stand(me, w)
    }
    const { crashed, flight } = me.data
    if (!crashed && !(flight?.charge <= 0 && flight.touching)) return
    me.data.down += dt
    if (me.data.down >= def(w, me.kind).down) stand(me, w)
  },
  tick(me, dt, w) {
    const was = me.data.pos
    fly(me, w, dt)
    const gate = w.all('gate').find(g => g.data.order === me.data.next)
    if (!gate || me.data.crashed || !through(gate, def(w, 'gate').size, was, me.data.pos)) return
    me.data.back = { pos: gate.data.pos, yaw: gate.data.yaw }
    me.data.next = (me.data.next + 1) % w.all('gate').length
  },
  acts: sticks,
}
