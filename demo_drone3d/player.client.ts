// The seat's two sticks and its camera, both drone3d's. The drone is not drawn: it is where the picture is
// taken from.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'

let ours = false

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  plugins.player.bind({ stick: plugins.drone3d.sticks } satisfies Binds)
  plugins.drone3d.follow(row.id)
}

export function tick() {}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
