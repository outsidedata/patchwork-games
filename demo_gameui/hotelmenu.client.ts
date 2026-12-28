// Grand Hotel's menu, what the `grandhotel` scene opens on: the `hotelmenu` panel, a modal the size of the
// canvas, shown while the hotels are not open. The wall, the arch and every button are the scene's own kit's
// (`plugins/hotelkit`), whose header says what each kind of button is for.
//
// Nothing is shown until its photograph is in. Everything stands about the middle of the screen: the `photo` in an arch, the game's `name` a word either
// side of it in the `hotel.name` style, and over the arch's foot the `main` button, `go`, which opens the
// hotels. On the panelling are the `words`, each in its own style, and the bank of `guests`, `choice` buttons
// from `at`, the one the store's `hotel.guests` numbers chosen. The main button is shown before
// any other, so it has the focus first.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

type Words = { at: [number, number]; anchor: [number, number]; style: string; text: string }

export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const { ui, store, loader, hotelkit: kit } = plugins
  if (ui.opened('hotelrooms')) return
  const { Text } = ui.PIXI as typeof PIXI
  const d = def(plugins.wire, row.kind)
  const photo = loader.get(d.photo)
  if (!photo) return
  const { width, height } = ui.panel('hotelmenu').boundsArea

  ui.show('hotelmenu', 'room', () => kit.room(plugins, [width, height], d.foot))
  const arch = ui.show('hotelmenu', 'arch', () => kit.arch(plugins, d.arch.size))
  arch.position.set(d.arch.at[0], d.arch.at[1])
  arch.set(photo, 1)
  d.words.forEach((line: Words, i: number) => {
    ui.show('hotelmenu', `words.${i}`, () => new Text({ text: line.text, style: ui.style(line.style), anchor: { x: line.anchor[0], y: line.anchor[1] } })).position.set(line.at[0], line.at[1])
  })
  const go = ui.show('hotelmenu', 'go', () => kit.button(plugins, 'main', d.go.text).on('pointertap', () => ui.open('hotelrooms')))
  go.position.set(d.go.at[0], d.go.at[1])
  go.set({})
  d.guests.names.forEach((name: string, i: number) => {
    const guest = ui.show('hotelmenu', `guest.${i}`, () => kit.button(plugins, 'choice', name).on('pointertap', () => store.set('hotel.guests', i)))
    guest.position.set(d.guests.at[0] + kit.bank(plugins, 'choice', i), d.guests.at[1])
    guest.set({ chosen: store.get('hotel.guests') === i })
  })
}

export function remove() {}
