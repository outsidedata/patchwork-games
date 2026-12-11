// The keypad's browser half, loaded by `shipped` (`world.shipped.plugins`). For the seat's own row, while closeup3d's
// use is `open` and the row carries `keypad`: in closeup3d's box (`box`), the keys put in so far, in the ui style
// `keypad.entered`, and under it a ui `button` of the style
// `keypad.button` for each of `keypad.keys`, `keypad.columns` to a row, `world.closeup3d.look.box.gap` apart. A button
// tapped sends the act `key` with its key. Every keypad's numbers are the definition of the thing used.
import type { Plugins } from '#engine/browser.ts'
import { possessed } from '#addons/player/player.addon.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { box } from '#plugins/closeup3d/closeup3d.plugin.ts'
import type { Keypad } from './keypad.closeup3d.ts'

export function keypad() {
  return {
    tick(plugins: Plugins) {
      const row = possessed(plugins.wire.rows)
      const open = row?.data.closeup3d?.open
      const pad = row?.data.keypad as Keypad | null | undefined
      if (!row || open?.phase !== 'open' || !pad) return
      const thing = plugins.wire.rows.find(r => r.id === open.thing)
      if (!thing) return
      const k = def(plugins.wire, thing.kind)
      const look = k.keypad
      const ui = plugins.ui
      const { PIXI } = ui
      const gap = plugins.wire.scene.world!.closeup3d.look.box.gap
      box(plugins, `${open.offer}.keypad`, () => {
        const content = new PIXI.Container()
        const text = new PIXI.Text({ text: ' ', style: ui.style(look.entered), label: 'entered' })
        content.addChild(text)
        const style = ui.style(look.button)
        const top = text.height + gap
        ;(look.keys as string[]).forEach((key, i) => {
          const button = ui.button({ ...style, label: key })
          button.position.set((i % look.columns) * (style.size[0] + gap), top + Math.floor(i / look.columns) * (style.size[1] + gap))
          button.on('pointertap', () => plugins.wire.send(row.id, 'key', Number(key)))
          content.addChild(button)
        })
        return content
      }).getChildByLabel('entered', true).text = pad.entered
    },
  }
}
