// The tavern's mod for closeup3d (`plugins/closeup3d/closeup3d.sim.ts`, Words), named in
// `world.closeup3d.mods.behaviors`. One word for a menu's choices:
//   buy  `{ item, cost }`: the seat's row pays `cost` coins out of its `purse` and has one more `item`; with fewer
//        coins than that it buys nothing.
import type { Behavior } from '#plugins/closeup3d/closeup3d.sim.ts'

export const behaviors = (): Record<string, Behavior> => ({
  buy: {
    choose({ me, n }) {
      const purse = me.data.purse as { coins: number; items: Record<string, number> }
      if (purse.coins < n.cost) return
      me.data.purse = { coins: purse.coins - n.cost, items: { ...purse.items, [n.item]: (purse.items[n.item] ?? 0) + 1 } }
    },
  },
})
