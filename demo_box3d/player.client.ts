// One seat's eye, its `player` row. Nothing of it is drawn: the camera sits on it. For the seat's own
// row, the one that is `mine`, its keys, mouse and camera. Every key is the player's definition in
// `assets/demo_box3d.json` (`keys`), and each names the `player` row's act of the same name
// (`player.sim.ts`): the stick (left, right, forward and back), `up`, `down` and `fast` held, and
// `fire` and `blast` pressed. The mouse moved under the pointer lock, which a click takes, or dragged
// with `drag` held, sends `look` with its pixels times `sens`, right turning the eye right and down
// tilting it down; the wheel sends `pace` with the pixels it turned. Each frame chasecamera3d follows
// the row.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds, Input } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'

// Whether the row is this seat's.
let ours = false
// The gravity gun's model in the overlay, the reticle over the world, and the overlay's lights.
let gun: any, asked = false, reticle: any, lights: any
// The g95's muzzle in its own space, and the lightning from it.
let muzzle: any, bolts: any[] = []
const DEG = Math.PI / 180

export function setup(row: Row, plugins: Plugins) {
  ours = row.data.mine === true
  if (!ours) return
  const k = def(plugins.wire, row.kind)
  const keys = k.keys
  // chasecamera3d looks along (sin yaw, cos yaw), so a larger yaw turns the view left: right on the
  // mouse is less yaw. A larger pitch lifts the camera over the eye and looks down.
  const look = (dx: number, dy: number): Input => ['look', -dx * k.sens, dy * k.sens]
  // Each act the definition's `keys` names a key for; a scene without a gun has no pull or launch.
  const press: Record<string, Input> = {}
  for (const act of ['fire', 'blast', 'go', 'launch']) for (const key of [keys[act] ?? []].flat()) press[key] = [act]
  const hold = (['up', 'down', 'fast', 'pull'] as const).filter(a => keys[a]).map(a => ({ keys: keys[a], send: (v: number): Input => [a, v] }))
  plugins.player.bind({
    stick: [{ keys: keys.stick, send: (x, y) => ['stick', x, y] }],
    hold,
    press,
    pointer: look,
    drag: { key: keys.drag, send: look },
    ...(k.pace ? { wheel: (dy: number): Input => ['pace', dy] } : {}),
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  if (!ours) return
  plugins.chasecamera3d.follow(row.id)
  const k = def(plugins.wire, row.kind)
  if (k.gun) aimGun(row, plugins, k.gun)
}

// The g95 in the overlay, once the loader has it.
function model(plugins: Plugins, name: string) {
  if (gun) return gun
  const loader = plugins.loader
  if (!loader.ready(name)) {
    if (!asked) { asked = true; loader.load(name).catch(() => {}) }
    return undefined
  }
  gun = loader.model(name).scene
  gun.traverse((o: any) => {
    if (!o.isMesh) return
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) plugins.render3d.dress(m)
  })
  // the muzzle: the middle of the model's foremost vertices, which look along -z
  const T = plugins.render3d.THREE
  gun.updateMatrixWorld(true)
  const points: any[] = []
  gun.traverse((o: any) => {
    const at = o.isMesh && o.geometry.attributes.position
    for (let i = 0; at && i < at.count; i++) points.push(new T.Vector3().fromBufferAttribute(at, i).applyMatrix4(o.matrixWorld))
  })
  const front = points.reduce((z, q) => Math.min(z, q.z), Infinity)
  muzzle = new T.Box3().setFromPoints(points.filter(q => q.z < front + 0.005)).getCenter(new T.Vector3())
  plugins.render3d.overlay.scene.add(gun)
  return gun
}

// The overlay lit as the world is: a sun and a sky of its own, set each frame from the world's.
function light(plugins: Plugins) {
  const T = plugins.render3d.THREE
  const { overlay, scene } = plugins.render3d
  if (!lights) {
    lights = { sun: new T.DirectionalLight(), sky: new T.HemisphereLight() }
    overlay.scene.add(lights.sun, lights.sun.target, lights.sky)
  }
  let sun: any, sky: any
  scene.traverse((o: any) => {
    if (!sun && o.isDirectionalLight) sun = o
    if (!sky && o.isHemisphereLight) sky = o
  })
  if (sun) {
    lights.sun.color.copy(sun.color)
    lights.sun.intensity = sun.intensity
    lights.sun.position.copy(sun.getWorldPosition(new T.Vector3()).sub(sun.target.getWorldPosition(new T.Vector3())))
  }
  if (sky) {
    lights.sky.color.copy(sky.color)
    lights.sky.groundColor.copy(sky.groundColor)
    lights.sky.intensity = sky.intensity
  }
  overlay.scene.environment = scene.environment
}

// The gun's look: the reticle in the middle of the view, in the definition's `reticle.idle` colour,
// `aim` while a body it can pull is under it, `hold` while it drags or carries one, `refused` while
// one too heavy is under it; and the g95 at `view.at` from the camera, turned by
// `view.turn` degrees, kicked back `view.kick` metres for `flash` seconds after a blast or a launch, and the lightning.
function aimGun(row: Row, plugins: Plugins, g: any) {
  const T = plugins.render3d.THREE
  const camera = plugins.render3d.camera
  if (!camera) return
  const s = row.data.gun
  const r = g.reticle
  if (!reticle) {
    reticle = new T.Mesh(new T.RingGeometry(r.size * 0.6, r.size, 24), new T.MeshBasicMaterial({ color: r.idle, depthTest: false, transparent: true }))
    reticle.renderOrder = 999
    plugins.render3d.scene.add(reticle)
  }
  camera.updateMatrixWorld(true)
  reticle.position.copy(new T.Vector3(0, 0, -1).applyMatrix4(camera.matrixWorld))
  reticle.quaternion.copy(camera.quaternion)
  const fresh = s.flash && s.flash.age < g.flash
  const colour = s.mode !== 'idle' ? r.hold : s.aim === 'heavy' ? r.refused : s.aim === 'take' ? r.aim : r.idle
  reticle.material.color.set(colour)

  const m = model(plugins, g.model)
  if (!m) return
  light(plugins)
  const v = g.view
  const overlay = plugins.render3d.overlay.camera
  if (overlay.near !== v.near || overlay.far !== v.far) {
    overlay.near = v.near
    overlay.far = v.far
    overlay.updateProjectionMatrix()
  }
  const kicked = fresh && (s.flash.what === 'blast' || s.flash.what === 'launch') ? v.kick * (1 - s.flash.age / g.flash) : 0
  m.position.copy(camera.localToWorld(new T.Vector3(v.at[0], v.at[1], v.at[2] + kicked)))
  m.quaternion.copy(camera.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(v.turn[0] * DEG, v.turn[1] * DEG, v.turn[2] * DEG)))
  m.scale.setScalar(v.scale)
  m.updateMatrixWorld(true)
  lightning(row, plugins, g, m.localToWorld(muzzle.clone()), fresh)
}

// Lightning in the world from the muzzle: to the body the gun drags or carries, and for `flash` seconds
// to the point a blast or a launch struck. Each of `bolt.count` bolts is a jagged ribbon facing the eye,
// new every frame, `bolt.joints` joints long, `bolt.wide` metres wide and strayed by up to `bolt.jag` of its length.
function lightning(row: Row, plugins: Plugins, g: any, from: any, fresh: boolean) {
  const T = plugins.render3d.THREE, s = row.data.gun, k = g.bolt
  if (!bolts.length) {
    for (let i = 0; i < k.count; i++) {
      const shape = new T.BufferGeometry()
      shape.setAttribute('position', new T.BufferAttribute(new Float32Array((k.joints + 1) * 6), 3))
      shape.setIndex(Array.from({ length: k.joints }, (_, j) => [2 * j, 2 * j + 1, 2 * j + 2, 2 * j + 1, 2 * j + 3, 2 * j + 2]).flat())
      const o = new T.Mesh(shape, new T.MeshBasicMaterial({ color: k.colour, side: T.DoubleSide, transparent: true, depthWrite: false }))
      o.frustumCulled = false
      plugins.render3d.scene.add(o)
      bolts.push(o)
    }
  }
  const body = s.mode === 'idle' ? undefined : plugins.wire.rows.find(r => r.id === s.id)
  const struck = fresh && (s.flash.what === 'blast' || s.flash.what === 'launch') ? s.flash.at : undefined
  const end = body?.data.pos ?? struck
  const eye = plugins.render3d.camera.position
  for (const o of bolts) {
    o.visible = !!end
    if (!end) continue
    const way = new T.Vector3().fromArray(end).sub(from)
    // short of a body's middle, so the bolt is seen to meet its near side
    if (body) way.setLength(Math.max(0.1, way.length() - k.skin))
    const side = way.clone().cross(eye.clone().sub(from)).normalize(), up = side.clone().cross(way).normalize()
    const at = o.geometry.attributes.position, p = new T.Vector3()
    for (let i = 0; i <= k.joints; i++) {
      const stray = Math.sin(Math.PI * i / k.joints) * k.jag * way.length()
      p.copy(from).addScaledVector(way, i / k.joints)
        .addScaledVector(side, (Math.random() * 2 - 1) * stray).addScaledVector(up, (Math.random() * 2 - 1) * stray)
      at.setXYZ(2 * i, p.x + side.x * k.wide / 2, p.y + side.y * k.wide / 2, p.z + side.z * k.wide / 2)
      at.setXYZ(2 * i + 1, p.x - side.x * k.wide / 2, p.y - side.y * k.wide / 2, p.z - side.z * k.wide / 2)
    }
    at.needsUpdate = true
  }
}

export function remove(plugins: Plugins) {
  if (reticle) {
    plugins.render3d.scene.remove(reticle)
    reticle.geometry.dispose()
    reticle.material.dispose()
  }
  for (const o of bolts) {
    plugins.render3d.scene.remove(o)
    o.geometry.dispose()
    o.material.dispose()
  }
  if (gun) plugins.render3d.overlay.scene.remove(gun)
  if (lights) plugins.render3d.overlay.scene.remove(lights.sun, lights.sun.target, lights.sky)
  if (ours) plugins.player.unbind()
  gun = undefined
  asked = false
  reticle = undefined
  lights = undefined
  muzzle = undefined
  bolts = []
}
