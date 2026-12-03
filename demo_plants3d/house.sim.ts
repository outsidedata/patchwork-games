// The conservatory's own row, one actor of the scene: the game's day and what stands where. Its definition is `house`
// in `assets/demo_plants3d.json`:
//   start       `{ plant, age }`: the plant the game starts with, standing in a pot on the bench spot nearest where
//               the player arrives, `age` days old on the first day
//   year        days in a year, for the season the day is in (`seasons`, `[[from day of the year, name]]`)
//   spots       `{ <spot word>: { <condition>: value } }`: what a plant standing on a spot of that word (`plant` on a
//               bench or the staging, `bed` in a bed) is given each day
//   conditions  `{ <condition>: value }`: what each condition falls back to each new day where nothing holds it: the
//               soil dried out, the feed used up
//   upgrades    `{ <kind>: { holds: { <condition>: value }, reach } }`: what each upgrade holds for every plant within
//               `reach` metres of it, over the ground
// Its fields: `day`, 1 on the first; `started`, whether the start's plant stands.
// The calls the keeper makes on it (`keeper.sim.ts`):
//   ring(me, w)            the next day: every plant a day older (plants3d's `grow`), then given each condition for
//                          the new day: what an upgrade within reach holds, the most of them, else what its spot gives,
//                          else the condition's fall back. A plant given water or feed in the care scene had it for
//                          the day it was given (plants3d's `give`, from its age on).
//   home(w, bought)        what the shop sold stood where it goes: each plant potted on the first empty bench spot,
//                          each upgrade on the first empty upgrade spot; hands back every other thing, and every one
//                          with no spot left, for the bag
// Every spot is a point the place's solver marked (`places.ts`); a spot is taken when a row's `spot` names it.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { give, grow } from '#plugins/plants3d/plants3d.sim.ts'
import { point, points, type Point } from './places.ts'

// The pot's height, from the scene's shapes3d kind `pot`.
const potHeight = (w: W): number => w.world.shapes3d.kinds.pot.shape.cylinder.height

// Every row standing on a spot.
const standing = (w: W): Row[] => [...w.all('plant'), ...Object.keys(def(w, 'house').upgrades).flatMap(k => w.all(k))]

// The first spot of `word` no row stands on, in the solver's order.
const free = (w: W, word: string): Point | undefined => {
  const taken = new Set(standing(w).map(r => r.data.spot))
  return points(w).find(p => p.word === word && !taken.has(p.name))
}

// A plant `age` days old, in a pot on the spot `at`.
export function potted(w: W, plant: string, age: number, at: Point): Row {
  const pot = w.spawn('pot', { pos: [...at.at], yaw: 0 })
  return w.spawn('plant', { plant, pos: [at.at[0], at.at[1] + potHeight(w), at.at[2]], rot: [0, 0, 0, 1], age, planted: age, tends: [], met: [], got: [], spot: at.name, pot: pot.id, price: 0 })
}

// The season of a day.
export function season(w: W, day: number): string {
  const h = def(w, 'house')
  const d = (day - 1) % h.year
  let name = h.seasons[0][1]
  for (const [from, s] of h.seasons as [number, string][]) if (d >= from) name = s
  return name
}

export function ring(me: Row, w: W) {
  const h = def(w, 'house')
  me.data.day += 1
  const ups = Object.keys(h.upgrades).flatMap(k => w.all(k))
  for (const p of w.all('plant')) {
    grow(p, w, 1)
    const word = p.data.spot.split(' ')[0]
    const spot: Record<string, number> = h.spots[word] ?? {}
    const held: Record<string, number> = {}
    for (const u of ups) {
      const up = h.upgrades[u.kind]
      if (Math.hypot(u.data.pos[0] - p.data.pos[0], u.data.pos[2] - p.data.pos[2]) > up.reach) continue
      for (const [c, v] of Object.entries(up.holds as Record<string, number>)) held[c] = Math.max(held[c] ?? -Infinity, v)
    }
    const names = new Set([...Object.keys(h.conditions), ...Object.keys(spot), ...Object.keys(held)])
    for (const c of names) give(p, c, held[c] ?? spot[c] ?? h.conditions[c])
  }
}

export function home(w: W, bought: { thing: string; plant?: { plant: string; age: number } }[]): string[] {
  const h = def(w, 'house')
  const bag: string[] = []
  for (const b of bought) {
    if (b.plant) {
      const at = free(w, 'plant')
      if (at) potted(w, b.plant.plant, b.plant.age, at)
      else bag.push(b.thing)
    } else if (h.upgrades[b.thing]) {
      const at = free(w, 'upgrade')
      if (at) w.spawn(b.thing, { pos: [...at.at], rot: [0, 0, 0, 1], spot: at.name })
      else bag.push(b.thing)
    } else bag.push(b.thing)
  }
  return bag
}

export const house: Kind = {
  before(me, _dt, w) {
    if (me.data.started) return
    me.data.started = true
    const h = def(w, 'house')
    const arrive = point(w, 'arrive').at
    let best: Point | undefined, far = Infinity
    for (const p of points(w)) {
      if (p.word !== 'plant') continue
      const d = Math.hypot(p.at[0] - arrive[0], p.at[2] - arrive[2])
      if (d < far) { best = p; far = d }
    }
    if (!best) throw new Error('the conservatory marks no plant spot for the start\'s plant')
    potted(w, h.start.plant, h.start.age, best)
  },
}
