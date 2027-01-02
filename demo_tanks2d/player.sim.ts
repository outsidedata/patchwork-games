// The tank a seat fights: tanks2d's, on this row (`tank` names its sheet, and `drive` does the rest). It starts on its scene's `start`.
//
// Its acts are the page's keys and its mouse (`player.client.ts`). Each value comes from outside the program, so one that isn't a finite number does nothing, and one past its range is kept to it:
//   throttle, steer   -1 to 1, forward and the tank's own left positive
//   brake    0 or 1
//   aim      the place on the ground its gun is laid on, x and y
//   fire, coax   0 or 1, its main gun's trigger and its machine gun's
//   load     its main gun takes the other round, and has to be loaded with it
//   take     another tank, by its name, from the start
//   lamps    its lamps on or off
//   hour     the sky goes on by so many hours
//   reset    the place from the start again
//   go       the seat goes to the scene this one names as its `next`
// A wreck lies for its definition's `lies` seconds, and then the place starts again.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { drive, place, tankOf, wound, type Blow } from '#plugins/tanks2d/tanks2d.sim.ts'

const kept = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const within = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

function stand(me: Row, w: W) {
  const { pos, yaw } = w.find('start', s => s.data.slot === me.data.seat).data
  place(me, w, pos, yaw)
  Object.assign(me.data, { triggers: me.data.triggers.map(() => 0), lies: 0 })
}
// The place from the start: whichever of the two it is played by puts its own tanks back.
function again(me: Row, w: W) {
  stand(me, w)
  for (const r of [...w.all('battle'), ...w.all('raid')]) w.call(r, 'again', -1)
}

export const player: Kind = {
  tick(me, dt, w) {
    const d = me.data
    if (d.health == null) stand(me, w)
    drive(me, w, dt)
    if (d.wrecked && (d.lies += dt) > def(w, me.kind).lies) again(me, w)
  },
  acts: {
    throttle(me, _w, _seat, v: unknown) { if (kept(v)) me.data.throttle = within(v, -1, 1) },
    steer(me, _w, _seat, v: unknown) { if (kept(v)) me.data.steer = within(v, -1, 1) },
    brake(me, _w, _seat, v: unknown) { if (kept(v)) me.data.brake = v > 0 ? 1 : 0 },
    aim(me, _w, _seat, x: unknown, y: unknown) { if (kept(x) && kept(y)) me.data.aim = [x, y] },
    fire(me, _w, _seat, v: unknown) { if (kept(v) && me.data.triggers) me.data.triggers = [v > 0 ? 1 : 0, me.data.triggers[1]] },
    coax(me, _w, _seat, v: unknown) { if (kept(v) && me.data.triggers) me.data.triggers = [me.data.triggers[0], v > 0 ? 1 : 0] },
    load(me, w) {
      const d = me.data
      if (d.health == null || d.wrecked) return
      const [gun] = tankOf(w, d).guns
      d.loads = [(d.loads[0] + 1) % gun.rounds.length, d.loads[1]]
      d.cools = [gun.every, d.cools[1]]
    },
    take(me, w, _seat, name: unknown) {
      if (typeof name !== 'string' || !def(w, me.kind).tanks.includes(name)) return
      me.data.tank = name
      stand(me, w)
    },
    lamps(me) { me.data.lit = !me.data.lit },
    hour(_me, w, seat, hours: unknown) {
      if (!kept(hours)) return
      const sky = w.find('sky2d'), now = (sky.data.t / w.world.sky2d.day) * 24
      w.call(sky, 'time', seat, now + within(hours, 0, 24))
    },
    reset(me, w) { again(me, w) },
    go(_me, w, seat) { w.call(w.find('scenemanager'), 'go', seat, w.world.next) },
    hit(me, w, _seat, blow: Blow) { wound(me, w, blow) },
  },
}
