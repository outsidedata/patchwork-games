// The keypad's browser half, loaded by `shipped` (`world.shipped.plugins`). For the seat's own row, while closeup3d's
// use is `open` and the row carries `keypad`: in closeup3d's box (`box`, which the vault draws see-through), the
// safe's steel keypad, every number of it the safe's definition's `keypad`:
//   the plate   `plate.width` wide and as tall as what it holds, `pad` [across, down] in, its corners `plate.radius`,
//               a gradient of `plate.stops` from its top left to its bottom right, a lit `edge`, a brushed `grain`,
//               a shadow under it, and a screw in each corner (`plate.screw`).
//   the title   `words.title` in the ui style `styles.title`, and at the right two lamps (`lamps`): the red lit while
//               the safe is shut, the green once it is open.
//   the readout `lcd`: a dark well `lcd.height` tall, `lcd.bezel` round a glass of `lcd.stops`, on it in `styles.lcd`
//               the keys put in and an `lcd.slot` for each still to come, or `words.wrong` (filled out with
//               `words.wrongFill`) while the row's `said` is `'wrong'`, or `words.open` once the safe is open; at its
//               right, in `styles.status`, how many are in of the code's, `words.wrongStatus` or `words.openStatus`.
//   the keys    `keys`, `columns` to a row, `gap` apart, each `key.size`, its corners `key.radius`: a face of its
//               `faces` gradient on a `key.lip` it sinks `key.depth` into while pressed, its `label` in `styles.label`
//               and its `letters` under it in `styles.letters`, and a `key.rim` round it while the ui has it focused
//               (arrows move the focus, Enter presses). Tapped, it sends its `act`, with its `arg` when it has one.
// And on the ui panel `keypadHint`, `hint` in `styles.hint`, its bottom right corner on the panel's.
import type { Plugins } from '#engine/browser.ts'
import { possessed } from '#addons/player/player.addon.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { box } from '#plugins/closeup3d/closeup3d.plugin.ts'
import type { Keypad } from './keypad.closeup3d.ts'

type Key = { label: string; letters?: string; act: string; arg?: number; face: string }

// How long a key tapped by the keyboard stays sunk, in milliseconds: long enough to be seen.
const SUNK = 90

export function keypad() {
  return {
    tick(plugins: Plugins) {
      const row = possessed(plugins.wire.rows)
      const open = row?.data.closeup3d?.open
      const pad = row?.data.keypad as Keypad | null | undefined
      if (!row || open?.phase !== 'open' || !pad) return
      const thing = plugins.wire.rows.find(r => r.id === open.thing)
      if (!thing) return
      const code = String(def(plugins.wire, thing.kind).code)
      const k = def(plugins.wire, thing.kind).keypad
      const ui = plugins.ui
      const { PIXI } = ui
      const grad = (stops: [number, string][], start: { x: number; y: number }, end: { x: number; y: number }) =>
        new PIXI.FillGradient({ type: 'linear', start, end, textureSpace: 'local', colorStops: stops.map(([offset, color]) => ({ offset, color })) })
      const down = { x: 0, y: 0 }, below = { x: 0, y: 1 }

      const plate = box(plugins, `${open.offer}.keypad`, () => {
        const [px, py] = k.pad as [number, number]
        const [kw, kh] = k.key.size as [number, number]
        const rows = Math.ceil(k.keys.length / k.columns)
        const W = k.plate.width
        const titleH = ui.style(k.styles.title).fontSize
        const lcdY = py + titleH + k.gap * 1.5
        const keysY = lcdY + k.lcd.height + k.gap * 1.5
        const H = keysY + rows * kh + (rows - 1) * k.gap + k.key.depth + py
        const content = new PIXI.Container()

        // the shadow, the plate, its grain and its lit edge
        const g = new PIXI.Graphics()
        for (let i = 0; i < 4; i++) g.roundRect(-i * 3, 8 + i * 3, W + i * 6, H, k.plate.radius + i * 3).fill({ color: 0, alpha: 0.16 })
        g.roundRect(0, 0, W, H, k.plate.radius).fill(grad(k.plate.stops, { x: 0.2, y: 0 }, { x: 0.8, y: 1 }))
        for (let x = k.plate.radius; x < W - k.plate.radius; x += 4) g.rect(x, 2, 1, H - 4).fill({ color: k.plate.grain, alpha: 0.05 })
        g.roundRect(0.5, 0.5, W - 1, H - 1, k.plate.radius).stroke({ color: k.plate.edge, alpha: 0.6, width: 1 })
        g.roundRect(1, 2, W - 2, H - 2, k.plate.radius).stroke({ color: 0, alpha: 0.25, width: 1 })
        // a screw in each corner
        const s = k.plate.screw
        for (const [x, y] of [[s.inset, s.inset], [W - s.inset - s.size, s.inset], [s.inset, H - s.inset - s.size], [W - s.inset - s.size, H - s.inset - s.size]]) {
          const r = s.size / 2, cx = x + r, cy = y + r
          g.circle(cx, cy, r).fill(s.dark)
          g.circle(cx - 1, cy - 1, r - 1.5).fill(grad([[0, s.light], [1, s.dark]], { x: 0.2, y: 0.1 }, { x: 0.9, y: 1 }))
          g.moveTo(cx - r * 0.6, cy + r * 0.4).lineTo(cx + r * 0.6, cy - r * 0.4).stroke({ color: s.slot, width: 2 })
        }
        // the readout's well and glass
        const b = k.lcd.bezel
        g.roundRect(px, lcdY, W - 2 * px, k.lcd.height, 6).fill(k.lcd.well)
        g.roundRect(px, lcdY + k.lcd.height - 1, W - 2 * px, 1, 0).fill({ color: k.plate.edge, alpha: 0.5 })
        g.roundRect(px + b, lcdY + b, W - 2 * px - 2 * b, k.lcd.height - 2 * b, 3).fill(grad(k.lcd.stops, down, below))
        g.roundRect(px + b, lcdY + b, W - 2 * px - 2 * b, 4, 2).fill({ color: 0, alpha: 0.18 })
        content.addChild(g)

        const title = new PIXI.Text({ text: k.words.title, style: ui.style(k.styles.title) })
        title.position.set(px, py)
        content.addChild(title)

        // the lamps, each lit and unlit, one of the two shown each frame
        const l = k.lamps
        const lamp = (name: string, x: number, on: string, off: string) => {
          const y = py + titleH / 2
          const lit = new PIXI.Graphics().circle(x, y, l.size).fill({ color: on, alpha: l.glow }).circle(x, y, l.size / 2).fill(on)
          lit.label = `${name}.on`
          const dark = new PIXI.Graphics().circle(x, y, l.size / 2).fill(off).circle(x, y, l.size / 2).stroke({ color: 0, alpha: 0.5, width: 1 })
          dark.label = `${name}.off`
          content.addChild(dark, lit)
        }
        lamp('green', W - px - l.size / 2, l.green, l.greenOff)
        lamp('red', W - px - l.size * 1.5 - l.gap, l.red, l.redOff)

        const shown = new PIXI.Text({ text: '', style: ui.style(k.styles.lcd), label: 'lcd' })
        shown.anchor.set(0, 0.5)
        shown.position.set(px + b + k.lcd.pad, lcdY + k.lcd.height / 2)
        const status = new PIXI.Text({ text: '', style: ui.style(k.styles.status), label: 'status' })
        status.anchor.set(1, 0.5)
        status.position.set(W - px - b - k.lcd.pad, lcdY + k.lcd.height / 2)
        content.addChild(shown, status)

        ;(k.keys as Key[]).forEach((key, i) => {
          const f = k.faces[key.face]
          const button = new PIXI.Container()
          button.eventMode = 'static'
          button.cursor = 'pointer'
          button.interactiveChildren = false
          button.hitArea = new PIXI.Rectangle(0, 0, kw, kh + k.key.depth)
          button.position.set(px + (i % k.columns) * (kw + k.gap), keysY + Math.floor(i / k.columns) * (kh + k.gap))
          const lip = new PIXI.Graphics()
            .roundRect(0, k.key.depth + 2, kw, kh, k.key.radius).fill({ color: 0, alpha: 0.3 })
            .roundRect(0, k.key.depth, kw, kh, k.key.radius).fill(k.key.lip)
          const cap = new PIXI.Container()
          const face = new PIXI.Graphics()
            .roundRect(0, 0, kw, kh, k.key.radius).fill(grad([[0, f.top], [1, f.bottom]], down, below))
            .roundRect(k.key.radius / 2, 1, kw - k.key.radius, 1, 0).fill({ color: k.key.shine, alpha: 0.35 })
          const rim = new PIXI.Graphics().roundRect(-1.5, -1.5, kw + 3, kh + 3, k.key.radius + 1.5).stroke({ color: k.key.rim, width: 2 })
          rim.visible = false
          const label = new PIXI.Text({ text: key.label, style: ui.style(k.styles.label), anchor: 0.5 })
          label.position.set(kw / 2, key.letters !== undefined ? kh / 2 - 6 : kh / 2)
          cap.addChild(face, label)
          if (key.letters) {
            const letters = new PIXI.Text({ text: key.letters, style: ui.style(k.styles.letters), anchor: 0.5 })
            letters.position.set(kw / 2, kh / 2 + 16)
            cap.addChild(letters)
          }
          cap.label = 'cap'
          button.addChild(lip, cap, rim)
          // sunk while the pointer holds it, and for a moment after a tap
          let held = false, tapped = -Infinity
          const sink = () => { cap.y = rim.y = held || performance.now() - tapped < SUNK ? k.key.depth - 1 : 0 }
          button.on('pointerdown', () => { held = true; sink() })
          button.on('pointerup', () => { held = false; sink() })
          button.on('pointerupoutside', () => { held = false; sink() })
          button.on('focus', () => { rim.visible = true })
          button.on('blur', () => { rim.visible = false })
          button.on('pointertap', () => {
            tapped = performance.now()
            sink()
            setTimeout(sink, SUNK)
            plugins.wire.send(row.id, key.act, ...(key.arg === undefined ? [] : [key.arg]))
          })
          content.addChild(button)
        })
        return content
      })

      // this frame's readout and lamps
      const opened = thing.data.open === true
      const wrong = pad.said === 'wrong'
      plate.getChildByLabel('lcd', true)!.text = opened ? k.words.open
        : wrong ? k.words.wrong.padEnd(code.length, k.words.wrongFill)
        : pad.entered.padEnd(code.length, k.lcd.slot)
      plate.getChildByLabel('status', true)!.text = opened ? k.words.openStatus : wrong ? k.words.wrongStatus : `${pad.entered.length}/${code.length}`
      plate.getChildByLabel('red.on', true)!.visible = !opened
      plate.getChildByLabel('green.on', true)!.visible = opened

      const hint = ui.show('keypadHint', 'keypad.hint', () => new PIXI.Text({ text: k.hint, style: ui.style(k.styles.hint), anchor: 1 }))
      hint.text = k.hint
    },
  }
}
