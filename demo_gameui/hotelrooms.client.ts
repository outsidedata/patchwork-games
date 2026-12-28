// Grand Hotel's hotels, where one is picked: the `hotelrooms` panel, a modal the size of the canvas that the
// menu opens (`ui.open`) and Back, or `world.ui`'s `back`, closes. The wall, the arches, the key tag and every
// button are the scene's own kit's (`plugins/hotelkit`), whose header says what each kind of button is for.
//
// Nothing is shown until its photographs are in. Three hotels stand side by side in arches, in the order the store's `hotel.order` gives: left, middle,
// right. Each outer one is a picture with one button, a `plaque` that names it: pressing it brings that hotel
// to the middle and puts the one that was there in its place. The middle one is a picture with two buttons:
// the `main` one, which picks it, writing its number to the store's `hotel.picked`, and a `second` one, which
// shows its `inside` in place of its `outside`, and back. Its name and its `line` are on the panelling. A
// photograph changes into the next over `change` seconds. While the middle hotel is the one picked, the main
// button says `checkin.picked`, chosen. The picked hotel's `room` hangs on a key tag from the top of its arch,
// wherever that arch stands, swinging to rest when it is hung: `swing` radians at first, `turns` times a
// second, dying away at `settle` a second. No game is played from here: a game that copies this calls its own
// act where the store is written. The main button is shown before any other, so it has the focus first.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

const MIDDLE = 1 // the middle of `hotel.order`

let inside = false // whether the middle hotel's inside is showing
let hung = 0 // when the key tag was hung
const came: { picture?: string; at: number }[] = [{ at: 0 }, { at: 0 }, { at: 0 }] // each arch's photograph, and when it came

export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const { ui, store, loader, hotelkit: kit } = plugins
  if (!ui.opened('hotelrooms')) {
    inside = false
    for (const c of came) c.picture = undefined
    return
  }
  const { Text } = ui.PIXI as typeof PIXI
  const d = def(plugins.wire, row.kind)
  const order = store.get('hotel.order') as number[]
  if (!order.every(n => loader.get(d.hotels[n].outside))) return
  const now = performance.now() / 1000
  const picked = store.get('hotel.picked') as number
  const middle = d.hotels[order[MIDDLE]], here = picked === order[MIDDLE]
  const { width, height } = ui.panel('hotelrooms').boundsArea

  ui.show('hotelrooms', 'room', () => kit.room(plugins, [width, height], d.foot))
  order.forEach((n, i) => {
    const spot = d.arches[i], picture: string = i === MIDDLE && inside ? d.hotels[n].inside : d.hotels[n].outside
    const arch = ui.show('hotelrooms', `arch.${i}`, () => kit.arch(plugins, spot.size))
    arch.position.set(spot.at[0], spot.at[1])
    const photo = loader.get(picture)
    if (!photo) return
    if (came[i].picture !== picture) came[i] = { picture, at: came[i].picture === undefined ? now - d.change : now }
    arch.set(photo, Math.min(1, (now - came[i].at) / d.change))
  })
  order.forEach((n, i) => {
    if (n !== picked) return
    const t = now - hung, spot = d.arches[i]
    const tag = ui.show('hotelrooms', `tag.${i}`, () => kit.tag(plugins, d.tag.text.replace('{room}', d.hotels[n].room)))
    tag.position.set(spot.at[0] + spot.size[0] / 2, spot.at[1])
    tag.rotation = d.tag.swing * Math.exp(-d.tag.settle * t) * Math.cos(2 * Math.PI * d.tag.turns * t)
  })

  const checkin = ui.show('hotelrooms', 'checkin', () => kit.button(plugins, 'main', d.checkin.text).on('pointertap', () => {
    store.set('hotel.picked', (store.get('hotel.order') as number[])[MIDDLE])
    hung = performance.now() / 1000
  }))
  checkin.position.set(d.checkin.at[0], d.checkin.at[1])
  checkin.set({ label: here ? d.checkin.picked : d.checkin.text, chosen: here })
  const look = ui.show('hotelrooms', 'look', () => kit.button(plugins, 'second', d.look.text).on('pointertap', () => { inside = !inside }))
  look.position.set(d.look.at[0], d.look.at[1])
  look.set({ chosen: inside })
  order.forEach((n, i) => {
    if (i === MIDDLE) return
    const plaque = ui.show('hotelrooms', `plaque.${i}`, () => kit.button(plugins, 'plaque', d.hotels[n].name).on('pointertap', () => {
      const next = [...(store.get('hotel.order') as number[])]
      ;[next[i], next[MIDDLE]] = [next[MIDDLE], next[i]]
      store.set('hotel.order', next)
      inside = false
    }))
    plaque.position.set(d.arches[i].plaque[0], d.arches[i].plaque[1])
    plaque.set({ label: d.hotels[n].name })
  })
  const back = ui.show('hotelrooms', 'back', () => kit.button(plugins, 'quiet', d.back.text).on('pointertap', () => ui.dismiss('hotelrooms')))
  back.position.set(d.back.at[0], d.back.at[1])
  back.set({})

  const head = ui.show('hotelrooms', 'head', () => new Text({ text: d.head.text, style: ui.style('hotel.head'), anchor: { x: d.head.anchor[0], y: d.head.anchor[1] } }))
  head.position.set(d.head.at[0], d.head.at[1])
  const name = ui.show('hotelrooms', 'name', () => new Text({ text: '', style: ui.style('hotel.hotel'), anchor: { x: d.name.anchor[0], y: d.name.anchor[1] } }))
  name.position.set(d.name.at[0], d.name.at[1])
  name.text = middle.name
  const line = ui.show('hotelrooms', 'line', () => new Text({ text: '', style: ui.style('hotel.line'), anchor: { x: d.line.anchor[0], y: d.line.anchor[1] } }))
  line.position.set(d.line.at[0], d.line.at[1])
  line.text = middle.line
}

export function remove() {}
