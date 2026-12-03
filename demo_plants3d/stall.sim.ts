// The shop's own row, one actor of the scene. Its definition is `stall` in `assets/demo_plants3d.json`:
//   plants     the plants the shop sells, set on its plant spots in turn
//   young      how many days old a plant for sale is on the game's first day of the year
//   prices     `{ <plant>: price }`
//   products   `{ <product>: { price, goes } }`: each product's price, and where it goes once bought (`bag` or
//              `upgrade`, `house.sim.ts`)
// `stock(w, day)`, which the keeper calls each time it stands in the shop, has a plant on every plant spot the shop's
// solver marked, in a pot, `young` days plus the day of the year old, so a plant bought is in the game's season. The
// plants stood on an earlier visit are set to that age again. A plant for sale is not grown by the day.
import type { Kind, W } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { points } from './places.ts'
import { potted } from './house.sim.ts'

export function stock(w: W, day: number) {
  const s = def(w, 'stall')
  const year: number = def(w, 'house').year
  const age = s.young + ((day - 1) % year)
  const there = w.all('plant')
  if (there.length) {
    for (const p of there) { p.data.age = age; p.data.planted = age }
    return
  }
  points(w).filter(p => p.word === 'plant').forEach((at, i) => {
    const plant: string = s.plants[i % s.plants.length]
    const row = potted(w, plant, age, at)
    row.data.price = s.prices[plant]
    row.data.spot = ''
  })
}

export const stall: Kind = {}
