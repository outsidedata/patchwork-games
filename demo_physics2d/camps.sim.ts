// What is out in the desert. The land has no end, so neither has this: it is cut in squares `every` metres across, some of them hold a camp (`camps` of the definitions), and a camp is put up when a
// car comes within `near` metres of it and taken down again once every car is `far` from it. What a square holds is rolled from the square itself, so it is the same camp each time it is come to.
//
// A camp is one of `kinds`, each a list of things: { is, at, pile?, apart?, tall?, over?, lie?, foot? }, `at` metres ahead of the camp's middle and to its left, along the way the camp faces, its middle `over` metres
// over the ground. `pile` stands so many of it up as a wall, `apart` metres from one to the next, one fewer each storey, `tall` metres to a storey. `lie` lays a log down across the way. `foot`, [back, aside], is where
// a ramp is driven onto. Of the `tries` places it looks at, it stands where the ground is most level, and nowhere when none is within `level`
// metres of level or something that stops a car grows at each.
//
// Row field: `out`, { <square>: the ids of what was put up there }.
import type { Kind, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { near } from '#plugins/shapes2d/shapes2d.sim.ts'
import { dice } from '#plugins/terrain2d/terrain2d.land.ts'
import { heightAt } from '#plugins/terrain2d/terrain2d.sim.ts'

type Thing = { is: string; at: [number, number]; pile?: number; apart?: number; tall?: number; over?: number; lie?: boolean; foot?: [number, number] }
type Camps = { seed: number; every: number; chance: number; near: number; far: number; tries: number; level: number; kinds: Record<string, Thing[]> }

const WAYS = 8, AHEAD = 7 // metres
const high = (w: W, x: number, y: number) => heightAt(w, x, y)!
// how bad a place is: metres the ground is uneven by round it, and no place at all where something that stops a car grows
const uneven = (w: W, x: number, y: number) => { const hs = [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5], [3, 3], [-3, 3], [3, -3], [-3, -3]].map(([a, b]) => high(w, x + a, y + b)); return near(w, { x: x - 11, y: y - 11, w: 22, h: 22 }).some(p => p.tall! < 20) ? Infinity : Math.max(...hs) - Math.min(...hs) }

function put(w: W, c: Camps, i: number, j: number): number[] {
  const roll = (k: number) => dice(i * 31 + k, j * 17 - k, c.seed)
  if (roll(0) > c.chance) return []
  let best = [0, 0], least = Infinity
  for (let t = 0; t < c.tries; t++) { const x = (i + 0.2 + 0.6 * roll(10 + t)) * c.every, y = (j + 0.2 + 0.6 * roll(40 + t)) * c.every, u = uneven(w, x, y); if (u < least) { least = u; best = [x, y] } }
  if (least > c.level) return []
  // it faces the way the ground falls off the most ahead of it, of `WAYS` ways round from a roll of its own, so a ramp throws a car out over the slope
  const names = Object.keys(c.kinds), [x0, y0] = best, ways = Array.from({ length: WAYS }, (_, k) => (roll(1) + k / WAYS) * 2 * Math.PI), fall = (a: number) => high(w, x0 + AHEAD * math.cos(a), y0 - AHEAD * math.sin(a)) - high(w, x0 - AHEAD * math.cos(a), y0 + AHEAD * math.sin(a))
  const yaw = ways.reduce((a, b) => (fall(b) < fall(a) ? b : a)), cs = math.cos(yaw), sn = math.sin(yaw)
  const spot = (ahead: number, left: number) => [x0 + ahead * cs - left * sn, y0 - ahead * sn - left * cs], turn = [0, 0, math.sin(-yaw / 2), math.cos(-yaw / 2)], ids: number[] = []
  for (const { is, at, pile = 1, apart = 1, tall = 1, over = 0, lie, foot } of c.kinds[names[Math.floor(roll(2) * names.length)]]) for (let s = 0; s < pile; s++) for (let n = 0; n < pile - s; n++) {
    const [x, y] = spot(at[0], at[1] + (n - (pile - s - 1) / 2) * apart)
    // a ramp is as high as the ground at its foot, the lower end of it, so it is driven onto and not into
    const h = foot ? Math.min(...[-foot[1], foot[1]].map(a => { const [fx, fy] = spot(at[0] - foot[0], at[1] + a); return high(w, fx, fy) })) : high(w, x, y)
    // a log lies across the way the camp faces
    const rot = lie ? [math.cos(-yaw / 2) * Math.SQRT1_2, math.sin(-yaw / 2) * Math.SQRT1_2, math.sin(-yaw / 2) * Math.SQRT1_2, math.cos(-yaw / 2) * Math.SQRT1_2] : turn
    ids.push(w.spawn(is, { pos: [x, y, h + over + s * tall], ...(w.world.physics2d.kinds[is] ? { rot } : { home: [x, y, h + over] }) }).id)
  }
  return ids
}

export const camps: Kind = {
  tick(me, _dt, w) {
    const c = def(w, 'camps') as Camps, cars = w.all('player').map(p => p.data.pos as number[]), out = { ...me.data.out } as Record<string, number[]>, reach = Math.ceil(c.near / c.every)
    const off = (i: number, j: number) => Math.min(...cars.map(([x, y]) => math.hypot((i + 0.5) * c.every - x, (j + 0.5) * c.every - y)))
    const first = !Object.keys(out).length
    let changed = false
    for (const [x, y] of cars) for (let i = Math.floor(x / c.every) - reach; i <= Math.floor(x / c.every) + reach; i++) for (let j = Math.floor(y / c.every) - reach; j <= Math.floor(y / c.every) + reach; j++) {
      // the first step puts up every camp in reach, and each step after it one at the most
      if (out[`${i},${j}`] || (changed && !first) || off(i, j) > c.near) continue
      out[`${i},${j}`] = put(w, c, i, j)
      changed = true
    }
    if (cars.length) for (const key of Object.keys(out)) {
      const [i, j] = key.split(',').map(Number)
      if (off(i, j) < c.far) continue
      for (const id of out[key]) w.end(w.get(id))
      delete out[key]
      changed = true
    }
    if (changed) me.data.out = out
  },
}
