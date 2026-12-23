// One seat's `player` row (`player.sim.ts`). Its body and its wand are motion3d's to draw and its spells spell3d's, for every
// seat's row. For the seat's own row, the one that is `mine`, its keys and mouse, the camera, the reticle and the list of its
// controls. Every key is the player's definition's `keys`, each a list of the keys of the keyboard and the mouse that do it
// (the player plugin's names), and each names the act of the same name:
//   stick       the way to walk, left, right, forward and back
//   fast        held to run
//   jump, roll  each pressed
//   spells      `{ <spell>: keys }`, each pressed, sent as `cast` with the spell. A mouse button is heard only while the page
//               holds the pointer lock, so the click that takes the lock casts nothing
// A click takes the pointer lock, and the mouse then sends `look` with its pixels times `sens`, right turning the view right
// and down tilting it down; the wheel sends `zoom` with the pixels it turned. chasecamera3d follows the row.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds, Input } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let ours = false

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  const k = def(plugins.wire, row.kind), keys = k.keys
  const press: Record<string, Input> = {}
  const button = (list: string[], input: Input) => { for (const key of list) press[key] = input }
  button(keys.jump, ['jump'])
  button(keys.roll, ['roll'])
  for (const [spell, list] of Object.entries(keys.spells as Record<string, string[]>)) button(list, ['cast', spell])
  // chasecamera3d looks along (sin yaw, cos yaw), so a larger yaw turns the view left: right on the mouse is less yaw.
  // A larger pitch lifts the camera over the row and looks down.
  plugins.player.bind({
    stick: [{ keys: keys.stick, send: (x, y) => ['stick', x, y] }],
    hold: [{ keys: keys.fast, send: v => ['fast', v] }],
    press,
    pointer: (dx, dy) => ['look', -dx * k.sens, dy * k.sens],
    wheel: dy => ['zoom', dy],
    locked: Object.keys(press).filter(key => key.startsWith('Mouse')),
  } satisfies Binds)
  plugins.chasecamera3d.follow(row.id)
}

// Every frame: the reticle, a dot of the definition's `reticle` in the middle of the screen, and the seat's controls, on the
// `controls` panel, a line per entry of `controls.lines`, `step` pixels apart down from `first`, its key in the `key` style
// and, `text` pixels on, what it does in `does`.
export function tick(row: Row, plugins: Plugins) {
  if (!ours) return
  const { ui } = plugins, { controls: c, reticle } = def(plugins.wire, row.kind)
  ui.show('reticle', 'dot', () => new (ui.PIXI as typeof PIXI).Graphics().circle(20, 20, reticle.size).fill(reticle.colour).stroke({ color: 0, width: 1 }))
  c.lines.forEach((line: { key: string; text: string }, i: number) => {
    for (const [style, text, x] of [['key', line.key, 0], ['does', line.text, c.text]] as const) {
      const t = ui.show('controls', `${style}.${i}`, () => new ui.PIXI.Text({ text: '', style: ui.style(style) }))
      t.position.set(c.first[0] + x, c.first[1] + i * c.step)
      t.text = text
    }
  })
}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
