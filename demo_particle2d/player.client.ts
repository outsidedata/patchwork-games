// One seat's page: Tab, or a gamepad's Back, goes on to the next scene.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'

export function setup(row: Row, plugins: Plugins) {
  if (row.data.mine) plugins.player.bind({ press: { Tab: ['go'], Pad8: ['go'] } } satisfies Binds)
}

export function tick() {}

export function remove(plugins: Plugins) {
  plugins.player.unbind()
}
