// The tavern's browser half, loaded by `shipped` (`world.shipped.plugins`): the seat's purse, what its row's `purse`
// holds, on the ui panel `purse` in the ui style `purse`: the coins, then each thing bought and how many.
import type { Plugins } from '#engine/browser.ts'
import { possessed } from '#addons/player/player.addon.ts'

export function tavern() {
  return {
    tick(plugins: Plugins) {
      const row = possessed(plugins.wire.rows)
      const purse = row?.data.purse as { coins: number; items: Record<string, number> } | undefined
      if (!purse) return
      const ui = plugins.ui
      const t = ui.show('purse', 'purse', () => new ui.PIXI.Text({ text: '', style: ui.style('purse') }))
      const items = Object.entries(purse.items).map(([k, v]) => `${k} ×${v}`)
      t.text = [`${purse.coins} coins`, ...items].join('\n')
    },
  }
}
