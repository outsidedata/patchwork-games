// One seat's keys, gamepad and camera, bound to the scene's actions (`world.player.actions` in `main.scene.json`, which names
// every key of each): up, w or the right trigger the throttle; down, s or the left trigger the brake; left and right, a and d, the
// d-pad or the left stick the steering; space or the bottom face button the handbrake; shift or the right shoulder the boost; r or the top face button puts the car back on the road. The throttle and the brake are apart, so both can be held at once. All are read analog, so
// a trigger or a stick pushed part of the way asks for that much. The car is drawn by drive3d.
//
// While the car boosts the eye goes `boost.back` metres further back and sees `boost.wider` degrees wider, eased at `boost.hz`.
//
// The camera is this page's alone. It follows the seat's car: the pivot is the car, followed across the ground at `followHz` and
// up and down at `riseHz`; the eye is `back` metres behind the pivot along the heading and `high` above it, and looks at `aim`
// above it (the `player` definition's `camera`). The heading is the way the car goes, not the way it points, so a drift is seen from behind it, followed at `turnHz`. The
// springs are critically damped (the smooth-damp of Game Programming Gems 4, 1.10), and move only on a frame that took a step,
// so the camera is placed once a step, as the car is, and render3d draws both between the last two steps.
import type * as THREE from 'three'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Controls } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

type Camera = { back: number; high: number; aim: number; followHz: number; riseHz: number; turnHz: number; boost: { back: number; wider: number; hz: number } }
type Spring = { x: number; v: number }

let ours = false
let last = -1 // the step the camera was last placed on; -1 is none
let springs: Record<'x' | 'y' | 'z' | 'fx' | 'fz' | 'boost', Spring> | undefined

// One frame of a critically damped spring toward `to` at `hz`.
function spring(s: Spring, to: number, hz: number, dt: number) {
  const w = 2 * Math.PI * hz, k = w * dt
  const e = 1 / (1 + k + 0.48 * k * k + 0.235 * k * k * k)
  const off = s.x - to, t = (s.v + w * off) * dt
  s.v = (s.v - w * t) * e
  s.x = to + (off + t) * e
}

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  last = -1
  springs = undefined
  plugins.player.control({
    press: { reset: ['reset'] },
    hold: { throttle: v => ['throttle', v], brake: v => ['brake', v], handbrake: v => ['handbrake', v], boost: v => ['boost', v] },
    axis: { steer: v => ['steer', v] },
    analog: ['throttle', 'brake', 'steer'],
  } satisfies Controls)
}

export function tick(row: Row, plugins: Plugins) {
  const { n } = plugins.wire
  if (!ours || row.data.cut < 0 || n === last) return
  const c = def(plugins.wire, row.kind).camera as Camera
  const [px, py, pz] = row.data.pos as number[], fx = Math.cos(row.data.path), fz = -Math.sin(row.data.path)
  if (!springs) springs = { x: { x: px, v: 0 }, y: { x: py, v: 0 }, z: { x: pz, v: 0 }, fx: { x: fx, v: 0 }, fz: { x: fz, v: 0 }, boost: { x: 0, v: 0 } }
  else {
    const dt = (n - last) * plugins.wire.scene.prefabs.engine.dt
    spring(springs.x, px, c.followHz, dt)
    spring(springs.z, pz, c.followHz, dt)
    spring(springs.y, py, c.riseHz, dt)
    spring(springs.fx, fx, c.turnHz, dt)
    spring(springs.fz, fz, c.turnHz, dt)
    spring(springs.boost, row.data.boosting ? 1 : 0, c.boost.hz, dt)
  }
  last = n
  const len = Math.hypot(springs.fx.x, springs.fz.x) || 1
  const camera = plugins.render3d.camera as THREE.PerspectiveCamera, back = c.back + c.boost.back * springs.boost.x
  camera.fov = plugins.wire.scene.prefabs.render3d.camera.fov + c.boost.wider * springs.boost.x
  camera.updateProjectionMatrix()
  camera.position.set(springs.x.x - (springs.fx.x / len) * back, springs.y.x + c.high, springs.z.x - (springs.fz.x / len) * back)
  camera.lookAt(springs.x.x, springs.y.x + c.aim, springs.z.x)
}

export function remove(plugins: Plugins) {
  if (ours) plugins.player.unbind()
}
