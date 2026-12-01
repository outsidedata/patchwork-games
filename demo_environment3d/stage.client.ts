// The stage, drawn from its definition (`assets/demo_environment3d.json`):
//   ground   a disc of `radius` metres lying on y = 0 that shows nothing but the shadows cast on it,
//            `shadow` of the light taken where one falls, so the things seem to stand in the HDRI's
//            own field
//   things   each a `sphere` of `radius`, or a torus `knot` of `radius` and `tube`, its middle at
//            `at`, cut into `detail` [around, across] faces, of `colour`, `roughness` and `metalness`
//            in three's standard material: a mirror at metalness 1 and roughness 0, chalk at
//            metalness 0 and roughness 1
//   orbit    the camera going round `look` on a circle of `radius` metres, `height` above it,
//            `turns` turns a second, while the stage holds render3d's camera (`claim`); a driver that
//            claims it first, the dev page's, stops it
// Every material is dressed by render3d, so the environment environment3d hangs on the scene, the
// HDRI, lights it and is reflected in it; every thing casts shadows. The camera moves by the steps'
// clock, the moment drawn (`(n − 1 + between) × dt`), so it goes round smoothly at any display's rate.
import type * as THREE from 'three'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let made: THREE.Mesh[] = []
let orbit: { look: number[]; radius: number; height: number; turns: number }

const drawn = (plugins: Plugins) => (plugins.wire.n - 1 + (plugins.wire.between ?? 1)) * plugins.wire.scene.prefabs.engine.dt

export function setup(row: Row, plugins: Plugins) {
  const { THREE: T, scene, dress } = plugins.render3d
  const d = def(plugins.wire, row.kind)
  orbit = d.orbit
  const ground = new T.Mesh(new T.CircleGeometry(d.ground.radius, 64), new T.ShadowMaterial({ opacity: d.ground.shadow }))
  ground.quaternion.setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2)
  ground.receiveShadow = true
  made = [ground]
  for (const t of d.things) {
    const geometry = t.shape === 'knot'
      ? new T.TorusKnotGeometry(t.radius, t.tube, t.detail[0], t.detail[1])
      : new T.SphereGeometry(t.radius, t.detail[0], t.detail[1])
    const mesh = new T.Mesh(geometry, dress(new T.MeshStandardMaterial({ color: t.colour, roughness: t.roughness, metalness: t.metalness })))
    mesh.position.fromArray(t.at)
    mesh.castShadow = mesh.receiveShadow = true
    made.push(mesh)
  }
  for (const m of made) scene.add(m)
}

export function tick(_row: Row, plugins: Plugins) {
  const { camera } = plugins.render3d
  if (!camera || !plugins.render3d.claim('stage')) return
  const a = drawn(plugins) * orbit.turns * 2 * Math.PI
  const [x, y, z] = orbit.look
  camera.position.set(x + Math.sin(a) * orbit.radius, y + orbit.height, z + Math.cos(a) * orbit.radius)
  camera.lookAt(x, y, z)
}

export function remove(plugins: Plugins) {
  plugins.render3d.release('stage')
  for (const m of made) {
    plugins.render3d.scene.remove(m)
    m.geometry.dispose()
    ;(m.material as THREE.Material).dispose()
  }
  made = []
}
