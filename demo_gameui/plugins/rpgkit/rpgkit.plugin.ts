// The role-playing kit: what the four role-playing designs draw with (`hearthguard`, `ashenvigil`, `azurepromise`
// and `perihelion`), and with their five screens all a game copies to have one. The kit and the screens are the same in
// all four. Everything that makes one look like itself is its scene's `rpg.` styles, its definitions and its pictures.
// It makes things for `ui.show` to hold; it has no tick and keeps nothing.
//
// A shape, wherever a style gives one, is `{ radius }`, `{ cut: [tl, tr, br, bl] }`, each corner cut off by that many
// pixels, or nothing, a plain box.
//
// `panel(plugins, style, size)` is a panel of a `rpg.panel.<style>`, each part drawn if it is given: `shade` `{ at, color,
// alpha }`, `fill` `{ color, alpha }`, `texture` `{ picture, alpha, tint, scale }`, repeated over it, `lines`, each
// `{ in, width, color, alpha }`, a line round it `in` pixels inside its edge, `brackets` `{ size, width, color }`, and
// `corner` `{ picture, size, out }`, a picture of the top left corner's fitting, turned over for the other three.
//
// Buttons. Every button is one of the `rpg.button.<kind>` styles, never a style of its own:
//   main     the one thing the screen is for, one to a screen, in a colour nothing else on it has
//   second   the other thing to do here
//   quiet    going back
//   tab      one of the screens
//   save     one saved game, with its picture
//   tile     one thing in the bag
//   slot     one place on the body for a thing
//   node     one skill
//   reply    one thing to say
//   quest    one quest
// `button(plugins, kind)` makes one, and `set({ label?, note?, picture?, count?, tone?, chosen?, held?, off? })` is
// called on it every frame. Its style gives `size`, `shape`, its looks and where its parts stand: `label`, `note` and
// `count`, `{ at, anchor, ...a text style }`, a `note` that is `empty` shown only where there is no picture, and `picture`, `{ at, size, tint? }`. A look is `{ fill, alpha, ink,
// line }`: `rest`; `on`, over it while the player is on it, coming in over `rpg.skin`'s `rise`
// seconds, but for one that is chosen, which only lightens; `pressed`, by
// the pointer or for `hold` seconds by a key; `chosen`; and `off`, for one that can't be used yet. A look that is left
// out is `rest`. `marks` come in with `on`, each one of:
//   { kind: 'smear', color, alpha }          a light across it that dies away to either side
//   { kind: 'bar', width, color }            a bar down its left edge
//   { kind: 'edge', width, color, out }      a line round it, `out` pixels off it
//   { kind: 'brackets', size, width, color, out }  its four corners, closing in on it
//   { kind: 'ends', size, color, in }        a diamond at either end
// `held` is the one the screen is telling about: its style's `held` is a mark that stays. `tone` is the name of one of
// `rpg.tones`, how rare a thing is, shown as the style's `tone`: 'edge', 'foot' or 'wash'. Its place never changes.
//
// `spot(d, i)` is where the i-th of a bank stands: the i-th of its `spots`, or `across` of them to a row from `at`,
// `step` apart. `bar(plugins, style, size)` fills to `set(k)`, 0 to 1. `check(plugins, style)` is a box to tick:
// `set(done)`. `words(plugins, style, anchor?)` is a Text in a `rpg.<style>`.
//
// `dress(plugins, panel, list, as?)` shows what never changes on a screen, in order, under the name `as`, each one of:
//   { picture, at, size, anchor?, shape?, alpha?, tint?, flip?, top?, sway? }  filling `size`, cut about its middle or
//     from its `top`, or, when `size` is [0, h], the whole of it `h` high
//   { panel, at, size }
//   { words, style, at, anchor? }
//   { fade: 'left' | 'right' | 'top' | 'bottom', at, size, color, alpha }  dark at that side, dying away
//   { line: [x, y, x, y, ...], width, color, alpha, dot? }
// `ready(plugins)` is whether every picture of the scene's catalogue is in, before which a screen shows nothing.
// `tabs(plugins, panel)` is the way between the screens and back to the title, as the definition `rpgtabs` lays it.
import type * as PIXI from 'pixi.js'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

type Shape = { radius?: number; cut?: [number, number, number, number] }
type Line = { width: number; color: string; alpha?: number }
type Look = { fill?: string; alpha?: number; ink?: string; line?: Line }
type Mark = { kind: 'smear' | 'bar' | 'edge' | 'brackets' | 'ends'; color: string; alpha?: number; width?: number; size?: number; out?: number; in?: number }
type Part = { at: [number, number]; anchor?: [number, number]; empty?: boolean } & Record<string, unknown>
type Kind = {
  size: [number, number]; shape?: Shape; marks?: Mark[]; held?: Mark; tone?: 'edge' | 'foot' | 'wash'
  rest: Look; on?: Look; pressed?: Look; chosen?: Look; off?: Look
  label?: Part; note?: Part; count?: Part; picture?: { at: [number, number]; size: number; tint?: boolean; off?: number }
}
export type State = { label?: string; note?: string; picture?: string; count?: string; tone?: string; chosen?: boolean; held?: boolean; off?: boolean }
export type Button = PIXI.Container & { set(s: State): void }
export type Bank = { at?: [number, number]; step?: [number, number]; across?: number; spots?: [number, number][] }
type Dressing = {
  picture?: string; panel?: string; words?: string; fade?: 'left' | 'right' | 'top' | 'bottom'; line?: number[]
  at: [number, number]; size: [number, number]; anchor?: [number, number]; style: string; shape?: Shape
  alpha?: number; tint?: string; flip?: boolean; top?: boolean; sway?: number; color: string; width: number; dot?: number
}

const STRIPS = 48 // how many strips a fade is drawn in

const outline = (g: PIXI.Graphics, x: number, y: number, w: number, h: number, s: Shape = {}) => {
  if (s.radius) return g.roundRect(x, y, w, h, Math.min(s.radius, w / 2, h / 2))
  if (!s.cut) return g.rect(x, y, w, h)
  const [a, b, c, d] = s.cut
  return g.poly([x + a, y, x + w - b, y, x + w, y + b, x + w, y + h - c, x + w - c, y + h, x + d, y + h, x, y + h - d, x, y + a])
}

const corners = (g: PIXI.Graphics, w: number, h: number, n: number, out: number) => {
  for (const [x, y, dx, dy] of [[-out, -out, 1, 1], [w + out, -out, -1, 1], [w + out, h + out, -1, -1], [-out, h + out, 1, -1]]) g.moveTo(x + n * dx, y).lineTo(x, y).lineTo(x, y + n * dy)
  return g
}

// The shape of a box `w` wide, for a line `out` pixels off it all round.
const grown = (s: Shape | undefined, w: number, out: number): Shape | undefined => (s?.radius
  ? { radius: s.radius + out }
  : s?.cut && { cut: s.cut.map(c => c * (w + 2 * out) / w) as Shape['cut'] })

// A mark, as far in as `k`, 0 to 1.
const marked = (g: PIXI.Graphics, m: Mark, w: number, h: number, shape: Shape | undefined, k: number) => {
  const alpha = (m.alpha ?? 1) * k
  if (m.kind === 'bar') g.rect(0, 0, m.width!, h).fill({ color: m.color, alpha })
  if (m.kind === 'edge') outline(g, -m.out!, -m.out!, w + 2 * m.out!, h + 2 * m.out!, grown(shape, w, m.out!)).stroke({ width: m.width, color: m.color, alpha })
  if (m.kind === 'brackets') corners(g, w, h, m.size!, m.out! + (1 - k) * m.size!).stroke({ width: m.width, color: m.color, alpha })
  if (m.kind === 'ends') for (const x of [m.in!, w - m.in!]) g.poly([x, h / 2 - m.size!, x + m.size!, h / 2, x, h / 2 + m.size!, x - m.size!, h / 2]).fill({ color: m.color, alpha })
  if (m.kind === 'smear') for (let i = 0; i < STRIPS; i++) {
    const far = Math.abs((i + 0.5) / STRIPS * 2 - 1)
    g.rect(w * i / STRIPS, 0, w / STRIPS, h).fill({ color: m.color, alpha: alpha * (1 - far * far) ** 2 })
  }
}

export function rpgkit() {
  const kit = {
    ready(plugins: Plugins): boolean {
      const { loader, wire } = plugins
      return Object.entries(wire.scene.world!.loader.assets as Record<string, { type: string }>).every(([name, a]) => a.type !== 'texture' || loader.get(name))
    },

    spot(d: Bank, i: number): [number, number] {
      if (d.spots) return d.spots[i]
      return [d.at![0] + (i % d.across!) * d.step![0], d.at![1] + Math.floor(i / d.across!) * d.step![1]]
    },

    words(plugins: Plugins, style: string, anchor: [number, number] = [0, 0]): PIXI.Text {
      const { ui } = plugins
      return new ui.PIXI.Text({ text: '', style: ui.style(`rpg.${style}`), anchor: { x: anchor[0], y: anchor[1] } })
    },

    panel(plugins: Plugins, style: string, [w, h]: [number, number]): PIXI.Container {
      const { ui, loader } = plugins
      const { Container, Graphics, Sprite, TilingSprite } = ui.PIXI as typeof PIXI
      const s = ui.style(`rpg.panel.${style}`)
      const c = new Container()
      if (s.shade) c.addChild(outline(new Graphics(), s.shade.at[0], s.shade.at[1], w, h, s.shape).fill({ color: s.shade.color, alpha: s.shade.alpha }))
      if (s.fill) c.addChild(outline(new Graphics(), 0, 0, w, h, s.shape).fill(s.fill))
      if (s.texture) {
        const t = new TilingSprite({ texture: loader.get(s.texture.picture), width: w, height: h, tileScale: { x: s.texture.scale, y: s.texture.scale }, alpha: s.texture.alpha, tint: s.texture.tint })
        const mask = outline(new Graphics(), 0, 0, w, h, s.shape).fill('#ffffff')
        t.mask = mask
        c.addChild(t, mask)
      }
      const g = new Graphics()
      for (const l of s.lines ?? []) outline(g, l.in, l.in, w - 2 * l.in, h - 2 * l.in, s.shape).stroke({ width: l.width, color: l.color, alpha: l.alpha ?? 1 })
      if (s.brackets) corners(g, w, h, s.brackets.size, 0).stroke({ width: s.brackets.width, color: s.brackets.color })
      c.addChild(g)
      if (s.corner) for (const [x, y, dx, dy] of [[0, 0, 1, 1], [w, 0, -1, 1], [w, h, -1, -1], [0, h, 1, -1]]) {
        const p = new Sprite(loader.get(s.corner.picture)), k = s.corner.size / Math.max(p.texture.width, p.texture.height)
        p.scale.set(k * dx, k * dy)
        p.position.set(x - s.corner.out * dx, y - s.corner.out * dy)
        c.addChild(p)
      }
      return c
    },

    button(plugins: Plugins, kind: string): Button {
      const { ui, loader } = plugins
      const { Container, Graphics, Rectangle, Sprite, Text } = ui.PIXI as typeof PIXI
      const { rise, hold } = ui.style('rpg.skin'), tones = ui.style('rpg.tones')
      const s = ui.style(`rpg.button.${kind}`) as Kind, [w, h] = s.size
      const b = new Container() as Button
      b.eventMode = 'static'
      b.cursor = 'pointer'
      b.interactiveChildren = false
      b.hitArea = new Rectangle(0, 0, w, h)
      const back = new Graphics(), front = new Graphics(), picture = s.picture && new Sprite({ anchor: 0.5 })
      const part = (p?: Part) => {
        if (!p) return
        const { at, anchor = [0, 0.5], empty: _, ...style } = p
        const t = new Text({ text: '', style, anchor: { x: anchor[0], y: anchor[1] } })
        t.position.set(at[0], at[1])
        return t
      }
      const label = part(s.label), note = part(s.note), count = part(s.count)
      b.addChild(back)
      if (picture) {
        picture.position.set(s.picture!.at[0], s.picture!.at[1])
        b.addChild(picture)
      }
      b.addChild(front)
      for (const t of [label, note, count]) if (t) b.addChild(t)
      let on = false, down = false, until = 0, k = 0, then = performance.now(), drawn = ''
      b.on('focus', () => { on = true }).on('blur', () => { on = false })
        .on('pointerdown', () => { down = true }).on('pointerup', () => { down = false }).on('pointerupoutside', () => { down = false })
        .on('pointertap', () => { until = performance.now() + hold * 1000 })
      b.set = o => {
        const now = performance.now(), pressed = down || now < until
        k = Math.max(0, Math.min(1, k + (on ? 1 : -1) * (now - then) / 1000 / rise))
        then = now
        // Nothing is drawn again while nothing of it has changed.
        const is = JSON.stringify([o, k, pressed])
        if (is === drawn) return
        drawn = is
        const look = (o.off && s.off) || (pressed && s.pressed) || (o.chosen && s.chosen) || s.rest
        back.clear()
        front.clear()
        if (look.fill) outline(back, 0, 0, w, h, s.shape).fill({ color: look.fill, alpha: look.alpha ?? 1 })
        const over = !pressed && !o.off && !(o.chosen && s.chosen) ? s.on : undefined
        if (over?.fill && k) outline(back, 0, 0, w, h, s.shape).fill({ color: over.fill, alpha: (over.alpha ?? 1) * k })
        // One that is chosen keeps its own look, a little lighter.
        if (k && !over && !o.off && look.fill) outline(back, 0, 0, w, h, s.shape).fill({ color: '#ffffff', alpha: 0.12 * k })
        const tone = o.tone && tones[o.tone]
        if (tone && s.tone === 'wash') outline(back, 0, 0, w, h, s.shape).fill({ color: tone, alpha: 0.28 })
        if (tone && s.tone === 'foot') back.rect(0, h - 4, w, 4).fill(tone)
        const l = tone && s.tone === 'edge' ? { width: 2, color: tone } : (over?.line && k > 0.5 ? over.line : look.line)
        if (l) outline(front, l.width / 2, l.width / 2, w - l.width, h - l.width, s.shape).stroke(l)
        if (k) for (const m of s.marks ?? []) marked(m.kind === 'smear' ? back : front, m, w, h, s.shape, k)
        if (o.held && s.held) marked(s.held.kind === 'smear' ? back : front, s.held, w, h, s.shape, 1)
        const ink = (k > 0.5 && over?.ink ? over.ink : look.ink) ?? s.rest.ink
        for (const [t, words] of [[label, o.label], [note, o.note], [count, o.count]] as const) {
          if (!t) continue
          t.text = words ?? ''
          t.visible = t !== note || !s.note!.empty || !o.picture
          if (ink && t !== count) t.style.fill = ink
        }
        if (picture) {
          const texture = o.picture && loader.get(o.picture)
          picture.visible = !!texture
          if (texture) {
            picture.texture = texture
            picture.scale.set(s.picture!.size / Math.max(texture.width, texture.height))
            picture.alpha = o.off ? s.picture!.off ?? 1 : 1
            if (s.picture!.tint && ink) picture.tint = ink
          }
        }
      }
      return b
    },

    bar(plugins: Plugins, style: string, [w, h]: [number, number]): PIXI.Graphics & { set(k: number): void } {
      const { ui } = plugins
      const s = ui.style(`rpg.bar.${style}`)
      const g = new ui.PIXI.Graphics() as PIXI.Graphics & { set(k: number): void }
      g.set = k => {
        outline(g.clear(), 0, 0, w, h, s.shape).fill(s.track)
        if (k > 0) outline(g, 0, 0, Math.max(h, w * Math.min(1, k)), h, s.shape).fill(s.fill)
      }
      return g
    },

    check(plugins: Plugins, style: string): PIXI.Graphics & { set(done: boolean): void } {
      const { ui } = plugins
      const s = ui.style(`rpg.tick.${style}`), n = s.size
      const g = new ui.PIXI.Graphics() as PIXI.Graphics & { set(done: boolean): void }
      g.set = done => {
        outline(g.clear(), 0, 0, n, n, s.shape).stroke(s.line)
        if (done) g.moveTo(n * 0.2, n * 0.5).lineTo(n * 0.42, n * 0.74).lineTo(n * 0.84, n * 0.2).stroke(s.mark)
      }
      return g
    },

    picture(plugins: Plugins, o: Pick<Dressing, 'size'> & Partial<Pick<Dressing, 'anchor' | 'shape' | 'flip' | 'top' | 'tint'>>): PIXI.Container & { set(name: string): void } {
      const { ui, loader } = plugins
      const { Container, Graphics, Sprite } = ui.PIXI as typeof PIXI
      const c = new Container() as PIXI.Container & { set(name: string): void }
      const it = new Sprite(), [w, h] = o.size, [ax, ay] = o.anchor ?? [0, 0]
      if (o.tint) it.tint = o.tint
      c.addChild(it)
      if (w) {
        const mask = outline(new Graphics(), 0, 0, w, h, o.shape).fill('#ffffff')
        it.mask = mask
        c.addChild(mask)
      }
      c.set = name => {
        const t = loader.get(name)
        if (!t || it.texture === t) return
        const k = w ? Math.max(w / t.width, h / t.height) : h / t.height
        it.texture = t
        it.scale.set(o.flip ? -k : k, k)
        it.position.set((w ? (w - t.width * k) / 2 : 0) + (o.flip ? t.width * k : 0), w && !o.top ? (h - t.height * k) / 2 : 0)
        c.pivot.set(ax * (w || t.width * k), ay * h)
      }
      return c
    },

    dress(plugins: Plugins, panel: string, list: Dressing[], as = 'dress') {
      const { ui } = plugins
      const { Graphics } = ui.PIXI as typeof PIXI
      list.forEach((o, i) => {
        const key = `${as}.${i}`
        if (o.picture) {
          const p = ui.show(panel, key, () => {
            const made = kit.picture(plugins, o)
            made.set(o.picture!)
            made.alpha = o.alpha ?? 1
            return made
          })
          const [x, y] = o.at
          p.position.set(x, y + (o.sway ?? 0) * Math.sin(performance.now() / 1400))
        } else if (o.panel) ui.show(panel, key, () => kit.panel(plugins, o.panel!, o.size)).position.set(o.at[0], o.at[1])
        else if (o.words) {
          const t = ui.show(panel, key, () => kit.words(plugins, o.style, o.anchor))
          t.position.set(o.at[0], o.at[1])
          t.text = o.words
        } else if (o.fade) ui.show(panel, key, () => {
          const g = new Graphics(), [w, h] = o.size, across = o.fade === 'left' || o.fade === 'right'
          for (let n = 0; n < STRIPS; n++) {
            const k = (n + 0.5) / STRIPS, near = o.fade === 'left' || o.fade === 'top' ? 1 - k : k
            const alpha = (o.alpha ?? 1) * near * near * (3 - 2 * near)
            if (across) g.rect(w * n / STRIPS, 0, w / STRIPS, h).fill({ color: o.color, alpha })
            else g.rect(0, h * n / STRIPS, w, h / STRIPS).fill({ color: o.color, alpha })
          }
          return g
        }).position.set(o.at[0], o.at[1])
        else if (o.line) ui.show(panel, key, () => {
          const g = new Graphics(), p = o.line!
          g.moveTo(p[0], p[1])
          for (let n = 2; n < p.length; n += 2) g.lineTo(p[n], p[n + 1])
          g.stroke({ width: o.width, color: o.color, alpha: o.alpha ?? 1 })
          if (o.dot) g.circle(p[p.length - 2], p[p.length - 1], o.dot).fill({ color: o.color, alpha: o.alpha ?? 1 })
          return g
        })
      })
    },

    tabs(plugins: Plugins, panel: string) {
      const { ui } = plugins
      const d = def(plugins.wire, 'rpgtabs')
      d.screens.forEach((s: { panel: string; text: string }, i: number) => {
        const tab = ui.show(panel, `tab.${i}`, () => kit.button(plugins, 'tab').on('pointertap', () => ui.open(s.panel)))
        const [x, y] = kit.spot(d, i)
        tab.position.set(x, y)
        tab.set({ label: s.text, chosen: s.panel === panel })
      })
      const back = ui.show(panel, 'back', () => kit.button(plugins, 'quiet').on('pointertap', () => ui.dismiss(panel)))
      back.position.set(d.back.at[0], d.back.at[1])
      back.set({ label: d.back.text })
    },
  }
  return kit
}
