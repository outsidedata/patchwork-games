// The row one seat possesses in the conservatory and the shop: the person who keeps the plants, walking the place as
// demo_world3d's player walks (`plugins/walker`, its numbers `world.walker.kinds.player`, on shapes3d's ground, drawn
// by anim, `world.anim.kinds.player`), and what they have. `before` stands it once: on its `back` when it comes home
// from a plant, else on world3d's `playerStart`, the place its overrides file marks `world3d_playerStart`. Its
// definition is `player` in `assets/demo_plants3d.json`. Its own fields, beside walker's and anim's:
//   money    what it has to spend; null until it is given its things
//   bag      `{ <thing>: count }`: everything it owns that is not standing somewhere
//   cart     in the shop, the products and plants E has put in the cart: `[{ thing, price, plant? }]`
//   back     `{ pos, yaw }` where it stood when it went into a plant, or null
//   day      the game's day, carried to the shop so the plants there are in the game's season
//   arrived  whether it has its things: from the trip that brought it (`arrive`), or the definition's `start`
// The acts are the page's keys: `stick`, `look`, `zoom` and `slow` as demo_world3d's, and `use`, E, which does what
// the definition's `acts` says for the scene at the nearest point within `reach` of one of its words (`places.ts`):
//   ring     the conservatory's next day (`house.sim.ts`'s `ring`)
//   shop     goes to the shop with its money, bag and day
//   cart     the point's product into the cart at the shop's price
//   pay      the cart paid and home to the conservatory with it, when the money covers it; else the cart emptied
// and, nearer than any point within `reach`, a plant row: in the conservatory it goes into it (the care scene) with
// the plant and its pot, and in the shop puts it in the cart at its price.
// `arrive(things)` takes a trip's things: money, bag, day and back onto the row, `plant` onto the conservatory's plant
// row of its `id`, and `bought` to `house.sim.ts`'s `home`, what has no spot into the bag.
// A seat's message arrives from outside the program, so each act refuses arguments of the wrong kind.
import type { Kind, Row, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import * as math from '#plugins/math/math.sim.ts'
import { ground } from '#plugins/shapes3d/shapes3d.walker.ts'
import { numbers, relative, walk } from '#plugins/walker/walker.sim.ts'
import { animate } from '#plugins/anim/anim.sim.ts'
import { playerStart } from '#plugins/world3d/world3d.sim.ts'
import { nearest } from './places.ts'
import { home, ring } from './house.sim.ts'
import { stock } from './stall.sim.ts'

const wrap = (a: number) => math.atan2(math.sin(a), math.cos(a))
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const finite = (...v: unknown[]) => v.every(x => typeof x === 'number' && Number.isFinite(x))
const way = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= 1

export type Things = { money: number; bag: Record<string, number>; day?: number; back?: { pos: number[]; yaw: number } | null; plant?: { id: number; data: any }; pot?: any; bought?: { thing: string; plant?: any }[] }

// The scene's name, as the definition's `acts` keys it: the conservatory or the shop, by its place.
const placeOf = (w: W): 'conservatory' | 'shop' => (w.world.world3d.place === 'conservatory.art' ? 'conservatory' : 'shop')

const go = (w: W, seat: number, scene: string, things: Things) => w.call(w.find('scenemanager'), 'go', seat, scene, things as any)

// What it carries on any trip.
const carried = (me: Row): Things => ({ money: me.data.money, bag: { ...me.data.bag }, day: me.data.day })

// The nearest plant row within reach over the ground.
function plantNear(w: W, at: number[], reach: number): Row | undefined {
  let best: Row | undefined, far = reach
  for (const p of w.all('plant')) {
    const d = Math.hypot(p.data.pos[0] - at[0], p.data.pos[2] - at[2])
    if (d <= far) { best = p; far = d }
  }
  return best
}

// What E would act on from where it stands: a plant row, a point, or nothing; the nearer of the two.
export function target(me: Row, w: W): { plant?: Row; point?: ReturnType<typeof nearest>; act?: string } {
  const k = def(w, me.kind)
  const acts: Record<string, string> = k.acts[placeOf(w)]
  const p = nearest(w, me.data.pos, Object.keys(acts), k.reach)
  const plant = plantNear(w, me.data.pos, k.reach)
  const dp = p ? Math.hypot(p.at[0] - me.data.pos[0], p.at[2] - me.data.pos[2]) : Infinity
  const dr = plant ? Math.hypot(plant.data.pos[0] - me.data.pos[0], plant.data.pos[2] - me.data.pos[2]) : Infinity
  if (plant && dr <= dp) return { plant }
  if (p) return { point: p, act: acts[p.word] }
  return {}
}

// The price of a thing the shop sells: a product's, or a plant's.
export const priceOf = (w: W, thing: string): number => {
  const s = def(w, 'stall')
  const price = s.products[thing]?.price ?? s.prices[thing]
  if (price === undefined) throw new Error(`the stall's definition has no price for ${thing}`)
  return price
}

export const keeper: Kind = {
  before(me, _dt, w) {
    const d = me.data
    if (!d.arrived) {
      const s = def(w, me.kind).start
      d.money = s.money
      d.bag = { ...s.bag }
      d.day = 1
      d.arrived = true
    }
    if (d.stood) return
    if (placeOf(w) === 'shop') stock(w, d.day)
    const start = w.find('start', s => s.data.slot === d.seat).data
    const yaw: number = d.back ? d.back.yaw : start.yaw
    d.pos = d.back ? [...d.back.pos] : playerStart(w).at
    d.back = null
    d.yaw = yaw
    d.look = { ...d.look, yaw }
    d.stood = true
  },
  tick(me, dt, w) {
    const d = me.data
    if (!d.stood) return
    const k = def(w, me.kind)
    const [x, z] = relative(d.stick, d.look.yaw)
    const pace = d.slow ? k.walk : k.run
    d.want = [x * pace, z * pace]
    d.face = null
    walk(me, w, dt, ground(w, d.pos[1], numbers(me, w)))
    animate(me, w, dt)
  },
  acts: {
    stick(me, _w, _seat, x: unknown, y: unknown) {
      if (way(x) && way(y)) me.data.stick = [x, 0 - (y as number)]
    },
    look(me, w, _seat, dyaw: unknown, dpitch: unknown) {
      if (!finite(dyaw, dpitch)) return
      const c = def(w, me.kind).camera
      const l = me.data.look
      me.data.look = { ...l, yaw: wrap(l.yaw + (dyaw as number)), pitch: clamp(l.pitch + (dpitch as number), c.minPitch, c.maxPitch) }
    },
    zoom(me, w, _seat, by: unknown) {
      if (!finite(by)) return
      const c = def(w, me.kind).camera
      const l = me.data.look
      me.data.look = { ...l, dist: clamp(l.dist * math.exp((by as number) * c.zoom), c.minDist, c.maxDist) }
    },
    slow(me, _w, _seat, v: unknown) {
      if (v === 0 || v === 1) me.data.slow = v === 1
    },
    jump(me) {
      me.data.jump = true
    },
    use(me, w, seat) {
      if (!me.data.stood) return
      const t = target(me, w)
      const shop = placeOf(w) === 'shop'
      if (t.plant && !shop) {
        const pot = t.plant.data.pot >= 0 ? w.get(t.plant.data.pot) : undefined
        go(w, seat, 'care', { ...carried(me), back: { pos: [...me.data.pos], yaw: me.data.yaw }, plant: { id: t.plant.id, data: structuredClone(t.plant.data) }, pot: pot ? structuredClone(pot.data) : undefined })
        return
      }
      if (t.plant && shop) {
        me.data.cart = [...me.data.cart, { thing: t.plant.data.plant, price: t.plant.data.price, plant: { plant: t.plant.data.plant, age: t.plant.data.age } }]
        return
      }
      if (!t.point) return
      if (t.act === 'ring') ring(w.find('house'), w)
      else if (t.act === 'shop') {
        me.data.day = w.find('house').data.day
        go(w, seat, 'shop', carried(me))
      }
      else if (t.act === 'cart') {
        const thing: string = t.point.data.product
        me.data.cart = [...me.data.cart, { thing, price: priceOf(w, thing) }]
      }
      else if (t.act === 'pay') {
        const cart: { thing: string; price: number; plant?: any }[] = me.data.cart
        const total = cart.reduce((s, c) => s + c.price, 0)
        me.data.cart = []
        if (total > me.data.money) return
        go(w, seat, 'conservatory', { ...carried(me), money: me.data.money - total, bought: cart.map(c => ({ thing: c.thing, ...(c.plant ? { plant: c.plant } : {}) })) })
      }
    },
    arrive(me, w, _seat, things: Things) {
      if (!things || typeof things !== 'object' || !finite(things.money)) return
      const d = me.data
      d.money = things.money
      d.bag = { ...things.bag }
      d.day = things.day ?? 1
      d.back = things.back ?? null
      d.arrived = true
      if (things.plant) {
        const p = w.all('plant').find(r => r.id === things.plant!.id)
        if (p) p.data = { ...things.plant.data }
      }
      if (things.bought?.length) {
        for (const thing of home(w, things.bought)) d.bag[thing] = (d.bag[thing] ?? 0) + 1
      }
    },
  },
}
