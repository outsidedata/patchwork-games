// The seat's eye, for the row that is `mine`: render3d's camera at the row's `pos`, looking along its
// `view` [yaw, pitch], set whole as a quaternion every frame. W and S fly forward and back, A and D
// turn, Q and E tilt up and down, Shift climbs and Control sinks, the wheel paces. That is the definition's `eye` `fly`
// (`main`). With the eye `chase` (`movement`) the row is the animal itself: its definition's `keys.stick` walk it, the
// mouse dragged with `keys.drag` held turns the view by `sens` a pixel, the keys of `keys.slots` press that slot, the two of `keys.rise` lower and raise it underwater, the wheel zooms, and chasecamera3d follows the row.
import type * as THREE from 'three'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import type { Binds, Input } from '#plugins/player/player.plugin.ts'

let ours = false
let chasing = false
let turn: THREE.Euler

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  const k = def(plugins.wire, row.kind)
  chasing = k.eye === 'chase'
  if (chasing) {
    const press: Record<string, Input> = {}
    for (const [slot, keys] of Object.entries(k.keys.slots as Record<string, string[]>)) for (const key of keys) press[key] = ['slot', slot]
    for (const [key, dir] of Object.entries(k.keys.animal as Record<string, number>)) press[key] = ['animal', dir]
    plugins.player.bind({
      press,
      stick: [{ keys: k.keys.stick, send: (x, y) => ['stick', x, y] }],
      axis: [{ keys: k.keys.rise, send: v => ['rise', v] }],
      drag: { key: k.keys.drag, send: (dx, dy) => ['look', -dx * k.sens, dy * k.sens] },
      wheel: dy => ['zoom', dy],
    } satisfies Binds)
    plugins.chasecamera3d.follow(row.id)
    return
  }
  turn = new (plugins.render3d.THREE as typeof THREE).Euler(0, 0, 0, 'YXZ')
  const { turnRate, tiltRate } = def(plugins.wire, row.kind)
  let turned = performance.now()
  plugins.player.bind({
    stick: [{ keys: ['F13', 'F14', 'w', 's'], send: (x, y) => ['stick', x, y] }],
    hold: [
      { keys: ['Shift'], send: v => ['up', v] },
      { keys: ['Control'], send: v => ['down', v] },
    ],
    every: held => {
      const now = performance.now(), dt = Math.min((now - turned) / 1000, 0.1)
      turned = now
      const yaw = (held('a') ? 1 : 0) - (held('d') ? 1 : 0), pitch = (held('q') ? 1 : 0) - (held('e') ? 1 : 0)
      return yaw || pitch ? ['look', yaw * turnRate * dt, pitch * tiltRate * dt] : undefined
    },
    wheel: dy => ['pace', dy],
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  if (!ours || chasing) return
  const camera: THREE.PerspectiveCamera | undefined = plugins.render3d.camera
  if (!camera) return
  camera.position.fromArray(row.data.pos)
  // Three's camera looks down −z; yaw θ + π turns it to (sin θ, cos θ).
  camera.quaternion.setFromEuler(turn.set(row.data.view[1], row.data.view[0] + Math.PI, 0))
}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
