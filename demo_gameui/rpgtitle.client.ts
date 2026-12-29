// The title menu of a role-playing design, what its scene opens on: the `rpgtitle` panel, a modal the size of the
// canvas, shown while none of the screens of `under` is open. Every panel and button is the kit's (`plugins/rpgkit`), whose header
// says what each kind of button is for.
//
// Nothing is shown until the scene's pictures are in. Over the definition's `dress` are the `main` button, `go`, which
// goes on with the saved game the store's `rpg.save` numbers and opens the gear; a `second` one, `fresh`, which starts
// a new game, opening the first conversation at its first line; and the bank of `saves`, one of them chosen. The main
// button is shown before any other, so it has the focus first.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const { ui, store, rpgkit: kit } = plugins
  if (!kit.ready(plugins)) return // a picture shown later would be drawn over what is shown already
  const d = def(plugins.wire, row.kind)
  if (d.under.some((panel: string) => ui.opened(panel))) return
  kit.dress(plugins, 'rpgtitle', d.dress)

  const go = ui.show('rpgtitle', 'go', () => kit.button(plugins, 'main').on('pointertap', () => ui.open('rpggear')))
  go.position.set(d.go.at[0], d.go.at[1])
  go.set({ label: d.go.text })
  const fresh = ui.show('rpgtitle', 'fresh', () => kit.button(plugins, 'second').on('pointertap', () => {
    store.set('rpg.line', def(plugins.wire, 'rpgtalk').first)
    ui.open('rpgtalk')
  }))
  fresh.position.set(d.fresh.at[0], d.fresh.at[1])
  fresh.set({ label: d.fresh.text })
  d.saves.list.forEach((s: { name: string; note: string; picture: string }, i: number) => {
    const save = ui.show('rpgtitle', `save.${i}`, () => kit.button(plugins, 'save').on('pointertap', () => store.set('rpg.save', i)))
    const [x, y] = kit.spot(d.saves, i)
    save.position.set(x, y)
    save.set({ label: s.name, note: s.note, picture: s.picture, chosen: store.get('rpg.save') === i })
  })
}

export function remove() {}
