// range: the browser's half, the twine round each bale. solids draws the bale (its `world.shapes3d` kind's `look`); this
// lays a band round it for each of its definition's `bands`, how far up it as a share of its height, each `band` metres
// deep, standing `proud` metres off the straw, in its `colour`. A bale whose row ends loses its bands; `close` takes
// every one.
import type * as THREE from 'three'
import type { Plugins } from '#engine/browser.ts'
import type { Row } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'

export function range() {
  const drawn = new Map<number, THREE.Group>()
  const made: { dispose(): void }[] = []

  function draw(plugins: Plugins, r: Row): THREE.Group {
    const T: typeof THREE = plugins.render3d.THREE
    const k = def(plugins.wire, r.kind), { cylinder } = plugins.wire.scene.world!.shapes3d.kinds[r.kind].shape
    const group = new T.Group()
    const twine = plugins.render3d.dress(new T.MeshStandardMaterial({ color: k.colour, roughness: 1 })) as THREE.Material
    const hoop = new T.CylinderGeometry(cylinder.radius + k.proud, cylinder.radius + k.proud, k.band, 32, 1, true)
    made.push(twine, hoop)
    for (const up of k.bands as number[]) {
      const band = new T.Mesh(hoop, twine)
      band.position.y = up * cylinder.height
      band.receiveShadow = true
      group.add(band)
    }
    group.position.fromArray(r.data.pos)
    plugins.render3d.scene.add(group)
    return group
  }

  return {
    tick(plugins: Plugins) {
      const seen = new Set<number>()
      for (const r of plugins.wire.rows as Row[]) {
        if (r.kind !== 'bale') continue
        seen.add(r.id)
        if (!drawn.has(r.id)) drawn.set(r.id, draw(plugins, r))
      }
      for (const [id, g] of drawn) if (!seen.has(id)) { g.removeFromParent(); drawn.delete(id) }
    },
    close() {
      for (const g of drawn.values()) g.removeFromParent()
      for (const m of made) m.dispose()
      drawn.clear()
    },
  }
}
