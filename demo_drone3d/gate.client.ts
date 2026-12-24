// The mark on the gate to fly next: a frame lit in its definition's `mark.colour`, `mark.width` metres wide,
// round the opening, shown while the seat's own drone has this gate's `order` in its `next`.
import type * as THREE from 'three'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { possessed } from '#plugins/player/player.plugin.ts'

// Metres the mark stands proud of the gate's own posts and bars, front and back.
const DEEP = 0.36
let mark: THREE.Group

export function setup(row: Row, plugins: Plugins) {
  const { THREE: T, scene } = plugins.render3d
  const { size: [wide, tall], mark: { colour, width } } = def(plugins.wire, row.kind)
  const lit = new T.MeshBasicMaterial({ color: colour })
  mark = new T.Group()
  for (const side of [-1, 1]) {
    const post = new T.Mesh(new T.BoxGeometry(width, tall + 2 * width, DEEP), lit)
    post.position.x = (side * (wide + width)) / 2
    const bar = new T.Mesh(new T.BoxGeometry(wide, width, DEEP), lit)
    bar.position.y = (side * (tall + width)) / 2
    mark.add(post, bar)
  }
  mark.position.fromArray(row.data.pos)
  mark.rotation.y = row.data.yaw
  scene.add(mark)
}

export function tick(row: Row, plugins: Plugins) {
  mark.visible = possessed(plugins.wire.rows)?.data.next === row.data.order
}

export function remove(plugins: Plugins) {
  plugins.render3d.scene.remove(mark)
}
