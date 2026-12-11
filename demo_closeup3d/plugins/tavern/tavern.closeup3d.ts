// The tavern's mod for closeup3d (`plugins/closeup3d/closeup3d.sim.ts`, Words), named in
// `world.closeup3d.mods.behaviors`. The tavern's talk is its own: a menu of choices, dived into and backed out of as
// an RPG's is, in the box closeup3d gives (`tavern.plugin.ts` draws it).
//   dialogue  `<menu>`: the use opens the menu of `world.tavern.menus` of that name. Used, the seat's row carries
//             `dialogue: { path }`, the menus dived into, by name, the first the offer's; the use over, it is gone.
// `world.tavern.menus` is `{ <name>: { title, text?, choices } }`: the heading, a line the person says, and the choices,
// each `{ label, menu?, leave?, buy? }`: its `buy`, then the menu it dives into, by name, or, with `leave`, the use is
// over. A choice with none of them does nothing.
//   buy  `{ item, cost }`: the seat's row pays `cost` coins out of its `purse` and has one more `item`; with fewer
//        coins than that it buys nothing.
// The acts, spread into the seat's: `choose(i)`, the menu's choice i, and `back`, out of a menu dived into, or out of
// the use from the first. Both only while closeup3d's use is `open`; a choice the menu has not does nothing.
import type { Row, W } from '#engine/engine.ts'
import { leave, type Behavior } from '#plugins/closeup3d/closeup3d.sim.ts'

export type Choice = { label: string; menu?: string; leave?: boolean; buy?: { item: string; cost: number } }
export type Menu = { title: string; text?: string; choices: Choice[] }
export type Dialogue = { path: string[] }

export const behaviors = (): Record<string, Behavior> => ({
  dialogue: {
    open(_row, _w, menu: string, by) {
      by.data.dialogue = { path: [menu] }
    },
    close(_row, _w, _n, by) {
      by.data.dialogue = null
    },
  },
})

const buy = (me: Row, n: { item: string; cost: number }) => {
  const purse = me.data.purse as { coins: number; items: Record<string, number> }
  if (purse.coins < n.cost) return
  me.data.purse = { coins: purse.coins - n.cost, items: { ...purse.items, [n.item]: (purse.items[n.item] ?? 0) + 1 } }
}

// The talk while closeup3d's use is open and its thing still stands, else null.
const talking = (me: Row, w: W): Dialogue | null => {
  const open = me.data.closeup3d?.open
  if (open?.phase !== 'open' || !w.get(open.thing)) return null
  return me.data.dialogue ?? null
}

export const acts = {
  choose(me: Row, w: W, _seat: unknown, i: unknown) {
    const d = talking(me, w)
    if (!d) return
    const menus = w.world.tavern.menus as Record<string, Menu>
    const c = menus[d.path[d.path.length - 1]].choices[i as number]
    if (!c) return
    if (c.buy) buy(me, c.buy)
    if (c.leave) return leave(me, w)
    if (c.menu) me.data.dialogue = { path: [...d.path, c.menu] }
  },
  back(me: Row, w: W) {
    const d = talking(me, w)
    if (!d) return
    if (d.path.length > 1) me.data.dialogue = { path: d.path.slice(0, -1) }
    else leave(me, w)
  },
}
