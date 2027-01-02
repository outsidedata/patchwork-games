// The plane a seat flies: flight2d's, on this row (`plane` names its sheet, and `fly` does the rest). It starts on its scene's `start`: on its wheels, or in the air where the start has an `air`.
//
// Its acts are the page's keys (`player.client.ts`). Each value comes from outside the program, so one that isn't a finite number does nothing, and one past its range is kept to it:
//   roll, pitch   the stick, -1 to 1, right and nose-up positive
//   lever    -1 to 1, which way the throttle is being moved; it stays where it is let go of
//   trigger  0 or 1
//   stunt    one of its plane's, by name
//   take     another plane, by its name, from the start
//   lamps    its lamps on or off
//   hour     the sky goes on by so many hours
//   clouds   so much of the sky has clouds, 0 to 1
//   reset    back to the start
//   go       the seat goes to the scene this one names as its `next`
// On the ground with the throttle shut its wheels are braked. A wreck lies for its definition's `lies` seconds, and the seat is back on the start.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { fly, launch, park, stunt, wound, type Blow } from '#plugins/flight2d/flight2d.sim.ts'
import { sheets } from '#plugins/flight2d/flight2d.sheets.ts'

const kept = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const within = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

function stand(me: Row, w: W) {
  const { pos, yaw, air } = w.find('start', s => s.data.slot === me.data.seat).data
  if (air) launch(me, w, [pos[0], pos[1], air], yaw)
  else park(me, w, pos, yaw)
  Object.assign(me.data, { lever: 0, lies: 0 })
}

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data, { lies, lever } = def(w, me.kind)
    if (d.health == null) stand(me, w)
    d.throttle = d.crashed ? 0 : within(d.throttle + d.lever * lever * dt, 0, 1)
    d.brake = d.throttle === 0 ? 1 : 0
    fly(me, w, dt)
    if (d.crashed && (d.lies += dt) > lies) stand(me, w)
  },
  acts: {
    roll(me, _w, _seat, v: unknown) { if (kept(v)) me.data.stick = [within(v, -1, 1), me.data.stick[1]] },
    pitch(me, _w, _seat, v: unknown) { if (kept(v)) me.data.stick = [me.data.stick[0], within(v, -1, 1)] },
    lever(me, _w, _seat, v: unknown) { if (kept(v)) me.data.lever = within(v, -1, 1) },
    trigger(me, _w, _seat, v: unknown) { if (kept(v)) me.data.trigger = v > 0 ? 1 : 0 },
    stunt(me, w, _seat, name: unknown) { if (typeof name === 'string' && me.data.health != null) stunt(me, w, name) },
    take(me, w, _seat, name: unknown) {
      if (typeof name !== 'string' || !def(w, me.kind).planes[name] || !Object.hasOwn(sheets(w.world).planes, name)) return
      me.data.plane = name
      stand(me, w)
    },
    lamps(me) { me.data.lit = !me.data.lit },
    hour(_me, w, seat, hours: unknown) {
      if (!kept(hours)) return
      const sky = w.find('sky2d'), now = (sky.data.t / w.world.sky2d.day) * 24
      w.call(sky, 'time', seat, now + within(hours, 0, 24))
    },
    clouds(_me, w, seat, cover: unknown) { if (kept(cover)) w.call(w.find('clouds2d'), 'cover', seat, cover) },
    reset(me, w) { stand(me, w) },
    go(_me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, w.world.next) },
    hit(me, w, _seat, blow: Blow) { wound(me, w, blow) },
  },
}
