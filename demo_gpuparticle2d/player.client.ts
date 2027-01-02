// One seat's page: a click throws an effect where it is, and Tab, or a gamepad's Back, goes on to the next scene.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'

export function setup(row: Row, plugins: Plugins) {
  const { player, render2d } = plugins
  if (row.data.mine) player.bind({ press: { Tab: ['go'], Pad8: ['go'] }, click: (x: number, y: number) => ['throw', ...(render2d.unproject(x, y) as number[]).slice(0, render2d.mode === 'side' ? 2 : 3)] } as Binds)
}

export function tick() {}

export function remove(plugins: Plugins) {
  plugins.player.unbind()
}
