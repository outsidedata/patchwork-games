// The racing line of one car round one track, and the speed at each place of it, worked out once from their sheets
// (`world.drive3d`) and the driver's. `course(world, track, car, driver)` hands it back, made once for each driver on each.
//
// THE LINE has one place for each cut of the road. Each is a weighted average of the road's middle round it, `reach` metres
// wide, so the line cuts across a bend, and swings out before it and after it. It keeps to the strip named `strip`, with half the
// car and `edge` metres to spare. A bend tighter than half the road is one the road folds over in: there the line is on the
// outside, moved there over `wide` metres each side.
//
// THE SPEED at a place is the most the tyres hold round the bend there, times `grip`: the surface, the bank, the hill, the
// downforce, and the load the bend moves onto the outside wheels, on whichever axle has less to spare. From the slowest place
// one lap backward lowers each speed to one the car can brake from, and one lap forward to one it can reach, by what grip the
// bend leaves and what the engine gives. `gain` is the m/s² along the line at each place.
import * as math from '#plugins/math/math.sim.ts'
import { along, sheets, type Car } from '#plugins/drive3d/drive3d.sheets.ts'
import { add, cross, dot, road, sub, under, unit, type Track, type V } from '#plugins/drive3d/drive3d.track.ts'

export type Line = { strip: string; reach: number; wide: number; edge: number; chord: number }
export type Driver = {
  grip: number
  line: Line
  hands: { soon: number; side: number; cut: number; hold: number }
  race: { gap: number; beside: number; near: number; next: number; commit: number; earned: number; brake: number; edge: number; funnel: number; swerve: [number, number, number] }
}
export type Course = {
  at: V[]
  up: V[]
  right: V[]
  ahead: V[]
  side: number[] // metres right of the road's middle
  lanes: [number, number][] // the least and the most metres right of the middle a car may race at
  surface: string[] // the surface under each place
  bend: number[] // 1/m, right positive
  hold: number[] // the grip the plan counts on, m/s² for each m/s² the road presses back
  speed: number[]
  gain: number[]
  far: number[] // metres to the next place
  along: number[] // metres from the first place
  length: number
}

export const wrap = (i: number, n: number) => ((i % n) + n) % n
const RPM = 60 / (2 * Math.PI)

/** The m/s² the engine gives at full throttle at `v` m/s, in the gear the car is in there. */
export function pull(car: Car, v: number): number {
  const { gears, final, up, loss } = car.gearbox, r = car.wheels.rear.radius, turns = (v / r) * final * RPM
  const gear = gears.find(g => turns * g < up) ?? gears[gears.length - 1], rpm = Math.max(car.clutch.launch, turns * gear)
  return ((along(car.engine.curve, rpm) - along(car.engine.friction, rpm)) * gear * final * (1 - loss)) / r / car.mass
}

// The places `metres` before and after each of a closed row of places, going along them.
function around(at: V[], metres: number): [number, number][] {
  const n = at.length, far = at.map((p, i) => math.hypot(...sub(at[(i + 1) % n], p)))
  return at.map((_, i) => {
    let a = i, b = i
    for (let gone = 0; gone < metres; ) { a = wrap(a - 1, n); gone += far[a] }
    for (let gone = 0; gone < metres; b = (b + 1) % n) gone += far[b]
    return [a, b]
  })
}

// How much closed places bend at each, 1/m, right positive: the turn from the place `metres` before to the one after
// (`turned`), and the mean of that over half as far (`bends`).
function bends(at: V[], up: V[], metres: number): number[] {
  const n = at.length, half = around(at, metres / 2), plain = turned(at, up, metres)
  return at.map((_, i) => {
    let sum = 0, count = 0
    for (let j = half[i][0]; ; j = (j + 1) % n) { sum += plain[j]; count++; if (j === half[i][1]) break }
    return sum / count
  })
}
function turned(at: V[], up: V[], metres: number): number[] {
  const ends = around(at, metres)
  return at.map((p, i) => {
    const a = at[ends[i][0]], b = at[ends[i][1]], u = sub(p, a), v = sub(b, p)
    return (-2 * dot(cross(u, v), up[i])) / (math.hypot(...u) * math.hypot(...v) * math.hypot(...sub(b, a)))
  })
}

function drawn(track: Track, name: string, car: Car, sheet: Line, strips: string[]) {
  const { cuts } = track, n = cuts.length, k = strips.indexOf(sheet.strip)
  if (!track.closed) throw new Error(`the track ${name} is not closed, and a driver laps`)
  if (k < 0) throw new Error(`the track ${name} has no strip ${sheet.strip}`)
  const apart = cuts.reduce((sum, c, i) => sum + math.hypot(...sub(cuts[(i + 1) % n].at, c.at)), 0) / n
  const places = (metres: number) => Math.max(1, Math.round(metres / apart)), spare = car.body.size[2] / 2 + sheet.edge
  const room = cuts.map((c): [number, number] => [c.edges[k] + spare, c.edges[k + 1] - spare])

  // 1 and -1 where the road folds over itself, the way that is outside, fading over `wide` metres each side.
  const turns = bends(cuts.map(c => c.at), cuts.map(c => c.up), sheet.chord), fade = places(sheet.wide)
  const folds = turns.map((t, i) => (Math.abs(t) * Math.max(-cuts[i].edges[k], cuts[i].edges[k + 1]) > 1 ? -Math.sign(t) : 0))
  const wide = folds.map((_, i) => {
    for (let x = 0; x < fade; x++) {
      const way = folds[(i + x) % n] || folds[wrap(i - x, n)], f = 1 - x / fade
      if (way) return way * f * f * (3 - 2 * f)
    }
    return 0
  })
  const base = cuts.map((c, i) => add(c.at, c.right, wide[i] > 0 ? wide[i] * room[i][1] : -wide[i] * room[i][0]))

  const weights: number[] = [], b = apart / sheet.reach
  for (let x = 0; x <= Math.min(n / 2 - 1, 6 / b); x++) weights.push(math.exp(-b * x) * (math.cos(b * x) + math.sin(b * x)))
  const all = 2 * weights.reduce((sum, v) => sum + v, 0) - weights[0]
  const at = cuts.map((_, i): V => {
    const p = [0, 1, 2].map(a => {
      let sum = weights[0] * base[i][a]
      for (let x = 1; x < weights.length; x++) sum += weights[x] * (base[(i + x) % n][a] + base[wrap(i - x, n)][a])
      return base[i][a] + (1 - Math.abs(wide[i])) * (1 - Math.abs(wide[i])) * (sum / all - base[i][a])
    }) as V
    // It comes to the strip's edge smoothly, and never past it, measured from the road's nearest place.
    let near = i, least = Infinity
    for (let x = -weights.length; x <= weights.length; x++) {
      const q = wrap(i + x, n), off = math.hypot(cuts[q].at[0] - p[0], cuts[q].at[2] - p[2])
      if (off < least) { least = off; near = q }
    }
    const m = cuts[near].at, limit = dot(sub(p, m), cuts[near].right) > 0 ? room[near][1] : -room[near][0]
    const f = 1 / math.pow(1 + math.pow(least / limit, 4), 0.25), q: V = [m[0] + (p[0] - m[0]) * f, m[1], m[2] + (p[2] - m[2]) * f]
    const ground = under(track, q)
    return ground ? add(q, ground.up, -ground.height) : q
  })
  const grounds = at.map(p => under(track, p)), up = grounds.map((g, i) => g?.up ?? cuts[i].up)
  const ahead = at.map((_, i) => unit(sub(at[(i + 1) % n], at[wrap(i - 1, n)]))), right = ahead.map((a, i) => unit(cross(a, up[i])))
  const surface = grounds.map((g, i) => g?.surface ?? cuts[i].surfaces[k])
  return { at, up, ahead, right, surface, turns, tight: turned(cuts.map(c => c.at), cuts.map(c => c.up), sheet.chord), step: apart, edges: cuts.map((c): [number, number] => [c.edges[k], c.edges[k + 1]]), side: at.map((p, i) => dot(sub(p, cuts[i].at), cuts[i].right)) }
}

function make(world: Record<string, any>, name: string, carName: string, driver: Driver): Course {
  const all = sheets(world), car = all.cars[carName], track = road(world, name), n = track.cuts.length
  const { at, up, ahead, right, surface, turns, tight, step, edges, side } = drawn(track, name, car, driver.line, all.tracks[name].strips.map(s => s[0]))
  const { mass, tyre, weight, airDrag, gearbox, engine, wheels, springs, downforce } = car, { gravity, creep } = all
  const { chord } = driver.line, bend = bends(at, up, chord), ends = around(at, chord), far = at.map((p, i) => math.hypot(...sub(at[(i + 1) % n], p)))
  // The hill's own bend, up out of the road positive: a dip presses the car down and a crest lets it up.
  const hill = at.map((p, i) => {
    const u = sub(p, at[ends[i][0]]), v = sub(at[ends[i][1]], p)
    return (2 * dot(sub(unit(v), unit(u)), up[i])) / (math.hypot(...u) + math.hypot(...v))
  })
  const wing = (downforce.front + downforce.rear) / mass
  const top = (engine.redline / RPM / (gearbox.gears[gearbox.gears.length - 1] * gearbox.final)) * wheels.rear.radius

  // The share of a tyre's plain grip each axle keeps when a bend moves its load to the outside, and the lesser of the two.
  const axles = (['front', 'rear'] as const).map(end => {
    const share = end === 'front' ? weight.front : 1 - weight.front, { track: wide } = wheels[end], { stiffness, rollBar } = springs[end]
    return { share, wide, stiff: (stiffness / 2 + rollBar) * wide * wide, down: downforce[end], rest: (mass * gravity * share) / 2 }
  }), stiff = axles[0].stiff + axles[1].stiff
  const kept = (grip: number, press: number, v: number) => Math.min(...axles.map(x => {
    const load = (mass * press * x.share + x.down * v * v) / 2
    const over = Math.min(load, (grip * press * mass * weight.height * x.stiff) / stiff / x.wide)
    const gives = (l: number) => (l > 0 ? l * math.pow(1 - tyre.loadLoss, math.log2(l / x.rest)) : 0)
    return (gives(load + over) + gives(load - over)) / (x.share * mass * (press + wing * v * v))
  }))

  const hold: number[] = [], speed = at.map((_, i) => {
    const plain = all.surfaces[surface[i]].grip * along(tyre.heat, tyre.start) * driver.grip, tight = Math.abs(bend[i])
    const press = gravity * up[i][1], lean = -gravity * right[i][1] * Math.sign(bend[i])
    const most = (grip: number) => {
      const spare = tight - grip * (hill[i] + wing)
      return spare > 0 ? Math.min(top, Math.sqrt(Math.max(creep * creep, (grip * press + lean) / spare))) : top
    }
    hold.push(plain * kept(plain, press, most(plain)))
    return most(hold[i])
  })

  // What grip a bend leaves for braking and power.
  const left = (i: number, v: number) => {
    const have = hold[i] * Math.max(0, gravity * up[i][1] + v * v * (hill[i] + wing)), used = v * v * bend[i] + gravity * right[i][1]
    return Math.sqrt(Math.max(0, have * have - used * used))
  }
  const to = (v: number, a: number, d: number) => Math.sqrt(Math.max(creep * creep, v * v + 2 * a * d))
  let slowest = 0
  speed.forEach((v, i) => { if (v < speed[slowest]) slowest = i })
  for (let j = 1; j <= n; j++) {
    const i = wrap(slowest - j, n), q = (i + 1) % n, v = speed[q]
    speed[i] = Math.min(speed[i], to(v, left(q, v) + (airDrag * v * v) / mass + gravity * ahead[i][1], far[i]))
  }
  for (let j = 1; j <= n; j++) {
    const i = (slowest + j) % n, q = wrap(i - 1, n), v = speed[q]
    speed[i] = Math.min(speed[i], to(v, Math.min(left(q, v), pull(car, v)) - (airDrag * v * v) / mass - gravity * ahead[q][1], far[q]))
  }
  const gain = speed.map((v, i) => (speed[(i + 1) % n] ** 2 - v * v) / 2 / far[i])

  // A lane keeps half a car and the race's `edge` off the strip's edges, and turns no tighter than the car can at the tightest
  // place near. It narrows to that by `funnel` a metre, before it and after it.
  const spare = car.body.size[2] / 2 + driver.race.edge, tightest = (wheels.front.at - wheels.rear.at) / math.tan((along(car.steering.angle, 0) * Math.PI) / 180)
  const lanes = edges.map(([l, r], i): [number, number] => {
    let near = 0
    for (let k = i, gone = 0; gone < chord; k = (k + 1) % n) { near = Math.max(near, Math.abs(tight[k])); gone += step }
    for (let k = i, gone = 0; gone < chord; k = wrap(k - 1, n)) { near = Math.max(near, Math.abs(tight[k])); gone += step }
    const inside = near > 0 ? 1 / near - tightest : Infinity
    return [Math.max(l + spare, turns[i] < 0 ? -inside : -Infinity), Math.min(r - spare, turns[i] > 0 ? inside : Infinity)]
  })
  const slope = step * driver.race.funnel
  for (let j = 0; j < 2 * n; j++) for (const [k, q] of [[j % n, (j + 1) % n], [wrap(-j, n), wrap(-j - 1, n)]]) {
    lanes[q] = [Math.max(lanes[q][0], lanes[k][0] - slope), Math.min(lanes[q][1], lanes[k][1] + slope)]
  }
  let length = 0
  const gone = far.map(f => (length += f) - f)
  return { at, up, right, ahead, side, lanes, surface, bend, hold, speed, gain, far, along: gone, length }
}

const made = new WeakMap<Track, WeakMap<Driver, Map<string, Course>>>()

export function course(world: Record<string, any>, name: string, car: string, driver: Driver): Course {
  const track = road(world, name)
  let drivers = made.get(track)
  if (!drivers) made.set(track, (drivers = new WeakMap()))
  let cars = drivers.get(driver)
  if (!cars) drivers.set(driver, (cars = new Map()))
  let it = cars.get(car)
  if (!it) cars.set(car, (it = make(world, name, car, driver)))
  return it
}
