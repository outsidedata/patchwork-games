// The seat's two sticks and its camera, both drone3d's, which draws the drone too. Its pilot stands where the seat starts. The left shoulder button, held, is turtle mode,
// which flips a drone on its back over by the right stick. A drone in the mode `cinema` has drone3d's table `cinema` instead.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { possessed, type Binds } from '#plugins/player/player.plugin.ts'

let ours = false
let flown = '' // the mode it was in when the button went down

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  const turtle = (held: number): [string, string] => {
    if (held) flown = possessed(plugins.wire.rows)!.data.mode
    return ['mode', held ? 'turtle' : flown]
  }
  if (row.data.mode === 'cinema') plugins.player.bind(plugins.drone3d.cinema)
  else plugins.player.bind({ stick: plugins.drone3d.sticks, hold: [{ keys: ['Pad4'], send: turtle }] } satisfies Binds)
  plugins.drone3d.follow(row.id, plugins.wire.rows.find(r => r.kind === 'start' && r.data.slot === row.data.seat)!.data.pos)
}

export function tick() {}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
