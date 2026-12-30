// One seat's keys and the lines that say what they did. Its definition (`assets/demo_postprocess3d.json`)
// lists `effects`, each `{ key, effect, label }`: `key` turns `effect`, a word of the scene's
// `world.postprocess3d.effects`, on and off. Nothing goes up the wire, since it is this page's picture
// alone. An entry with `looks`, `{ key, label, names }`, is the LUT's: `key` goes to the next of its looks,
// round to the first after the last, and `names` is each look's name in the catalogue and the words shown for
// it. The `effects` panel has a line for each, `line` pixels apart: its key, its label, the look it is drawn
// with and whether it is on, in the style of that name; and under the LUT's, the key of the next look.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

type Looks = { key: string; label: string; names: Record<string, string> }
type Line = { key: string; effect: string; label: string; looks?: Looks }

// Every label a line may show: its own, or one for each of its looks.
const labels = (l: Line) => (l.looks ? Object.values(l.looks.names).map(name => `${l.label}: ${name}`) : [l.label])

export function setup(row: Row, plugins: Plugins) {
  const lines = def(plugins.wire, row.kind).effects as Line[]
  const turn = (word: string) => () => {
    const effect = plugins.postprocess3d.effect(word)
    effect.on = !effect.on
  }
  const next = (word: string, looks: Looks) => () => {
    const effect = plugins.postprocess3d.effect(word), names = Object.keys(looks.names)
    effect.look = names[(names.indexOf(effect.look) + 1) % names.length]
  }
  plugins.player.bind({
    press: Object.fromEntries(lines.flatMap(l => [[l.key, turn(l.effect)], ...(l.looks ? [[l.looks.key, next(l.effect, l.looks)]] : [])])),
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  const { ui, postprocess3d } = plugins
  const d = def(plugins.wire, row.kind)
  const across = Math.max(...d.effects.flatMap(labels).map((label: string) => label.length))
  const shown = (d.effects as Line[]).flatMap(l => {
    const effect = postprocess3d.effect(l.effect), style = effect.on ? 'on' : 'off'
    const label = l.looks ? `${l.label}: ${l.looks.names[effect.look]}` : l.label
    return [{ style, words: `${l.key}  ${label.padEnd(across)}  ${style}` }, ...(l.looks ? [{ style, words: `${l.looks.key}  ${l.looks.label}` }] : [])]
  })
  shown.forEach(({ style, words }, i) => {
    const text = ui.show('effects', `${words} ${style}`, () => new ui.PIXI.Text({ text: words, style: ui.style(style) }))
    text.position.set(0, i * d.line)
  })
}

export function remove(plugins: Plugins) {
  plugins.player.unbind()
}
