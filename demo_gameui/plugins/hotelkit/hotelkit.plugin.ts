// Grand Hotel's kit: what the `grandhotel` scene draws with, and all a game copies to look like it, with the
// `hotel.` styles of the scene's `world.ui.styles` and the three `hotel-` fonts of its catalogue. It makes
// things for `ui.show` to hold; it has no tick and keeps nothing.
//
// The skin. A pink wall over a band of green panelling, brass fittings, and photographs in arches. A button is
// a tag whose corners are cut inward in a quarter circle, with a fine line just inside its edge; the sizes of
// the cut, the line and the rest are in the `hotel.skin` style.
//
// Buttons. Every button is one of the `hotel.button.<kind>` styles, never a style of its own:
//   main     the one thing the screen is for, one to a screen, and the only brass one on it
//   second   the other thing to do here
//   choice   one of a few, in a row
//   plaque   the name under a picture
//   quiet    going back: words alone
// `button(plugins, kind, label)` makes one, and `set({ label?, chosen? })` is called on it every frame. Each
// look of a kind is `{ fill?, line?, ink }`: at rest its `rest`; while the player is on it its `on`, with a
// diamond either side of the words; while it is pressed, by the pointer or for `hold` seconds by a key, its
// `pressed`, drawn `shrink` times its size about its middle; and while it is what is chosen, its `chosen`. A
// kind with no `fill` is words alone, with a line under them while the player is on it. Its place never
// changes, so a bank holds still. A bank is buttons of one kind in a row: `bank(plugins, kind, i)` is how
// far across the i-th stands from the first, `hotel.bank`'s `gap` between two.
//
// `arch(plugins, size)` is a photograph in an arch, in a brass frame: `set(texture, k)` shows `texture` over
// the one before it as far as `k`, 0 to 1. `room(plugins, size, foot)` is the wall and the panelling, whose top
// is `foot` down, a fine line round each of its `boxes`, `[x, width]`. `tag(plugins, number)` is the key tag of a room, hanging from its own origin.
import type * as PIXI from 'pixi.js'
import type { Plugins } from '#engine/browser.ts'

type Look = { fill?: string; line?: string; ink: string }
type Kind = { size: [number, number]; rest: Look; on: Look; pressed: Look; chosen?: Look; text: Record<string, unknown> }
export type Button = PIXI.Container & { set(s: { label?: string; chosen?: boolean }): void }
export type Arch = PIXI.Container & { set(texture: PIXI.Texture, k: number): void }

// A box with its corners cut inward in quarter circles of radius `r`, drawn on `g`.
const tagged = (g: PIXI.Graphics, x: number, y: number, w: number, h: number, r: number) => g
  .moveTo(x + r, y).lineTo(x + w - r, y).arc(x + w, y, r, Math.PI, Math.PI / 2, true)
  .lineTo(x + w, y + h - r).arc(x + w, y + h, r, -Math.PI / 2, Math.PI, true)
  .lineTo(x + r, y + h).arc(x, y + h, r, 0, -Math.PI / 2, true)
  .lineTo(x, y + r).arc(x, y, r, Math.PI / 2, 0, true).closePath()

// An arch: straight sides and half a circle on top, `by` bigger all round than a box `w` by `h`.
const arched = (g: PIXI.Graphics, w: number, h: number, by: number) => g
  .moveTo(-by, h + by).lineTo(-by, w / 2).arc(w / 2, w / 2, w / 2 + by, Math.PI, 0).lineTo(w + by, h + by).closePath()

const diamond = (x: number, y: number, r: number) => [x, y - r, x + r, y, x, y + r, x - r, y]

export function hotelkit() {
  return {
    bank(plugins: Plugins, kind: string, i: number): number {
      const { ui } = plugins
      return i * (ui.style(`hotel.button.${kind}`).size[0] + ui.style('hotel.bank').gap)
    },

    button(plugins: Plugins, kind: string, words: string): Button {
      const { ui } = plugins
      const { Container, Graphics, Rectangle, Text } = ui.PIXI as typeof PIXI
      const skin = ui.style('hotel.skin')
      const s = ui.style(`hotel.button.${kind}`) as Kind
      const [w, h] = s.size
      const b = new Container() as Button
      b.eventMode = 'static'
      b.cursor = 'pointer'
      b.interactiveChildren = false
      b.hitArea = new Rectangle(0, 0, w, h)
      const face = new Container({ pivot: { x: w / 2, y: h / 2 }, position: { x: w / 2, y: h / 2 } })
      const back = new Graphics(), label = new Text({ text: words, style: s.text, anchor: 0.5 })
      label.position.set(w / 2, h / 2 + skin.drop)
      face.addChild(back, label)
      b.addChild(face)
      let on = false, down = false, until = 0
      b.on('focus', () => { on = true }).on('blur', () => { on = false })
        .on('pointerdown', () => { down = true }).on('pointerup', () => { down = false }).on('pointerupoutside', () => { down = false })
        .on('pointertap', () => { until = performance.now() + skin.hold * 1000 })
      b.set = ({ label: said, chosen = false }) => {
        const pressed = down || performance.now() < until
        const look = pressed ? s.pressed : chosen && s.chosen ? s.chosen : on ? s.on : s.rest
        if (said !== undefined) label.text = said
        face.scale.set(pressed ? skin.shrink : 1)
        label.style.fill = look.ink
        back.clear()
        if (look.fill) {
          tagged(back, 0, 0, w, h, skin.cut).fill(look.fill)
          tagged(back, skin.inset, skin.inset, w - 2 * skin.inset, h - 2 * skin.inset, skin.cut).stroke({ width: skin.line, color: look.line })
          if (on) for (const x of [skin.diamond.at, w - skin.diamond.at]) back.poly(diamond(x, h / 2, skin.diamond.size)).fill(look.ink)
        } else if (on && !pressed) back.moveTo(skin.under.inset, h - skin.under.up).lineTo(w - skin.under.inset, h - skin.under.up).stroke({ width: skin.under.width, color: look.ink })
      }
      b.set({})
      return b
    },

    arch(plugins: Plugins, [w, h]: [number, number]): Arch {
      const { ui } = plugins
      const { Container, Graphics, Sprite } = ui.PIXI as typeof PIXI
      const { frame } = ui.style('hotel.skin')
      const c = new Container() as Arch
      const before = new Sprite(), after = new Sprite(), photos = new Container()
      const mask = arched(new Graphics(), w, h, 0).fill('#ffffff')
      photos.addChild(before, after)
      photos.mask = mask
      const edge = new Graphics()
      for (const { by, colour } of frame) arched(edge, w, h, by).fill(colour)
      c.addChild(edge, photos, mask)
      const cover = (sprite: PIXI.Sprite, texture: PIXI.Texture) => {
        const k = Math.max(w / texture.width, h / texture.height)
        sprite.texture = texture
        sprite.scale.set(k)
        sprite.position.set((w - texture.width * k) / 2, (h - texture.height * k) / 2)
      }
      let shown: PIXI.Texture | undefined
      c.set = (texture, k) => {
        if (texture !== shown) {
          cover(before, shown ?? texture)
          cover(after, texture)
          shown = texture
        }
        after.alpha = k
      }
      return c
    },

    room(plugins: Plugins, [w, h]: [number, number], foot: number): PIXI.Graphics {
      const { ui } = plugins
      const { wall, panel } = ui.style('hotel.room')
      const g = new ui.PIXI.Graphics() as PIXI.Graphics
      g.rect(0, 0, w, foot).fill(wall).rect(0, foot, w, h - foot).fill(panel.fill).rect(0, foot, w, panel.rule.height).fill(panel.rule.fill)
      const top = foot + panel.rule.height + panel.gap
      for (const [x, across] of panel.boxes) g.rect(x, top, across, h - panel.gap - top).stroke(panel.line)
      return g
    },

    tag(plugins: Plugins, number: string): PIXI.Container {
      const { ui } = plugins
      const { Container, Graphics, Text } = ui.PIXI as typeof PIXI
      const s = ui.style('hotel.tag'), [w, h] = s.size
      const c = new Container()
      const plate = tagged(new Graphics(), -w / 2, s.cord, w, h, s.cut).fill(s.fill)
      tagged(plate, -w / 2 + s.inset, s.cord + s.inset, w - 2 * s.inset, h - 2 * s.inset, s.cut).stroke(s.line)
      const said = new Text({ text: number, style: s.text, anchor: 0.5 })
      said.position.set(0, s.cord + h / 2 + s.drop)
      c.addChild(new Graphics().moveTo(0, 0).lineTo(0, s.cord + s.inset).stroke(s.string).circle(0, 0, s.pin).fill(s.string.color), plate, said)
      return c
    },
  }
}
