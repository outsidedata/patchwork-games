// A conversation of a role-playing design: the `rpgtalk` panel, a modal the size of the canvas that a new game on the
// title opens, and `world.ui`'s `back` closes. Every panel and button is the kit's (`plugins/rpgkit`), whose header
// says what each kind of button is for.
//
// The conversation is the definition's `lines`, each what is `said` and its `replies`; the store's `rpg.line` names the
// one being said. The words come in at `speed` letters a second. Each reply is a button, at its place in the bank
// `replies`, with a `note` when it takes a skill or has a cost; pressing it says the line it goes `to`, writes the
// `quest` it gives into the store's `rpg.quests`, and where it `opens` a screen, opens it. No game is played from here:
// a game that copies this calls its own act where the store is written. The first reply has the focus first.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

type Reply = { text: string; note?: string; to?: string; quest?: string; opens?: string }

let saying: string | undefined // the line being said, and when it was begun
let since = 0

export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const { ui, store, rpgkit: kit } = plugins
  if (!ui.opened('rpgtalk')) {
    saying = undefined
    return
  }
  if (!kit.ready(plugins)) return
  const d = def(plugins.wire, row.kind)
  const id = store.get('rpg.line') as string, line = d.lines[id], now = performance.now() / 1000
  if (saying !== id) {
    saying = id
    since = now
  }

  kit.dress(plugins, 'rpgtalk', d.dress)
  const said = ui.show('rpgtalk', 'said', () => kit.words(plugins, 'said', d.said.anchor))
  said.position.set(d.said.at[0], d.said.at[1])
  said.text = line.said.slice(0, Math.floor((now - since) * d.speed))
  line.replies.forEach((r: Reply, i: number) => {
    const reply = ui.show('rpgtalk', `reply.${id}.${i}`, () => kit.button(plugins, 'reply').on('pointertap', () => {
      const known = store.get('rpg.quests') as string[]
      if (r.quest && !known.includes(r.quest)) store.set('rpg.quests', [r.quest, ...known])
      if (r.to) store.set('rpg.line', r.to)
      if (r.opens) ui.open(r.opens)
    }))
    const [x, y] = kit.spot(d.replies, i)
    reply.position.set(x, y)
    reply.set({ label: r.text, note: r.note ?? '' })
  })
}

export function remove() {}
