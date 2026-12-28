// Stage Rally's menu, what the `stagerally` scene opens on: the `rallymenu` panel, a modal the size of the
// canvas, shown while the stages are not open. Every plate, button and picture is the scene's own kit's
// (`plugins/rallykit`), whose header says what each kind of button is for.
//
// Nothing is shown until its photographs are in. The `photo` fills the screen, with a slab of the `rally.slab` style over its left, `slab` its corners.
// On the slab are the game's `name`, a line to a word, in the `rally.name` style; the `main` button, `go`,
// which opens the stages; the bank of `cars`, `choice` buttons from `at`, the one the store's `rally.car`
// numbers chosen; and `notes`, lines in the `rally.fact` style. Over the photograph is a picture
// with one button: the stage the store's `rally.stage` numbers, its photograph in a leaning edge, `caption`
// on a plate at its head, and on its foot a `second` button that names the stage and opens the stages, which
// show it. The main button is shown before any other, so it has the focus first.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const { ui, store, loader, rallykit: kit } = plugins
  if (ui.opened('rallystages')) return
  const { Graphics, Text } = ui.PIXI as typeof PIXI
  const d = def(plugins.wire, row.kind)
  const stage = def(plugins.wire, 'rallystages').stages[store.get('rally.stage') as number]
  const photo = loader.get(d.photo), picture = loader.get(stage.picture)
  if (!photo || !picture) return // a photograph shown later would be drawn over what is shown already
  const { width, height } = ui.panel('rallymenu').boundsArea

  ui.show('rallymenu', 'photo', () => kit.backdrop(plugins, [width, height])).set(photo, 1)
  ui.show('rallymenu', 'slab', () => new Graphics().poly(d.slab).fill(ui.style('rally.slab').fill))
  d.name.forEach((line: { at: [number, number]; text: string }, i: number) => {
    ui.show('rallymenu', `name.${i}`, () => new Text({ text: line.text, style: ui.style('rally.name') })).position.set(line.at[0], line.at[1])
  })
  const go = ui.show('rallymenu', 'go', () => kit.button(plugins, 'main', { label: d.go.text }).on('pointertap', () => ui.open('rallystages')))
  go.position.set(d.go.at[0], d.go.at[1])
  go.set({})
  d.cars.names.forEach((name: string, i: number) => {
    const car = ui.show('rallymenu', `car.${i}`, () => kit.button(plugins, 'choice', { label: name }).on('pointertap', () => store.set('rally.car', i)))
    const [x, y] = kit.bank(plugins, 'choice', i, 'across')
    car.position.set(d.cars.at[0] + x, d.cars.at[1] + y)
    car.set({ chosen: store.get('rally.car') === i })
  })
  d.notes.forEach((note: { at: [number, number]; text: string }, i: number) => {
    ui.show('rallymenu', `note.${i}`, () => new Text({ text: note.text, style: ui.style('rally.fact.dark') })).position.set(note.at[0], note.at[1])
  })

  const last = d.last
  ui.show('rallymenu', `last.${stage.picture}`, () => kit.photo(plugins, picture, last.size, last.edge)).position.set(last.at[0], last.at[1])
  const plate = ui.show('rallymenu', 'last.plate', () => kit.plate(plugins, 'rally.plate.dark'))
  plate.position.set(last.caption.plate.at[0], last.caption.plate.at[1])
  plate.set(last.caption.plate.size)
  ui.show('rallymenu', 'last.caption', () => new Text({ text: last.caption.text, style: ui.style('rally.fact') })).position.set(last.caption.at[0], last.caption.at[1])
  const again = ui.show('rallymenu', 'last.go', () => kit.button(plugins, 'second', { label: stage.name }).on('pointertap', () => ui.open('rallystages')))
  again.position.set(last.button.at[0], last.button.at[1])
  again.set({ label: stage.name })
}

export function remove() {}
