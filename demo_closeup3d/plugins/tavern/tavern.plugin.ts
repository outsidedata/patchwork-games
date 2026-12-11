// The tavern's browser half, loaded by `shipped` (`world.shipped.plugins`). For the seat's own row:
//   The talk. While closeup3d's use is `open` and the row carries `dialogue`, the menu its `path` ends on, of
//   `world.tavern.menus`, in closeup3d's box (`box`): the menu's `title` in the ui style `look.title`, its `text` in
//   `look.text` wrapped to the box, and a button for each choice, the ui's `button` of the style `look.button`
//   (`{ size, radius?, fill, focus, text }`) with the choice's label, one under the next, `world.closeup3d.look.box.gap`
//   apart. A button tapped (clicked, or pressed while focused, by keyboard or gamepad through the ui's own focus) sends
//   the act `choose` with its index. Every node of the path is a thing of its own, so diving shows the new menu and the
//   ui puts the focus on its first choice. Backing out is the seat's `back` key.
//   The purse, what its row's `purse` holds, on the ui panel `purse` in the ui style `purse`: the coins, then each
//   thing bought and how many.
import type { Plugins } from '#engine/browser.ts'
import { possessed } from '#addons/player/player.addon.ts'
import { box } from '#plugins/closeup3d/closeup3d.plugin.ts'
import type { Dialogue, Menu } from './tavern.closeup3d.ts'

const talk = (plugins: Plugins, rowId: number, open: { offer: number }, d: Dialogue) => {
  const ui = plugins.ui
  const { PIXI } = ui
  const world = plugins.wire.scene.world!
  const look = world.tavern.look
  const gap = world.closeup3d.look.box.gap
  const m = (world.tavern.menus as Record<string, Menu>)[d.path[d.path.length - 1]]
  box(plugins, `${open.offer}.${d.path.join('/')}`, width => {
    const content = new PIXI.Container()
    let y = 0
    const title = new PIXI.Text({ text: m.title, style: ui.style(look.title) })
    content.addChild(title)
    y += title.height + gap
    if (m.text) {
      const text = new PIXI.Text({ text: m.text, style: width ? { ...ui.style(look.text), wordWrap: true, wordWrapWidth: width } : ui.style(look.text) })
      text.position.set(0, y)
      content.addChild(text)
      y += text.height + gap
    }
    const style = ui.style(look.button)
    m.choices.forEach((c, i) => {
      const button = ui.button({ ...style, label: c.label })
      button.position.set(0, y)
      button.on('pointertap', () => plugins.wire.send(rowId, 'choose', i))
      content.addChild(button)
      y += style.size[1] + gap
    })
    return content
  })
}

export function tavern() {
  return {
    tick(plugins: Plugins) {
      const row = possessed(plugins.wire.rows)
      if (!row) return
      const open = row.data.closeup3d?.open
      if (open?.phase === 'open' && row.data.dialogue) talk(plugins, row.id, open, row.data.dialogue)
      const purse = row.data.purse as { coins: number; items: Record<string, number> } | undefined
      if (!purse) return
      const ui = plugins.ui
      const t = ui.show('purse', 'purse', () => new ui.PIXI.Text({ text: '', style: ui.style('purse') }))
      const items = Object.entries(purse.items).map(([k, v]) => `${k} ×${v}`)
      t.text = [`${purse.coins} coins`, ...items].join('\n')
    },
  }
}
