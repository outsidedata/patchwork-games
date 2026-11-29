// The greenhouse drawn: its floor, its raised beds of soil, its white frame and its glass, under a sun and a sky
// light. Every number is the greenhouse's definition in `assets/demo_plants3d.json`.
//
// The house stands on the floor, the plane y = 0, `size` [length, depth, wall height] metres, its length along x and
// its middle at the origin, its roof two slopes meeting at a ridge `ridge` metres up over z = 0. The frame is posts
// along each long wall at `bays` bays and at the four corners, the eaves along each long wall's top, a rafter from
// each post to the ridge, the ridge itself, and the end walls' posts; every bar `frame.wide` metres square. The glass
// is a pane over each wall and each slope of the roof, `glass.opacity` see-through. Each bed is a box `at` [x, z],
// `size` [x, z] across and `height` high, its sides `edge`, its top soil.
//
// The light is a hemisphere light of `hemi` and a sun, a directional light from `sun.from`, casting shadows over
// `sun.shadow.half` metres each way of the house's middle. The caption, over the top left, says the cards plants3d
// drew, how fast the plants are growing, and the keys (`help`).
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type * as THREE from 'three'
import { def } from '#plugins/loader/loader.sim.ts'

let added: THREE.Object3D[] = []

export function setup(row: Row, plugins: Plugins) {
  const T = plugins.render3d.THREE as typeof THREE
  const k = def(plugins.wire, row.kind)
  const dress = plugins.render3d.dress
  const [L, D, H] = k.size as number[]
  const R = k.ridge as number
  const surface = (s: { colour: string; rough: number }) => dress(new T.MeshStandardMaterial({ color: s.colour, roughness: s.rough, metalness: 0 }))
  const floorMat = surface(k.floor), soilMat = surface(k.soil), edgeMat = surface(k.edge), frameMat = surface(k.frame)
  const glassMat = dress(new T.MeshStandardMaterial({ color: k.glass.colour, roughness: k.glass.rough, metalness: 0, transparent: true, opacity: k.glass.opacity, side: T.DoubleSide, depthWrite: false }))
  const group = new T.Group()
  const solid = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => {
    const mesh = new T.Mesh(g, m)
    mesh.castShadow = cast
    mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }

  solid(new T.PlaneGeometry(L + 4, D + 4).rotateX(-Math.PI / 2), floorMat, false)
  for (const b of k.beds) {
    const e = k.edge.wide
    solid(new T.BoxGeometry(b.size[0], b.height, b.size[1]).translate(b.at[0], b.height / 2, b.at[1]), edgeMat)
    solid(new T.BoxGeometry(b.size[0] - 2 * e, 0.01, b.size[1] - 2 * e).translate(b.at[0], b.height + 0.005, b.at[1]), soilMat, false)
  }

  // a bar of the frame from a to b
  const w = k.frame.wide
  const bar = (a: number[], b: number[]) => {
    const from = new T.Vector3(...a), to = new T.Vector3(...b)
    const g = new T.BoxGeometry(w, w, from.distanceTo(to))
    const mesh = solid(g, frameMat)
    mesh.position.copy(from).add(to).multiplyScalar(0.5)
    mesh.lookAt(to)
  }
  for (let i = 0; i <= k.bays; i++) {
    const x = -L / 2 + (i * L) / k.bays
    for (const z of [-D / 2, D / 2]) {
      bar([x, 0, z], [x, H, z])
      bar([x, H, z], [x, R, 0])
    }
  }
  for (const z of [-D / 2, D / 2]) bar([-L / 2, H, z], [L / 2, H, z])
  bar([-L / 2, R, 0], [L / 2, R, 0])
  for (const x of [-L / 2, L / 2]) {
    bar([x, 0, 0], [x, R, 0])
    for (const z of [-D / 4, D / 4]) bar([x, 0, z], [x, H + ((R - H) * (1 - Math.abs(z) / (D / 2))), z])
  }

  // the glass: each long wall, each end wall with its gable, each slope of the roof
  const pane = (points: number[][]) => {
    const g = new T.BufferGeometry()
    const tri = points.length === 4 ? [0, 1, 2, 0, 2, 3] : [0, 1, 2, 0, 2, 3, 3, 4, 0]
    g.setAttribute('position', new T.Float32BufferAttribute(points.flat(), 3))
    g.setIndex(tri)
    g.computeVertexNormals()
    const mesh = new T.Mesh(g, glassMat)
    mesh.renderOrder = 1
    group.add(mesh)
  }
  for (const z of [-D / 2, D / 2]) {
    pane([[-L / 2, 0, z], [L / 2, 0, z], [L / 2, H, z], [-L / 2, H, z]])
    pane([[-L / 2, H, z], [L / 2, H, z], [L / 2, R, 0], [-L / 2, R, 0]])
  }
  for (const x of [-L / 2, L / 2]) pane([[x, 0, -D / 2], [x, 0, D / 2], [x, H, D / 2], [x, R, 0], [x, H, -D / 2]])

  const hemi = new T.HemisphereLight(k.hemi.sky, k.hemi.ground, k.hemi.intensity)
  const sun = new T.DirectionalLight(k.sun.colour, k.sun.intensity)
  sun.castShadow = true
  const s = k.sun.shadow
  sun.shadow.mapSize.set(s.map, s.map)
  Object.assign(sun.shadow.camera, { left: -s.half, right: s.half, top: s.half, bottom: -s.half, near: 1, far: s.far })
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias = s.bias
  const from = k.sun.from as number[]
  sun.position.set(from[0] * s.far / 2, from[1] * s.far / 2, from[2] * s.far / 2)
  sun.target.position.set(0, 0, 0)
  added = [group, hemi, sun, sun.target]
  for (const o of added) plugins.render3d.scene.add(o)
}

export function tick(me: Row, plugins: Plugins) {
  const { ui, wire } = plugins
  const k = def(wire, me.kind)
  const c = k.caption
  const text = (key: string, style: string, at: number[], words: string) => {
    const t = ui.show('caption', key, () => new ui.PIXI.Text({ text: '', style: ui.style(style) })) as InstanceType<typeof ui.PIXI.Text>
    t.position.set(at[0], at[1])
    t.text = words
  }
  const plants = wire.rows.filter(r => r.kind === 'plant')
  const grown = plants.reduce((n, p) => n + p.data.grown, 0) / Math.max(1, plants.length)
  text('title', 'caption.title', c.title, 'the greenhouse')
  text('plants', 'caption.text', c.lines, `${plants.length} plants, ${Math.round(grown * 100)}% grown, ${plugins.plants3d.cards()} cards`)
  text('pace', 'caption.text', [c.lines[0], c.lines[1] + c.line], me.data.hurried ? `growing ×${k.hurry}` : `growing ×${k.grow}`)
  text('keys', 'caption.keys', [c.lines[0], c.lines[1] + 2 * c.line + 4], k.help)
}

export function remove(plugins: Plugins) {
  for (const o of added) {
    plugins.render3d.scene.remove(o)
    o.traverse(x => {
      const mesh = x as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.geometry.dispose()
      ;(mesh.material as THREE.Material).dispose()
    })
  }
  added = []
}
