// A driver for drive3d's car: it laps a closed track on a racing line worked out once (`driver.line.ts`), and keeps clear of the
// other cars. It has only what a player has, the throttle, the brake and the steering.
//
// A kind calls these with its own row, whose definition holds `drivers`, a sheet for each kind of driver, and whose row names
// its `driver`, its `car` and its `track`:
//   race(me, w)   in `before`: who it gives way to, who it passes and on which side.
//   hands(me, w)  in `tick`, before `drive`: the throttle, the brake and the steering.
//   touches(me, w) in `after`: the ids of the cars its body is in.
//   lineUp(me, w, row, gap) once `drive` has stood the car on the track: moves it back to its `slot` on the grid, two abreast.
//   rescue(me, w, dt, after) in `after`: puts a car stopped or off the road for `after` seconds back on its line.
//
// It writes on the row: `place`, the place of the line it is at, one for each cut of the road; `lap`; `shift`, metres it is
// holding off its line, right positive; `aim`, the shift it is moving to; `drift`, m/s it is moving there; `pass`, the id of
// the car it is passing, 0 for none, and `way`, the side it is passing on, 1 right; `yields`, the id of the car holding it up,
// 0 for none, and `most`, the m/s² that car leaves it; `still`, the seconds it has been stopped or off the road.
//
// A driver's sheet:
//   grip    the share of the tyres' grip it plans to use.
//   line    `strip`, the strip it keeps to; `reach`, metres of road each place of the line is averaged over; `wide`, metres
//           over which it moves outside for a bend that folds; `edge`, metres it leaves at the strip's edge; `chord`, metres
//           each way a bend is measured over.
//   hands   `soon`, seconds ahead it reads the line's bend; `side`, how hard it steers back to its lane, 1/s, and `cut`, the
//           most it cuts across the road to do it, radians; `hold`, m/s² for each m/s it is off its speed.
//   race    `gap`, metres it follows behind a bumper; `beside`, metres between two cars side by side, and twice that round one
//           that isn't moving; `near`, seconds behind a car at which it goes to pass; `next`, seconds ahead it looks for the
//           bend whose inside it wants; `commit`, the share of the grip a bend takes from which it is too late to start a pass;
//           `earned`, the share of a car's length alongside that earns room; `brake`, the share of its grip it brakes behind a
//           car with; `edge`, metres a lane leaves at the strip's edge; `funnel`, metres a lane narrows each metre toward a
//           bend too tight for two; `swerve` `[m/s, m/s², share]`, how fast it changes lane, how soon, and the most of its own
//           speed that may be.
//
// RACING. The rules, in order:
//   RIGHT OF WAY  the car ahead has it. A car gives way to the cars ahead of it and to no other, so the first drives its line.
//   FOLLOWING     a car held up stays `gap` off the bumper ahead, braking no sooner than it must.
//   PASSING       a car held up by one slower than its own line's speed goes for the inside of the next bend, or the outside
//                 when the inside has no room or a car in it. It keeps to that side until it is by. It starts no pass in a bend,
//                 but round a car at under half its speed.
//   EARNED ROOM   a car alongside by `earned` when the bend comes keeps its lane, and the one ahead leaves it a car's width.
//                 With less it gives the pass up and drops in behind.
//   SINGLE FILE   where the road is too narrow for two, nobody passes and nobody has earned room.
//
// STEERING is the bend of the line `soon` ahead, turned toward the way the line goes there and back to the line. The front
// wheels are never turned further from the way they are moving than the slip they grip best at, so in a slide it steers into
// it. THE PEDALS give the plan's gain, and `hold` for the speed it is off, kept to the grip that turning leaves. Its speed goes
// by the tyres as they are now, their heat and their wear, and the brake by its fade.
import type { Row, W } from '#engine/engine.ts'
import type { Wire } from '#engine/browser.ts'
import * as math from '#plugins/math/math.sim.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { along, sheets } from '#plugins/drive3d/drive3d.sheets.ts'
import { rotate, type Q, type Wheel } from '#plugins/drive3d/drive3d.sim.ts'
import { add, dot, road, sub, type V } from '#plugins/drive3d/drive3d.track.ts'
import { course, pull, wrap, type Course, type Driver } from './driver.line.ts'

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))
const DEGREES = 180 / Math.PI

const worldOf = (from: W | Wire) => ('find' in from ? from.world : from.scene.world!)

export const driverOf = (me: Row, from: W | Wire): Driver => {
  const it = def(from, me.kind).drivers[me.data.driver]
  if (!it) throw new Error(`${me.kind} has no driver ${me.data.driver}`)
  return it
}
export const courseOf = (me: Row, from: W | Wire): Course => course(worldOf(from), me.data.track, me.data.car, driverOf(me, from))

/** The metres from one place of a line to a place `metres` on: its index and the metres past it. */
function on(c: Course, i: number, metres: number): number {
  while (metres >= c.far[i]) { metres -= c.far[i]; i = (i + 1) % c.far.length }
  return i
}

/** Stands a car still at a place of the road, `side` metres right of its middle, facing along it. */
function stand(me: Row, w: W, i: number, side: number) {
  const { ahead: f, up: u, right: r, at } = road(w.world, me.data.track).cuts[i], d = me.data, all = sheets(w.world)
  const s = 1 + f[0] + u[1] + r[2]
  // The turn whose forward, up and right are the road's there, taken from whichever of its parts isn't near nothing.
  const q: Q = s > 0.01 ? [u[2] - r[1], r[0] - f[2], f[1] - u[0], s] : [u[0] + f[1], 1 + u[1] - f[0] - r[2], r[1] + u[2], r[0] - f[2]], l = math.hypot(...q)
  d.pos = add(add(at, u, all.cars[d.car].weight.height), r, side)
  d.rot = q.map(v => v / l)
  d.vel = [0, 0, 0]
  d.spin = [0, 0, 0]
  d.place = i
  d.shift = d.aim = side - courseOf(me, w).side[i]
  d.drift = d.pass = d.yields = d.most = d.still = 0
}

export function lineUp(me: Row, w: W, row: number, gap: number) {
  const c = courseOf(me, w), { slot } = me.data
  let i = 0, back = (Math.floor(slot / 2) + 1) * row
  while (back > 0) { i = wrap(i - 1, c.at.length); back -= c.far[i] }
  stand(me, w, i, ((slot % 2 ? 1 : -1) * gap) / 2)
  me.data.lap = -1
}

/** Puts a car that has been stopped, or had no wheel on the road, for `after` seconds back on its line, with nobody in the way. */
export function rescue(me: Row, w: W, dt: number, after: number) {
  const d = me.data, { creep } = sheets(w.world), c = courseOf(me, w)
  const lost = math.hypot(...d.vel) < creep || d.wheels.every((x: Wheel) => x.surface === null)
  d.still = lost ? d.still + dt : 0
  if (d.still < after) return
  const long = sheets(w.world).cars[d.car].body.size[0]
  if (w.all(me.kind).concat(w.all('player')).some(o => o.id !== me.id && o.data.track === d.track && o.data.wheels.length && math.hypot(...sub(o.data.pos, c.at[d.place])) < 2 * long)) return
  stand(me, w, d.place, c.side[d.place])
}

/** The place of the road nearest a car that keeps none, a player's. */
function nearest(at: V[], p: V): number {
  let best = 0, least = Infinity
  at.forEach((a, i) => {
    const off = (a[0] - p[0]) ** 2 + (a[1] - p[1]) ** 2 + (a[2] - p[2]) ** 2
    if (off < least) { least = off; best = i }
  })
  return best
}

export function race(me: Row, w: W) {
  const d = me.data
  if (!d.wheels.length) return
  const { cars, gravity, creep } = sheets(w.world), { race: r, hands: h } = driverOf(me, w), c = courseOf(me, w), n = c.at.length, i: number = d.place
  const v = dot(d.vel, c.ahead[i]), body = cars[d.car].body.size, grip = c.hold[i] * gravity
  // Where a car is, along this one's line and off it.
  const on = (o: Row, k: number) => ({ s: c.along[k] + dot(sub(o.data.pos, c.at[k]), c.ahead[k]), shift: dot(sub(o.data.pos, c.at[k]), c.right[k]) })
  const mine = on(me, i)
  const others = [...w.all(me.kind), ...w.all('player')].filter(o => o.id !== me.id && o.data.wheels?.length && o.data.track === d.track).map(o => {
    const k = o.kind === me.kind ? o.data.place : nearest(c.at, o.data.pos), { s, shift } = on(o, k), [long, , wide] = cars[o.data.car].body.size
    const bodies = (wide + body[2]) / 2
    // Where it is going counts as much as where it is, on whichever side that leaves less room.
    const to = o.kind === me.kind ? o.data.aim : shift, left = Math.min(shift, to), right = Math.max(shift, to)
    const speed = dot(o.data.vel, c.ahead[k])
    return { id: o.id, left, right, ahead: wrap(s - mine.s + c.length / 2, c.length) - c.length / 2, shift, v: speed, long: (long + body[0]) / 2, bodies, lane: bodies + r.beside * (speed < creep ? 2 : 1) }
  })
  type Car = (typeof others)[number]
  // How far off a bumper it stays: `gap`, and behind a car that isn't moving as far as it takes to steer round.
  const back = (o: Car) => r.gap + (crawls(o) ? o.lane / r.swerve[2] : 0)
  const crawls = (o: Car) => o.v < Math.max(creep, v / 2), stopping = (o: Car) => Math.max(0, v * v - Math.max(0, o.v) ** 2) / 2 / r.brake / grip
  const reaches = (o: Car) => o.ahead - o.long < back(o) + body[0] + v * r.near + stopping(o)
  // Whether the road is too narrow for two somewhere in the next `metres`.
  const narrows = (metres: number) => {
    for (let k = i, gone = 0; gone < metres; k = (k + 1) % n) {
      if (c.lanes[k][1] - c.lanes[k][0] < body[2] + 3 * r.beside) return true
      gone += c.far[k]
    }
    return false
  }
  const single = narrows(v * r.near + (v * v) / 2 / r.brake / grip)
  const earned = (o: Car) => !single && Math.abs(o.ahead) < o.long - r.earned * body[0]
  const leads = (o: Car) => o.ahead > 0 || (o.ahead === 0 && o.id < me.id)
  const first = others.filter(leads).sort((a, b) => a.ahead - b.ahead)

  // A pass is over when the car is behind, and given up at the bend when it hasn't earned its room.
  const bending = (Math.abs(c.bend[i]) * c.speed[i] * c.speed[i]) / grip
  let passing = first.find(o => o.id === d.pass && reaches(o))
  if (passing && (single || bending > r.commit) && !crawls(passing) && !earned(passing)) passing = undefined
  if (!passing) {
    const o = first.find(x => Math.abs(x.shift) < x.lane)
    if (o && o.v < c.speed[i] && reaches(o) && ((bending < r.commit && !narrows(v * r.next)) || crawls(o))) {
      let turn = 0
      for (let k = i, gone = 0; gone < v * r.next; k = (k + 1) % n) { turn += c.bend[k] * c.far[k]; gone += c.far[k] }
      const inside = turn < 0 ? -1 : 1
      const open = (way: number) => {
        const lane = way > 0 ? o.right + o.lane : o.left - o.lane
        for (let k = i, gone = 0; gone < o.ahead + o.long; k = (k + 1) % n) {
          if (c.side[k] + lane < c.lanes[k][0] || c.side[k] + lane > c.lanes[k][1]) return false
          gone += c.far[k]
        }
        // Taken by any car already there, from the one it passes back to its own bumper.
        return !others.some(q => q !== o && q.ahead < o.ahead + o.long && q.ahead > -q.long - r.gap && lane > q.left - q.lane && lane < q.right + q.lane)
      }
      // Alongside already, it can only stay on the side it is on.
      const way = (o.ahead < o.long ? [Math.sign(mine.shift - o.shift) || inside] : [inside, -inside]).find(open)
      if (way) { passing = o; d.way = way }
    }
  }
  d.pass = passing?.id ?? 0

  // Its lane: the line, or beside the car it is passing, and never across a car alongside.
  let aim = !passing ? 0 : d.way > 0 ? passing.right + passing.lane : passing.left - passing.lane
  for (const o of others.filter(x => Math.abs(x.ahead) < x.long + r.gap)) {
    const way = Math.sign(o.shift - mine.shift) || 1
    if (!leads(o) && earned(o)) {
      const edge = c.lanes[i][way > 0 ? 1 : 0] - c.side[i] - way * o.lane
      aim = way > 0 ? Math.min(aim, edge) : Math.max(aim, edge)
    }
    aim = way > 0 ? Math.min(aim, o.left - o.lane) : Math.max(aim, o.right + o.lane)
  }
  d.aim = clamp(aim, c.lanes[i][0] - c.side[i], c.lanes[i][1] - c.side[i])

  // What the cars ahead that are in its way leave it.
  d.yields = 0
  d.most = 0
  for (const o of first) {
    const across = Math.max(Math.min(mine.shift, d.aim) - o.right, o.left - Math.max(mine.shift, d.aim), 0)
    const beside = o.ahead < o.long && o.id !== d.pass && !earned(o)
    if ((across >= o.bodies + r.beside / 2 && !beside) || (crawls(o) && o.ahead < o.long)) continue
    const off = Math.max(0, o.lane - Math.abs(mine.shift - o.shift)), space = o.ahead - o.long
    // Stopped too close behind a stopped car to steer round it, it goes on through.
    if (crawls(o) && v < creep && space < off / r.swerve[2]) continue
    if (o.id === d.pass || (crawls(o) && (d.aim > o.right + o.bodies || d.aim < o.left - o.bodies))) {
      // Pulling out to pass, it arrives no sooner than it is beside.
      const arrives = off / r.swerve[0] + r.swerve[0] / r.swerve[1], near = space - (crawls(o) ? 0 : r.gap)
      const most = h.hold * (o.v + near / arrives - v) + (h.hold * h.hold * Math.min(0, near)) / 4
      if (off > 0 && most < grip && (!d.yields || most < d.most)) { d.yields = o.id; d.most = most }
      continue
    }
    const room = space - back(o), faster = v - Math.max(0, o.v)
    let most = (h.hold * h.hold * room) / 4 - h.hold * faster
    const need = faster > 0 && room > 0 ? (v * v - Math.max(0, o.v) ** 2) / 2 / room : 0
    if (need > r.brake * grip) most = Math.min(most, -need)
    // One it could speed up behind at all the grip it has isn't holding it up.
    if (most < grip && (!d.yields || most < d.most)) { d.yields = o.id; d.most = most }
  }
}

export function hands(me: Row, w: W, dt: number) {
  const d = me.data
  if (!d.wheels.length) return
  const all = sheets(w.world), car = all.cars[d.car], c = courseOf(me, w), { hands: h, race: r } = driverOf(me, w), n = c.at.length
  const wheels = d.wheels as Wheel[], { gravity, surfaces } = all
  for (let k = 0; k < n; k++) {
    const next = (d.place + 1) % n
    if (dot(sub(d.pos, c.at[next]), c.ahead[next]) < 0) break
    d.place = next
    if (next === 0) d.lap += 1
  }
  const i: number = d.place, ahead = rotate(d.rot, [1, 0, 0]), right = rotate(d.rot, [0, 0, 1]), up = rotate(d.rot, [0, 1, 0])
  const v = Math.max(0, dot(d.vel, ahead)), base = car.wheels.front.at - car.wheels.rear.at
  // It changes lane no faster than it can stop at the one it is going to.
  const [widest, quick, slope] = r.swerve, fast = Math.min(widest, v * slope), to = d.aim - d.shift, glide = Math.sign(to) * Math.min(fast, Math.sqrt(2 * quick * Math.abs(to)))
  d.drift += clamp(glide - d.drift, -quick * dt, quick * dt)
  d.shift = clamp(d.shift + d.drift * dt, c.lanes[i][0] - c.side[i], c.lanes[i][1] - c.side[i])
  const side = (k: number) => clamp(c.side[k] + d.shift, c.lanes[k][0], c.lanes[k][1]) - c.side[k]

  // The steering.
  const k = on(c, i, v * h.soon), off = dot(sub(d.pos, c.at[i]), c.right[i]) - side(i)
  const bend = c.bend[k] / (1 - clamp(c.bend[k] * side(k), -1, 0.5)), nose = math.atan2(dot(c.ahead[k], right), dot(c.ahead[k], ahead))
  let turn = -(math.atan(base * bend) + nose - clamp(math.atan2(h.side * off, all.creep + v), -h.cut, h.cut)) * DEGREES
  const under = wheels[0].surface ?? wheels[1].surface
  if (under && v > all.creep) {
    const front = car.wheels.front.at - (car.wheels.rear.at + base * car.weight.front)
    const way = math.atan2(dot(d.spin, up) * front - dot(d.vel, right), v) * DEGREES, most = math.atan(surfaces[under].peak / 100) * DEGREES
    turn = clamp(turn, way - most, way + most)
  }
  d.steer = clamp(turn / along(car.steering.angle, v), -1, 1)

  // The speed, by the grip there is now against the grip the plan counted on.
  const now = Math.min(...wheels.map(x => along(car.tyre.heat, x.heat) * along(car.tyre.wear, x.wear))) / along(car.tyre.heat, car.tyre.start)
    * (under ? surfaces[under].grip / surfaces[c.surface[i]].grip : 1)
  const next = (i + 1) % n, tighter = Math.max(1, Math.abs(bend) / Math.max(1e-6, Math.abs(c.bend[k])))
  // Turned away from the way the road goes, it wants only the speed it has left along it.
  const share = Math.sqrt(Math.min(1, now) / tighter) * Math.max(0, dot(ahead, c.ahead[i]))
  let wanted = c.gain[i] * share * share + (c.speed[next] * share - v) * h.hold
  if (d.yields) wanted = Math.min(wanted, d.most)
  // Off its line a bend is tighter or wider than the line's: it brakes for the one its lane has.
  for (let q = next, gone = c.far[i]; Math.abs(d.shift) > r.edge && gone < (v * v) / 2 / c.hold[i] / gravity; gone += c.far[q], q = (q + 1) % n) {
    const slows = c.speed[q] * Math.sqrt(now < 1 ? now : 1) * Math.sqrt(Math.min(1, Math.max(0.1, 1 - c.bend[q] * side(q)))), need = (v * v - slows * slows) / 2 / gone
    if (need > c.hold[i] * gravity) wanted = Math.min(wanted, -need)
  }
  const used = Math.max(...[[0, 1], [2, 3]].map(([a, b]) => {
    const most = wheels[a].max + wheels[b].max
    return most > 0 ? Math.min(1, Math.abs(wheels[a].grip[1] + wheels[b].grip[1]) / most) : 0
  }))
  const most = under ? surfaces[under].grip * gravity * Math.sqrt(1 - used * used) : Infinity, a = clamp(wanted, -most, most)
  const stops = (2 * (car.wheels.front.brake / car.wheels.front.radius + car.wheels.rear.brake / car.wheels.rear.radius) * along(car.brakes.fade, Math.max(...wheels.map(x => x.brake)))) / car.mass
  d.throttle = a > 0 ? clamp(a / Math.max(all.creep, pull(car, v)), 0, 1) : 0
  d.brake = a < 0 && v > car.gearbox.reverseUnder ? clamp(-a / stops, 0, 1) : 0
}

/** The ids of the cars whose bodies this one's is in, seen from above. */
export function touches(me: Row, w: W): number[] {
  const { cars } = sheets(w.world)
  const box = (r: Row) => {
    const f = rotate(r.data.rot, [1, 0, 0]), s = rotate(r.data.rot, [0, 0, 1]), [long, , wide] = cars[r.data.car].body.size
    return { p: r.data.pos as V, axes: [f, s], half: [long / 2, wide / 2] }
  }
  const a = box(me)
  return [...w.all(me.kind), ...(me.kind === 'player' ? [] : w.all('player'))].filter(o => {
    if (o.id === me.id || !o.data.wheels?.length || o.data.track !== me.data.track) return false
    const b = box(o), to = sub(b.p, a.p)
    if (math.hypot(...to) > a.half[0] + b.half[0] + 1) return false
    return [...a.axes, ...b.axes].every(x => {
      const reach = (c: typeof a) => c.half[0] * Math.abs(dot(c.axes[0], x)) + c.half[1] * Math.abs(dot(c.axes[1], x))
      return Math.abs(dot(to, x)) < reach(a) + reach(b)
    })
  }).map(o => o.id)
}
