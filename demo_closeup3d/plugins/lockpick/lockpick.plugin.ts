// The lock pick's browser half, loaded by `shipped` (`world.shipped.plugins`). For the seat's own row, while
// closeup3d's use is `open` and the row carries `lockpick` (`lockpick.closeup3d.ts`):
//   the sticks  the gamepad's two sticks, read from the player plugin's `pads()` (the one last used, else the first),
//               sent as `pick(lx, ly, rx, ry)` whenever either moves by a hundredth or more.
//   the circles in closeup3d's box, every number of it the thing's definition's `lockpick.circles`: a plate of
//               `plate` with corners `plateRadius`, `pad` [across, down] in, `words.title` in the ui style
//               `styles.title` at its top, and two rings of `radius`, `gap` apart, `ring` coloured and `ringWidth`
//               thick, each with its mark, a dot of `target` `targetSize` across on the ring at the target's
//               angle, and its stick's needle, `needle` and `needleWidth`, from the middle to the ring where the
//               stick points, none while it rests. A needle within `tolerance` of its mark is `hit`. Under each
//               ring its `words.left` or `words.right` in `styles.label`. Once the safe is open, `words.open` under
//               the title and both rings `open`.
//   the meter   under the rings, the plate's width less its `pad`, `meter.height` tall with corners `meter.radius`,
//               `meter.gap` under the names: a `meter.back` bar filled with `meter.fill` the share `held` is of
//               `hold`, the seconds both sticks have stayed on their marks; full once the safe is open.
// And on the ui panel `keypadHint`, `hint` in `styles.label`, its bottom right corner on the panel's.
// An angle is 0 up and grows clockwise: on the screen, (sin θ, −cos θ).
import type { Plugins } from '#engine/browser.ts'
import { possessed } from '#addons/player/player.addon.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { box } from '#plugins/closeup3d/closeup3d.plugin.ts'
import { apart, type Lockpick } from './lockpick.closeup3d.ts'

const RAD = Math.PI / 180
const at = (deg: number, r: number) => [Math.sin(deg * RAD) * r, -Math.cos(deg * RAD) * r]

export function lockpick() {
  let sent = ''
  return {
    tick(plugins: Plugins) {
      const row = possessed(plugins.wire.rows)
      const open = row?.data.closeup3d?.open
      const pick = row?.data.lockpick as Lockpick | null | undefined
      if (!row || open?.phase !== 'open' || !pick) { sent = ''; return }
      const thing = plugins.wire.rows.find(r => r.id === open.thing)
      if (!thing) return
      const l = def(plugins.wire, thing.kind).lockpick
      const c = l.circles
      const ui = plugins.ui
      const { PIXI } = ui

      // the sticks, sent as they move
      const pads = plugins.player.pads() as { used: boolean; axes: number[] }[]
      const pad = pads.find(p => p.used) ?? pads[0]
      if (pad && pad.axes.length >= 4) {
        const axes = pad.axes.slice(0, 4).map(a => Math.round(a * 100) / 100)
        const key = axes.join()
        if (key !== sent) { sent = key; plugins.wire.send(row.id, 'pick', ...axes) }
      }

      const [px, py] = c.pad as [number, number]
      const titleH = ui.style(l.styles.title).fontSize
      const labelH = ui.style(l.styles.label).fontSize
      const top = py + titleH * 2.2 + c.radius
      const plate = box(plugins, `${open.offer}.lockpick`, () => {
        const W = 2 * px + 4 * c.radius + c.gap
        const m = l.meter
        const H = top + c.radius + labelH * 1.6 + m.gap + m.height + py
        const content = new PIXI.Container()
        content.addChild(new PIXI.Graphics().roundRect(0, 0, W, H, c.plateRadius).fill(c.plate))
        const title = new PIXI.Text({ text: l.words.title, style: ui.style(l.styles.title) })
        title.position.set(px, py)
        const state = new PIXI.Text({ text: '', style: ui.style(l.styles.title), label: 'state' })
        state.anchor.set(1, 0)
        state.position.set(W - px, py)
        content.addChild(title, state)
        ;[l.words.left, l.words.right].forEach((word: string, i: number) => {
          const dial = new PIXI.Container({ label: `dial${i}` })
          dial.position.set(px + c.radius + i * (2 * c.radius + c.gap), top)
          dial.addChild(new PIXI.Graphics({ label: 'ring' }), new PIXI.Graphics({ label: 'needle' }), new PIXI.Graphics({ label: 'mark' }))
          const name = new PIXI.Text({ text: word, style: ui.style(l.styles.label), anchor: { x: 0.5, y: 0 } })
          name.position.set(0, c.radius + labelH * 0.6)
          dial.addChild(name)
          content.addChild(dial)
        })
        const meter = new PIXI.Graphics({ label: 'meter' })
        meter.position.set(px, top + c.radius + labelH * 1.6 + m.gap)
        content.addChild(meter)
        return content
      })

      // this frame's rings, marks and needles
      const opened = thing.data.open === true
      plate.getChildByLabel('state', true)!.text = opened ? l.words.open : ''
      for (const i of [0, 1]) {
        const dial = plate.getChildByLabel(`dial${i}`, true)!
        const stick = pick.sticks[i]
        const hit = stick !== null && apart(stick, pick.targets[i]) <= l.tolerance
        const color = opened ? c.open : hit ? c.hit : c.ring
        const ring = dial.getChildByLabel('ring') as any
        ring.clear().circle(0, 0, c.radius).stroke({ color, width: c.ringWidth })
        const [mx, my] = at(pick.targets[i], c.radius)
        ;(dial.getChildByLabel('mark') as any).clear().circle(mx, my, c.targetSize / 2).fill(c.target)
        const needle = dial.getChildByLabel('needle') as any
        needle.clear()
        if (stick !== null) {
          const [nx, ny] = at(stick, c.radius)
          needle.moveTo(0, 0).lineTo(nx, ny).stroke({ color: hit || opened ? c.hit : c.needle, width: c.needleWidth })
        }
      }

      // the meter, filled the share of the hold so far
      const m = l.meter
      const width = 4 * c.radius + c.gap
      const share = opened ? 1 : Math.min(1, pick.held / l.hold)
      const meter = plate.getChildByLabel('meter', true) as any
      meter.clear().roundRect(0, 0, width, m.height, m.radius).fill(m.back)
      if (share > 0) meter.roundRect(0, 0, Math.max(m.height, width * share), m.height, m.radius).fill(m.fill)

      const hint = ui.show('keypadHint', 'lockpick.hint', () => new PIXI.Text({ text: l.hint, style: ui.style(l.styles.label), anchor: 1 }))
      hint.text = l.hint
    },
  }
}
