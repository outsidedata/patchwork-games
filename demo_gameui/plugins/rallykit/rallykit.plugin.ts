// Stage Rally's kit: what the `stagerally` scene draws with, and all a game copies to look like it, with
// the `rally.` styles of the scene's `world.ui.styles` and the two `rally-` fonts of its catalogue. It
// makes things for `ui.show` to hold; it has no tick and keeps nothing.
//
// The skin. Everything is a flat plate leaning the way an italic does: its top edge stands `lean` of its
// height further right than its foot. `lean` is in the `rally.skin` style, with how a button answers.
//
// Buttons. Every button is one of the `rally.button.<kind>` styles, never a style of its own:
//   main     the one thing the screen is for, one to a screen, and the only blue on it
//   second   the other thing to do here
//   choice   one of a few, in a row
//   stage    one stage in the bank, with its number
//   quiet    going back
// `button(plugins, kind, { label, number? })` makes one, and `set({ label?, chosen?, ticked? })` is called
// on it every frame. At rest it is its `rest` fill and ink. While the player is on it, it stands `lift`
// pixels up in an `edge` over a plate `under` it, `drop` down. While it is pressed, by the pointer or for
// `hold` seconds by a key, it goes down onto that plate. While it is what is chosen, it is its `chosen`
// fill and ink, and `ticked` draws a tick at its right. Its place never changes, so a bank holds still.
// A bank is buttons of one kind: `bank(plugins, kind, i, way)` is where the i-th stands from the first, `[x, y]`,
// `across` or `down`, `rally.bank`'s `gap` between two, a bank going down stepping left along the lean.
//
// `plate(plugins, style)` is a plate to put words on, sized by `set(size)`. `photo(plugins, texture, size,
// edge?)` is a photograph filling a leaning box, in an edge `edge` wide. `backdrop(plugins, size)` is a
// photograph filling the screen: `set(texture, k)` shows `texture` over the one before it as far as `k`, 0
// to 1, in from the right behind a leaning edge.
import type * as PIXI from 'pixi.js'
import type { Plugins } from '#engine/browser.ts'

type Ink = { fill: string; ink: string }
type Kind = { size: [number, number]; inset: number; rest: Ink; chosen?: Ink; text: Record<string, unknown>; number?: { width: number; rest: Ink; chosen: Ink; text: Record<string, unknown> } }
type State = { label?: string; chosen?: boolean; ticked?: boolean }
export type Button = PIXI.Container & { set(s: State): void }

// The corners of a box `w` by `h` leaning right, its foot's left at (x, y + h).
const slant = (x: number, y: number, w: number, h: number, lean: number) => [x + lean * h, y, x + w + lean * h, y, x + w, y + h, x, y + h]

// A sprite scaled and placed to cover a box from its top left.
function cover(sprite: PIXI.Sprite, texture: PIXI.Texture, w: number, h: number) {
  const k = Math.max(w / texture.width, h / texture.height)
  sprite.texture = texture
  sprite.scale.set(k)
  sprite.position.set((w - texture.width * k) / 2, (h - texture.height * k) / 2)
}

export function rallykit() {
  return {
    bank(plugins: Plugins, kind: string, i: number, way: 'across' | 'down'): [number, number] {
      const { ui } = plugins
      const [w, h] = ui.style(`rally.button.${kind}`).size, { gap } = ui.style('rally.bank')
      const down = i * (h + gap)
      return way === 'across' ? [i * (w + gap), 0] : [-ui.style('rally.skin').lean * down, down]
    },

    button(plugins: Plugins, kind: string, o: { label: string; number?: string }): Button {
      const { ui } = plugins
      const { Container, Graphics, Rectangle, Text } = ui.PIXI as typeof PIXI
      const { lean, on: raised, hold, tick } = ui.style('rally.skin')
      const s = ui.style(`rally.button.${kind}`) as Kind
      const [w, h] = s.size, l = lean * h
      const b = new Container() as Button
      b.eventMode = 'static'
      b.cursor = 'pointer'
      b.interactiveChildren = false
      b.hitArea = new Rectangle(0, 0, w + l, h)
      const under = new Graphics().poly(slant(0, raised.drop, w, h, lean)).fill(raised.under)
      const face = new Container(), back = new Graphics(), mark = new Graphics()
      const label = new Text({ text: o.label, style: s.text, anchor: { x: 0, y: 0.5 } })
      label.position.set(s.inset + l / 2, h / 2)
      face.addChild(back, mark, label)
      const number = s.number && o.number ? new Text({ text: o.number, style: s.number.text, anchor: 0.5 }) : undefined
      if (number) {
        number.position.set((s.number!.width + l) / 2, h / 2)
        face.addChild(number)
      }
      b.addChild(under, face)
      let on = false, down = false, until = 0
      b.on('focus', () => { on = true }).on('blur', () => { on = false })
        .on('pointerdown', () => { down = true }).on('pointerup', () => { down = false }).on('pointerupoutside', () => { down = false })
        .on('pointertap', () => { until = performance.now() + hold * 1000 })
      b.set = ({ label: words, chosen = false, ticked = false }) => {
        const pressed = down || performance.now() < until
        under.visible = on || pressed
        face.position.y = pressed ? raised.drop : on ? -raised.lift : 0
        if (words !== undefined) label.text = words
        const ink = (chosen && s.chosen) || s.rest
        back.clear().poly(slant(0, 0, w, h, lean))
        if (on || pressed) back.stroke({ width: raised.edge * 2, color: raised.colour }).poly(slant(0, 0, w, h, lean))
        back.fill(ink.fill)
        label.style.fill = ink.ink
        mark.clear()
        if (ticked) {
          const x = w - tick.inset + l / 2, y = h / 2, r = tick.size
          mark.moveTo(x - r, y).lineTo(x - r * 0.3, y + r * 0.7).lineTo(x + r, y - r * 0.8).stroke({ width: tick.width, color: ink.ink })
        }
        if (number) {
          const n = chosen ? s.number!.chosen : s.number!.rest
          back.poly(slant(0, 0, s.number!.width, h, lean)).fill(n.fill)
          number.style.fill = n.ink
        }
      }
      b.set({})
      return b
    },

    plate(plugins: Plugins, style: string): PIXI.Graphics & { set(size: [number, number]): void } {
      const { ui } = plugins
      const { lean } = ui.style('rally.skin'), { fill } = ui.style(style)
      const g = new ui.PIXI.Graphics() as PIXI.Graphics & { set(size: [number, number]): void }
      g.set = ([w, h]) => { g.clear().poly(slant(0, 0, w, h, lean)).fill(fill) }
      return g
    },

    photo(plugins: Plugins, texture: PIXI.Texture, [w, h]: [number, number], edge = 0): PIXI.Container {
      const { ui } = plugins
      const { Container, Graphics, Sprite } = ui.PIXI as typeof PIXI
      const { lean, on: { colour } } = ui.style('rally.skin')
      const c = new Container(), sprite = new Sprite()
      const mask = new Graphics().poly(slant(0, 0, w, h, lean)).fill('#ffffff')
      cover(sprite, texture, w + lean * h, h)
      sprite.mask = mask
      c.addChild(new Graphics().poly(slant(0, 0, w, h, lean)).stroke({ width: edge * 2, color: colour }), sprite, mask)
      return c
    },

    backdrop(plugins: Plugins, [w, h]: [number, number]): PIXI.Container & { set(texture: PIXI.Texture, k: number): void } {
      const { ui } = plugins
      const { Container, Graphics, Sprite } = ui.PIXI as typeof PIXI
      const { lean } = ui.style('rally.skin')
      const c = new Container() as PIXI.Container & { set(texture: PIXI.Texture, k: number): void }
      const before = new Sprite(), after = new Sprite(), mask = new Graphics()
      after.mask = mask
      c.addChild(before, after, mask)
      let shown: PIXI.Texture | undefined
      c.set = (texture, k) => {
        if (texture !== shown) {
          cover(before, shown ?? texture, w, h)
          cover(after, texture, w, h)
          shown = texture
        }
        const across = w + lean * h
        mask.clear().poly(slant(w - k * across, 0, across, h, lean)).fill('#ffffff')
      }
      return c
    },
  }
}
