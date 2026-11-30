// One seat's eye. For the seat's own row: the mouse dragged with the definition's `drag` key turns the orbit (`look`,
// pixels times `sens`), the wheel moves the eye in and out (`zoom`), the `grow` key held grows the plants, `prune`
// prunes them and `replant` sets them back. Each frame chasecamera3d follows the row.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let ours = false

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  const k = def(plugins.wire, row.kind)
  plugins.player.bind({
    hold: [{ keys: k.keys.grow, send: v => ['grow', v] }],
    press: { [k.keys.prune]: ['prune'], [k.keys.replant]: ['replant'] },
    drag: { key: k.keys.drag, send: (dx, dy) => ['look', -dx * k.sens, dy * k.sens] },
    wheel: dy => ['zoom', dy],
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  if (ours) plugins.chasecamera3d.follow(row.id)
}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
