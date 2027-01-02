// The seat's own row: its keys, each on an action of `world.player.actions`, and the camera, chasecamera3d's, which follows it. The camera is
// drawn where it is put on the frame its craft was put somewhere else.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Controls } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let ours = false
let jumps = -1

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  const { sens } = def(plugins.wire, row.kind)
  plugins.player.control({
    axis: { pitch: v => ['pitch', v], yaw: v => ['yaw', v], roll: v => ['roll', v], throttle: v => ['throttle', v] },
    press: { go: ['go'], again: ['again'] },
    drag: { action: 'look', send: (dx, dy) => ['look', -dx * sens, dy * sens] },
    wheel: dy => ['zoom', dy],
    analog: ['pitch', 'yaw', 'roll', 'throttle'],
  } satisfies Controls)
  plugins.chasecamera3d.follow(row.id)
}

export function tick(row: Row, plugins: Plugins) {
  if (!ours || !plugins.render3d.camera) return
  plugins.render3d.camera.userData.teleport = row.data.jumps !== jumps
  jumps = row.data.jumps
}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
