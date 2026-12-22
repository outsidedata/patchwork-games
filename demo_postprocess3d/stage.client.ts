// The stage, drawn from its definition (`assets/demo_postprocess3d.json`): an avenue running away from the
// camera, with things close to it, at the distance the depth of field is focused on, and far off.
//   floor    square tiles `tile` metres wide, `across` by `deep` of them from z `near` away, in two
//            `colours` turn about
//   sky      [sky colour, ground colour, intensity], a hemisphere light
//   sun      a directional light of `colour` and `intensity` at `at`, its shadow `half` metres each way
//            from the middle on a map of `map` pixels, with its `bias` and `normalBias`
//   things   boxes (`size` [x, y, z]) and spheres (`size` [across]) standing at `at`, of `colour` and
//            `roughness` (0.6 when left out), glowing `glow` times their colour where they give one; with
//            `repeat: { across, deep, spacing: [x, z] }`, in rows
//   movers   spheres and knots (`size` [radius, tube]) going round `at`, `radius` metres out along the
//            avenue and `narrow` of that across it, at `speed` turns a second from `phase` turns, turning
//            `spin` turns a second
// What moves moves by the steps' clock, the moment drawn (`(n − 1 + between) × dt`), so it is drawn smooth
// at any display's rate: it is only drawn, and no rule reads it.
import type * as THREE from 'three'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let made: THREE.Object3D[] = []
let movers: { mesh: THREE.Mesh; m: any }[] = []
let up: THREE.Vector3

export function setup(row: Row, plugins: Plugins) {
  const { THREE: T, scene, dress } = plugins.render3d
  const d = def(plugins.wire, row.kind)
  up = new T.Vector3(0, 1, 0)
  const material = (t: { colour: string; roughness?: number; glow?: number }) => dress(new T.MeshStandardMaterial({
    color: t.colour, roughness: t.roughness ?? 0.6, emissive: t.glow ? new T.Color(t.colour).multiplyScalar(t.glow) : 0x000000,
  }))
  const geometry = (t: { shape: string; size: number[] }) =>
    t.shape === 'box' ? new T.BoxGeometry(...t.size)
      : t.shape === 'knot' ? new T.TorusKnotGeometry(t.size[0], t.size[1], 160, 24)
        : new T.SphereGeometry(t.size[0] / 2, 48, 24)
  made = []
  movers = []

  const f = d.floor
  const tiles = new T.InstancedMesh(new T.PlaneGeometry(f.tile, f.tile).rotateX(-Math.PI / 2), dress(new T.MeshStandardMaterial({ roughness: f.roughness })), f.across * f.deep)
  const at = new T.Matrix4(), colours = f.colours.map((c: string) => new T.Color(c))
  for (let i = 0; i < f.across; i++) for (let j = 0; j < f.deep; j++) {
    tiles.setMatrixAt(i * f.deep + j, at.makeTranslation((i + 0.5 - f.across / 2) * f.tile, 0, f.near - (j + 0.5) * f.tile))
    tiles.setColorAt(i * f.deep + j, colours[(i + j) % 2])
  }
  tiles.receiveShadow = true
  made.push(tiles, new T.HemisphereLight(...d.sky))

  const sun = new T.DirectionalLight(d.sun.colour, d.sun.intensity)
  sun.position.fromArray(d.sun.at)
  sun.castShadow = true
  sun.shadow.mapSize.set(d.sun.map, d.sun.map)
  sun.shadow.bias = d.sun.bias
  sun.shadow.normalBias = d.sun.normalBias
  Object.assign(sun.shadow.camera, { left: -d.sun.half, right: d.sun.half, top: d.sun.half, bottom: -d.sun.half })
  made.push(sun)

  for (const t of d.things) {
    const g = geometry(t), m = material(t)
    const lift = (t.shape === 'box' ? t.size[1] : t.size[0]) / 2
    const r = t.repeat ?? { across: 1, deep: 1, spacing: [0, 0] }
    for (let i = 0; i < r.across; i++) for (let j = 0; j < r.deep; j++) {
      const mesh = new T.Mesh(g, m)
      mesh.castShadow = mesh.receiveShadow = true
      mesh.position.set(t.at[0] + i * r.spacing[0], t.at[1] + lift, t.at[2] + j * r.spacing[1])
      made.push(mesh)
    }
  }
  for (const m of d.movers) {
    const mesh = new T.Mesh(geometry(m), material(m))
    mesh.castShadow = mesh.receiveShadow = true
    movers.push({ mesh, m })
    made.push(mesh)
  }
  scene.add(...made)
}

export function tick(row: Row, plugins: Plugins) {
  const { n, between, scene } = plugins.wire
  const t = (n - 1 + (between ?? 1)) * scene.prefabs.engine.dt
  const { narrow } = def(plugins.wire, row.kind)
  for (const { mesh, m } of movers) {
    const a = (m.phase + m.speed * t) * 2 * Math.PI
    mesh.position.set(m.at[0] + Math.sin(a) * m.radius * narrow, m.at[1], m.at[2] + Math.cos(a) * m.radius)
    mesh.quaternion.setFromAxisAngle(up, m.spin * t * 2 * Math.PI)
  }
}

export function remove(plugins: Plugins) {
  plugins.render3d.scene.remove(...made)
  for (const o of made) {
    const mesh = o as THREE.Mesh
    mesh.geometry?.dispose()
    ;(mesh.material as THREE.Material | undefined)?.dispose()
  }
}
