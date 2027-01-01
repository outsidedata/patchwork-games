// A seat's row (`player.sim.ts`): the plane is solids' (`world.solids.kinds.player`), hidden while the seat walks.
// For the seat's own row, its keys (`keys` of its definition) and the camera. Flying, the camera hangs behind the
// plane and comes round after it, `turnHz` quick, moved once a step so render3d draws it and the plane
// alike. Walking, it is the eyes, and a drag of the mouse looks round.
import type * as THREE from 'three'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds, Input } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let ours = false
let last = -1, jumps = -1
let at: THREE.Vector3 | undefined, turn: THREE.Quaternion | undefined

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  const { keys, walk } = def(plugins.wire, row.kind)
  const look = (dx: number, dy: number): Input => ['look', dx * walk.sens, -dy * walk.sens]
  plugins.player.bind({
    stick: [{ keys: [keys.roll[0], keys.roll[1], keys.pitch[0], keys.pitch[1]], send: (x, y) => ['stick', x, y] }],
    axis: [{ keys: keys.yaw, send: v => ['yaw', v] }, { keys: keys.throttle, send: v => ['throttle', v] }],
    press: { [keys.swap]: ['swap'], [keys.again]: ['again'] },
    drag: { key: keys.drag, send: look },
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  const flying = row.data.mode === 'fly'
  const group = plugins.solids.group(row.id)
  if (group) group.visible = flying
  const camera = plugins.render3d.camera as THREE.PerspectiveCamera | undefined
  const n = plugins.wire.n
  if (!ours || !camera || !row.data.placed || plugins.render3d.claimed() !== undefined || n === last) return
  const T = plugins.render3d.THREE as typeof THREE
  const jumped = row.data.jumps !== jumps
  camera.userData.teleport = jumped
  const dt = (n - last) * plugins.wire.scene.prefabs.engine.dt
  last = n
  jumps = row.data.jumps
  if (!flying) {
    const { heading, tilt, eye } = row.data
    camera.position.fromArray(eye)
    camera.up.set(0, 1, 0)
    camera.lookAt(eye[0] + Math.sin(heading) * Math.cos(tilt), eye[1] + Math.sin(tilt), eye[2] - Math.cos(heading) * Math.cos(tilt))
    return
  }
  const c = def(plugins.wire, row.kind).camera
  const to = new T.Vector3().fromArray(row.data.pos), rot = new T.Quaternion().fromArray(row.data.rot)
  if (jumped || !at || !turn) { at = to.clone(); turn = rot.clone() }
  else {
    // it goes along with the plane, and only the plane's turning is come round to
    at.copy(to)
    turn.slerp(rot, 1 - Math.exp(-2 * Math.PI * c.turnHz * dt))
  }
  camera.position.set(0, c.high, c.back).applyQuaternion(turn).add(at)
  camera.up.set(0, 1, 0).applyQuaternion(turn)
  camera.lookAt(new T.Vector3(0, c.aim, 0).applyQuaternion(turn).add(at))
}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
