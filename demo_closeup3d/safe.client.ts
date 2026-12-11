// The safe drawn: item3d's `mesh` of the item `safe` on render3d's scene where the row stands. Once the row is `open`
// it is posed by item3d's `pose` with its own clips `unlocked` and `open`, each held at its end: the safe stands open.
import type * as THREE from 'three'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'

const drawn = new Map<number, THREE.Object3D>()

// nothing is made before the item has landed: `tick` makes it
export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const item3d = plugins.item3d
  let object = drawn.get(row.id)
  if (!object) {
    if (!item3d.ready('safe')) return
    object = item3d.mesh('safe') as THREE.Object3D
    plugins.render3d.scene.add(object)
    drawn.set(row.id, object)
  }
  object.position.fromArray(row.data.pos)
  object.quaternion.fromArray(row.data.rot)
  if (row.data.open) item3d.pose(object, [{ clip: 'unlocked', t: Infinity }, { clip: 'open', t: Infinity }])
}

export function remove(plugins: Plugins) {
  const live = new Set((plugins.wire.rows as Row[]).map(r => r.id))
  for (const [id, object] of drawn) if (!live.has(id)) { object.removeFromParent(); drawn.delete(id) }
}
