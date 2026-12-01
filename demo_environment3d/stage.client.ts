// The stage, drawn from its definition: `ground`, a disc of `radius` that shows only the shadows cast
// on it, `shadow` of the light taken where one falls; and `things`, each a `sphere` of `radius` or a
// torus `knot` of `radius` and `tube`, its middle at `at`, cut into `detail` faces, of `colour`,
// `roughness` and `metalness`, dressed by render3d and casting shadows.
import type * as THREE from 'three'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let made: THREE.Mesh[] = []

export function setup(row: Row, plugins: Plugins) {
  const { THREE: T, scene, dress } = plugins.render3d
  const d = def(plugins.wire, row.kind)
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
    mesh.castShadow = true
    made.push(mesh)
  }
  for (const m of made) scene.add(m)
}

export function tick() {}

export function remove(plugins: Plugins) {
  for (const m of made) {
    plugins.render3d.scene.remove(m)
    m.geometry.dispose()
    ;(m.material as THREE.Material).dispose()
  }
  made = []
}
