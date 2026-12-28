// Stage Rally's stages, where one is picked: the `rallystages` panel, a modal the size of the canvas that the
// menu opens (`ui.open`) and Back, or `world.ui`'s `back`, closes. Every plate, button and picture is the
// scene's own kit's (`plugins/rallykit`), whose header says what each kind of button is for.
//
// The stage showing is the one the store's `rally.stage` numbers. Its photograph fills the screen; when it
// changes, the new one comes in behind a leaning edge over `change.seconds`, slowing as it comes, the more
// the higher `change.slowing`, 1 not at all. The bank of `stage` buttons, one to each of the definition's
// `stages`, goes down from `bank.at`; pressing one shows that stage. At the lower left are the stage's name
// in the `rally.stage` style on a plate as wide as the stage's `plate`, its `facts` on another, and two
// buttons: the `main` one, which picks the stage, writing its number to the store's `rally.picked`, and a
// `second` one, which shows the stage's `notes` on a plate above, and takes them away. While the stage
// showing is the one picked, the main button says `drive.picked`, chosen and ticked, and so is ticked the
// picked stage's button in the bank. No game is played from here: a game that copies this calls its own act
// where the store is written. The main button is shown before any other, so it has the focus first.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let noted = false // whether the notes are up
let showing: number | undefined // the stage drawn last, and when it came
let since = 0

export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const { ui, store, loader, rallykit: kit } = plugins
  if (!ui.opened('rallystages')) {
    showing = undefined
    noted = false
    return
  }
  const { Text } = ui.PIXI as typeof PIXI
  const d = def(plugins.wire, row.kind)
  const at = store.get('rally.stage') as number, picked = store.get('rally.picked') === at
  const stage = d.stages[at]
  const photo = loader.get(stage.picture)
  if (!photo) return // a photograph shown later would be drawn over what is shown already
  const { width, height } = ui.panel('rallystages').boundsArea

  const now = performance.now() / 1000
  if (showing !== at) {
    since = showing === undefined ? now - d.change.seconds : now
    showing = at
  }
  const k = Math.min(1, (now - since) / d.change.seconds)
  ui.show('rallystages', 'photo', () => kit.backdrop(plugins, [width, height])).set(photo, 1 - (1 - k) ** d.change.slowing)

  const drive = ui.show('rallystages', 'drive', () => kit.button(plugins, 'main', { label: '' }).on('pointertap', () => store.set('rally.picked', store.get('rally.stage'))))
  drive.position.set(d.drive.at[0], d.drive.at[1])
  drive.set({ label: picked ? d.drive.picked : d.drive.text.replace('{stage}', stage.name), chosen: picked, ticked: picked })
  const notes = ui.show('rallystages', 'notes', () => kit.button(plugins, 'second', { label: d.notes.text }).on('pointertap', () => { noted = !noted }))
  notes.position.set(d.notes.at[0], d.notes.at[1])
  notes.set({ chosen: noted })
  d.stages.forEach((s: { name: string }, i: number) => {
    const b = ui.show('rallystages', `stage.${i}`, () => kit.button(plugins, 'stage', { label: s.name, number: `${i + 1}` }).on('pointertap', () => store.set('rally.stage', i)))
    const [x, y] = kit.bank(plugins, 'stage', i, 'down')
    b.position.set(d.bank.at[0] + x, d.bank.at[1] + y)
    b.set({ chosen: i === at, ticked: store.get('rally.picked') === i })
  })
  const back = ui.show('rallystages', 'back', () => kit.button(plugins, 'quiet', { label: d.back.text }).on('pointertap', () => ui.dismiss('rallystages')))
  back.position.set(d.back.at[0], d.back.at[1])
  back.set({})

  const plate = ui.show('rallystages', 'name.plate', () => kit.plate(plugins, 'rally.plate.bright'))
  plate.position.set(d.name.plate.at[0], d.name.plate.at[1])
  plate.set([stage.plate, d.name.plate.height])
  const name = ui.show('rallystages', 'name', () => new Text({ text: '', style: ui.style('rally.stage') }))
  name.position.set(d.name.at[0], d.name.at[1])
  name.text = stage.name
  const under = ui.show('rallystages', 'facts.plate', () => kit.plate(plugins, 'rally.plate.dark'))
  under.position.set(d.facts.plate.at[0], d.facts.plate.at[1])
  under.set(d.facts.plate.size)
  const facts = ui.show('rallystages', 'facts', () => new Text({ text: '', style: ui.style('rally.fact') }))
  facts.position.set(d.facts.at[0], d.facts.at[1])
  facts.text = stage.facts
  if (!noted) return
  const sheet = ui.show('rallystages', 'told.plate', () => kit.plate(plugins, 'rally.plate.dark'))
  sheet.position.set(d.told.plate.at[0], d.told.plate.at[1])
  sheet.set(d.told.plate.size)
  const told = ui.show('rallystages', 'told', () => new Text({ text: '', style: ui.style('rally.told') }))
  told.position.set(d.told.at[0], d.told.at[1])
  told.text = stage.notes
}

export function remove() {}
