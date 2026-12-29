// The bag and what is worn, of a role-playing design: the `rpggear` panel, a modal the size of the canvas that the
// title and the tabs open, and Back, or `world.ui`'s `back`, closes. Every panel and button is the kit's
// (`plugins/rpgkit`), whose header says what each kind of button is for.
//
// The things are the definition `rpgitems`: each a `name`, a `picture`, a `tone` (how rare it is), a `kind`, what is
// `told` of it, and, for one that is worn, its `slot` and its `stats`. The store's `rpg.bag` is what is in the bag, a
// thing to a place or null, and `rpg.worn` what is in each slot. The bank of `bag` tiles goes over the bag, its empty
// places too unless `bag.empty` is false, and the `slots` stand each at its own place, saying their `name`, and
// `none` while nothing is in them.
//
// Pressing a thing, in the bag or worn, tells about it: its `card` is its picture, name, kind, what is told of it and
// each of its stats, with how much more or less it gives than what is worn in its place, in `rpg.better` or
// `rpg.worse`. The `main` button, `act`, then puts it on, what was there going into the bag, takes it off, or uses it
// up, but for one that is to `keep`; pressing the thing again does the same. `totals` are the hero's stats, the definition `rpgstats`' `base` and all
// that is worn. The main button is shown before any other, so it has the focus first.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

type Item = { name: string; picture: string; tone: string; kind: string; told: string; slot?: string; keep?: boolean; stats?: Record<string, number>; count?: number }
type Place = { bag: number } | { slot: string }

let held: Place | undefined // where the thing being told about is

export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const { ui, store, rpgkit: kit } = plugins
  if (!ui.opened('rpggear')) {
    held = undefined
    return
  }
  if (!kit.ready(plugins)) return
  const d = def(plugins.wire, row.kind)
  const items: Record<string, Item> = def(plugins.wire, 'rpgitems'), { list: stats, base } = def(plugins.wire, 'rpgstats')
  const bag = store.get('rpg.bag') as (string | null)[], worn = store.get('rpg.worn') as Record<string, string | null>
  const at = (p: Place) => ('bag' in p ? bag[p.bag] : worn[p.slot])
  if (!held || !at(held)) {
    const first = bag.findIndex(id => id)
    held = first >= 0 ? { bag: first } : { slot: Object.keys(worn).find(s => worn[s]) ?? '' }
  }
  const id = at(held), item = id ? items[id] : undefined

  // What the main button does to the thing being told about.
  const act = () => {
    const place = held!, now = [...(store.get('rpg.bag') as (string | null)[])], on = { ...(store.get('rpg.worn') as Record<string, string | null>) }
    if ('slot' in place) {
      const room = now.indexOf(null)
      if (room < 0 || !on[place.slot]) return
      now[room] = on[place.slot]
      on[place.slot] = null
      held = { bag: room }
    } else {
      const it = now[place.bag] && items[now[place.bag]!]
      if (!it) return
      if (it.slot) {
        ;[now[place.bag], on[it.slot]] = [on[it.slot], now[place.bag]]
        held = { slot: it.slot }
      } else if (it.keep) return
      else now[place.bag] = null
    }
    store.set('rpg.bag', now)
    store.set('rpg.worn', on)
  }
  const press = (p: Place) => { if (JSON.stringify(p) === JSON.stringify(held)) act(); else if ('bag' in p ? (store.get('rpg.bag') as (string | null)[])[p.bag] : (store.get('rpg.worn') as Record<string, string | null>)[p.slot]) held = p }

  kit.dress(plugins, 'rpggear', d.dress)
  const main = ui.show('rpggear', 'act', () => kit.button(plugins, 'main').on('pointertap', act))
  main.position.set(d.act.at[0], d.act.at[1])
  main.set({ label: !item ? '' : 'slot' in held ? d.act.off : item.slot ? d.act.wear : item.keep ? d.act.keep : d.act.use, off: !!item?.keep })

  for (const [slot, s] of Object.entries(d.slots) as [string, { at: [number, number]; name: string }][]) {
    const it = worn[slot] ? items[worn[slot]!] : undefined
    const b = ui.show('rpggear', `slot.${slot}`, () => kit.button(plugins, 'slot').on('pointertap', () => press({ slot })))
    b.position.set(s.at[0], s.at[1])
    b.set({ label: it?.name ?? d.none ?? '', note: s.name, picture: it?.picture, tone: it?.tone, held: 'slot' in held && held.slot === slot })
  }
  bag.forEach((what, i) => {
    if (!what && d.bag.empty === false) return
    const it = what ? items[what] : undefined
    const b = ui.show('rpggear', `bag.${i}`, () => kit.button(plugins, 'tile').on('pointertap', () => press({ bag: i })))
    const [x, y] = kit.spot(d.bag, i)
    b.position.set(x, y)
    b.set({ label: it?.name, picture: it?.picture, tone: it?.tone, count: it?.count ? `${it.count}` : '', held: 'bag' in held! && held.bag === i })
  })
  kit.tabs(plugins, 'rpggear')

  stats.forEach((s: { id: string; name: string }, i: number) => {
    const [x, y] = kit.spot(d.totals, i)
    const name = ui.show('rpggear', `total.${s.id}`, () => kit.words(plugins, 'total.name', d.totals.anchor))
    name.position.set(x, y)
    name.text = s.name
    const value = ui.show('rpggear', `total.${s.id}.value`, () => kit.words(plugins, 'total', d.totals.value.anchor))
    value.position.set(x + d.totals.value.by[0], y + d.totals.value.by[1])
    value.text = `${Object.values(worn).reduce((n, w) => n + ((w && items[w].stats?.[s.id]) || 0), base[s.id])}`
  })

  if (!item) return
  const c = d.card
  const picture = ui.show('rpggear', `card.${id}`, () => kit.picture(plugins, c.picture))
  picture.position.set(c.picture.at[0], c.picture.at[1])
  picture.set(item.picture)
  for (const part of ['name', 'kind', 'told'] as const) {
    const t = ui.show('rpggear', `card.${part}`, () => kit.words(plugins, `card.${part}`, c[part].anchor))
    t.position.set(c[part].at[0], c[part].at[1])
    t.text = item[part]
  }
  const other = 'bag' in held && item.slot && worn[item.slot] ? items[worn[item.slot]!] : undefined
  stats.filter((s: { id: string }) => item.stats?.[s.id] || other?.stats?.[s.id]).forEach((s: { id: string; name: string }, i: number) => {
    const [x, y] = kit.spot(c.stats, i), mine = item.stats?.[s.id] ?? 0, more = mine - (other?.stats?.[s.id] ?? 0)
    const name = ui.show('rpggear', `card.stat.${i}`, () => kit.words(plugins, 'card.stat'))
    name.position.set(x, y)
    name.text = s.name
    const value = ui.show('rpggear', `card.value.${i}`, () => kit.words(plugins, 'card.value', [1, 0]))
    value.position.set(x + c.stats.value, y)
    value.text = `${mine}`
    if (!('bag' in held!) || !item.slot || !more) return
    const change = ui.show('rpggear', `card.change.${i}.${more > 0}`, () => kit.words(plugins, more > 0 ? 'better' : 'worse', [1, 0]))
    change.position.set(x + c.stats.change, y)
    change.text = more > 0 ? `+${more}` : `−${-more}`
  })
}

export function remove() {}
