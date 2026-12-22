// One seat's keys and the lines that say what they did. Its definition (`assets/demo_postprocess3d.json`)
// lists `effects`, each `{ key, effect, label }`: `key` turns `effect`, a word of the scene's
// `world.postprocess3d.effects`, on and off. Nothing goes up the wire, since it is this page's picture
// alone. The `effects` panel has a line for each, `line` pixels apart: its key, its label and whether it is
// on, in the style of that name.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

type Line = { key: string; effect: string; label: string }

export function setup(row: Row, plugins: Plugins) {
  const lines = def(plugins.wire, row.kind).effects as Line[]
  const turn = (word: string) => () => {
    const effect = plugins.postprocess3d.effect(word)
    effect.on = !effect.on
  }
  plugins.player.bind({ press: Object.fromEntries(lines.map(l => [l.key, turn(l.effect)])) } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  const { ui, postprocess3d } = plugins
  const d = def(plugins.wire, row.kind)
  const across = Math.max(...d.effects.map((l: Line) => l.label.length))
  d.effects.forEach((l: Line, i: number) => {
    const style = postprocess3d.effect(l.effect).on ? 'on' : 'off'
    const text = ui.show('effects', `${l.effect} ${style}`, () => new ui.PIXI.Text({ text: `${l.key}  ${l.label.padEnd(across)}  ${style}`, style: ui.style(style) }))
    text.position.set(0, i * d.line)
  })
}

export function remove(plugins: Plugins) {
  plugins.player.unbind()
}
