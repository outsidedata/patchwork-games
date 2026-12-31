// A driver for drive3d's car: it laps a closed track on a racing line worked out once (`driver.line.ts`), and keeps clear of the
// other cars. It has only what a player has, the throttle, the brake and the steering.
//
// A kind calls these with its own row, whose definition holds `drivers`, a sheet for each kind of driver, and whose row names
// its `driver`, its `car` and its `track`:
//   race(me, w)   in `before`: who it gives way to, who it passes and on which side.
//   hands(me, w)  in `tick`, before `drive`: the throttle, the brake and the steering.
//   touches(me, w) in `after`: the ids of the cars its body is in.
//   spot(w, track, slot, row, gap) is the place and the metres right of the middle for a slot of the grid.
//   lineUp(me, w, row, gap) once `drive` has stood the car on the track: moves it back to its `slot` on the grid, two abreast.
//   rescue(me, w, dt, after) in `after`: puts a car stopped for `after` seconds back on its line.
//
// It writes on the row: `place`, the place of the line it is at, one for each cut of the road; `lap`; `shift`, metres it is
// holding off its line, right positive; `aim`, the shift it is moving to; `drift`, m/s it is moving there; `pass`, the id of
// the car it is passing, 0 for none, and `way`, the side it is passing on, 1 right; `yields`, the id of the car holding it up,
// 0 for none, and `most`, the m/s² that car leaves it; `still`, the seconds it has been stopped.
//
// A driver's sheet:
//   grip    the share of the car's cornering and braking it plans to use.
//   line    `strip`, the strip it keeps to; `reach`, metres of road each place of the line is averaged over; `wide`, metres
//           over which it moves outside for a bend that folds; `edge`, metres it leaves at the strip's edge; `chord`, metres
//           each way a bend is measured over.
//   hands   `soon`, seconds ahead it reads the line's bend; `turn`, how hard it turns its nose to the line's way, 1/s; `side`, how hard it steers back to its lane, 1/s, and `cut`, the
//           most it cuts across the road to do it, radians; `hold`, m/s² for each m/s it is off its speed.
//   race    `gap`, metres it follows behind a bumper; `beside`, metres between two cars side by side, and twice that round one
//           that isn't moving; `near`, seconds behind a car at which it goes to pass; `next`, seconds ahead it looks for the
//           bend whose inside it wants; `commit`, the share of the grip a bend takes from which it is too late to start a pass;
//           `earned`, the share of a car's length alongside that earns room; `brake`, the share of its cornering it brakes behind a
//           car with; `creep`, m/s under which a car isn't moving; `edge`, metres a lane leaves at the strip's edge; `funnel`, metres a lane narrows each metre toward a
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
// STEERING is the bend of the line `soon` ahead, turned toward the way the line goes and back to the line. THE PEDALS give the
// plan's gain, and `hold` for the speed it is off.
import type { Row, W } from '#engine/engine.ts'
import type { Wire } from '#engine/browser.ts'
import * as math from '#plugins/math/math.sim.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { sheets } from '#plugins/drive3d/drive3d.sheets.ts'
import { pull, put, rotate, turning } from '#plugins/drive3d/drive3d.sim.ts'
import { dot, road, sub, type V } from '#plugins/drive3d/drive3d.track.ts'
import { course, wrap, type Course, type Driver } from './driver.line.ts'

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v))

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

/** Stands a car the game drives still at a place of the road, its mind on nothing but its line. */
function stand(me: Row, w: W, i: number, side: number) {
  const d = me.data
  put(me, w, i, side)
  d.place = i
  d.shift = d.aim = side - courseOf(me, w).side[i]
  d.drift = d.pass = d.yields = d.most = d.still = 0
}

/** A slot of the grid behind a track's start, two abreast: its place of the road and the metres right of the middle. */
export function spot(w: W, track: string, slot: number, row: number, gap: number): [number, number] {
  const { cuts } = road(w.world, track), n = cuts.length
  let i = 0, back = (Math.floor(slot / 2) + 1) * row
  while (back > 0) { const from = i; i = wrap(i - 1, n); back -= math.hypot(...sub(cuts[from].at, cuts[i].at)) }
  return [i, ((slot % 2 ? 1 : -1) * gap) / 2]
}

export function lineUp(me: Row, w: W, row: number, gap: number) {
  stand(me, w, ...spot(w, me.data.track, me.data.slot, row, gap))
  me.data.lap = -1
}

/** Puts a car that has been stopped for `after` seconds back on its line, with nobody in the way. */
export function rescue(me: Row, w: W, dt: number, after: number) {
  const d = me.data, c = courseOf(me, w)
  d.still = Math.abs(d.speed) < driverOf(me, w).race.creep ? d.still + dt : 0
  if (d.still < after) return
  const long = sheets(w.world).cars[d.car].size[0]
  if (w.all(me.kind).concat(w.all('player')).some(o => o.id !== me.id && o.data.track === d.track && o.data.cut >= 0 && math.hypot(...sub(o.data.pos, c.at[d.place])) < 2 * long)) return
  stand(me, w, d.place, c.side[d.place])
}

export function race(me: Row, w: W) {
  const d = me.data
  if (d.cut < 0) return
  const { cars } = sheets(w.world), { race: r, hands: h } = driverOf(me, w), c = courseOf(me, w), n = c.at.length, i: number = d.place
  const v = dot(d.vel, c.ahead[i]), body = cars[d.car].size, grip = c.hold[i], { creep } = r
  // Where a car is, along this one's line and off it.
  const on = (o: Row, k: number) => ({ s: c.along[k] + dot(sub(o.data.pos, c.at[k]), c.ahead[k]), shift: dot(sub(o.data.pos, c.at[k]), c.right[k]) })
  const mine = on(me, i)
  const others = [...w.all(me.kind), ...w.all('player')].filter(o => o.id !== me.id && o.data.cut >= 0 && o.data.track === d.track).map(o => {
    const k = o.kind === me.kind ? o.data.place : o.data.cut, { s, shift } = on(o, k), [long, , wide] = cars[o.data.car].size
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
  if (d.cut < 0) return
  const { cars, surfaces } = sheets(w.world), car = cars[d.car], c = courseOf(me, w), { hands: h, race: r } = driverOf(me, w), n = c.at.length
  for (let k = 0; k < n; k++) {
    const next = (d.place + 1) % n
    if (dot(sub(d.pos, c.at[next]), c.ahead[next]) < 0) break
    d.place = next
    if (next === 0) d.lap += 1
  }
  const i: number = d.place, v = Math.max(0, d.speed), ground = surfaces[d.surface]
  // It changes lane no faster than it can stop at the one it is going to.
  const [widest, quick, slope] = r.swerve, fast = Math.min(widest, v * slope), to = d.aim - d.shift, glide = Math.sign(to) * Math.min(fast, Math.sqrt(2 * quick * Math.abs(to)))
  d.drift += clamp(glide - d.drift, -quick * dt, quick * dt)
  d.shift = clamp(d.shift + d.drift * dt, c.lanes[i][0] - c.side[i], c.lanes[i][1] - c.side[i])
  const side = (k: number) => clamp(c.side[k] + d.shift, c.lanes[k][0], c.lanes[k][1]) - c.side[k]

  // The steering, right positive until the last line.
  const k = on(c, i, v * h.soon), off = dot(sub(d.pos, c.at[i]), c.right[i]) - side(i)
  const bend = c.bend[k] / (1 - clamp(c.bend[k] * side(k), -1, 0.5)), ways = d.yaw - math.atan2(-c.ahead[i][2], c.ahead[i][0]), nose = math.atan2(math.sin(ways), math.cos(ways))
  // In a bend the way it goes is that much behind its nose, so its nose is held that much further in.
  const wide = (v * bend) / car.grip / ground.grip
  const turn = v * bend + h.turn * (nose + wide - clamp(math.atan2(h.side * off, r.creep + v), -h.cut, h.cut)), most = turning(car, v, ground.grip)
  d.steer = most > 0 ? clamp(-turn / most, -1, 1) : 0

  // The speed.
  const next = (i + 1) % n
  let wanted = c.gain[i] + (c.speed[next] - v) * h.hold
  if (d.yields) wanted = Math.min(wanted, d.most)
  // Off its line a bend is tighter or wider than the line's: it brakes for the one its lane has.
  const stops = car.brake * ground.grip
  for (let q = next, gone = c.far[i]; Math.abs(d.shift) > r.edge && gone < (v * v) / 2 / stops; gone += c.far[q], q = (q + 1) % n) {
    const slows = c.speed[q] * Math.sqrt(Math.min(1, Math.max(0.1, 1 - c.bend[q] * side(q)))), need = (v * v - slows * slows) / 2 / gone
    if (need > stops * 0.9) wanted = Math.min(wanted, -need)
  }
  d.throttle = wanted > 0 ? clamp(wanted / Math.max(1, pull(car, v, ground.grip, ground.top)), 0, 1) : 0
  d.brake = wanted < 0 && v > r.creep ? clamp(-wanted / stops, 0, 1) : 0
}

/** The ids of the cars whose bodies this one's is in, seen from above. */
export function touches(me: Row, w: W): number[] {
  const { cars } = sheets(w.world)
  const box = (r: Row) => {
    const f = rotate(r.data.rot, [1, 0, 0]), s = rotate(r.data.rot, [0, 0, 1]), [long, , wide] = cars[r.data.car].size
    return { p: r.data.pos as V, axes: [f, s], half: [long / 2, wide / 2] }
  }
  const a = box(me)
  return [...w.all(me.kind), ...(me.kind === 'player' ? [] : w.all('player'))].filter(o => {
    if (o.id === me.id || !(o.data.cut >= 0) || o.data.track !== me.data.track) return false
    const b = box(o), to = sub(b.p, a.p)
    if (math.hypot(...to) > a.half[0] + b.half[0] + 1) return false
    return [...a.axes, ...b.axes].every(x => {
      const reach = (c: typeof a) => c.half[0] * Math.abs(dot(c.axes[0], x)) + c.half[1] * Math.abs(dot(c.axes[1], x))
      return Math.abs(dot(to, x)) < reach(a) + reach(b)
    })
  }).map(o => o.id)
}
