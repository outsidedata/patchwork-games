// yard: the browser's half, the band round each post. solids draws the post (its `world.shapes3d` kind's `look`); this lays
// its definition's `band` round it, `at` of the way up it, `deep` metres high, standing `proud` metres off the wood. It is
// `colour`, and `lit` when the post is hit, fading back over `seconds`. `close` takes every one.
import type * as THREE from 'three'
import type { Plugins } from '#engine/browser.ts'
import type { Row } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'

type Band = { mesh: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshStandardMaterial>; hits: number; at: number }

export function yard() {
  const drawn = new Map<number, Band>()

  function make(plugins: Plugins, r: Row): Band {
    const T: typeof THREE = plugins.render3d.THREE
    const { band } = def(plugins.wire, r.kind), { radius, height } = plugins.wire.scene.world!.shapes3d.kinds[r.kind].shape.cylinder
    const mesh = new T.Mesh(
      new T.CylinderGeometry(radius + band.proud, radius + band.proud, band.deep, 24, 1, true),
      plugins.render3d.dress(new T.MeshStandardMaterial({ color: band.colour, roughness: 1, emissive: band.lit, emissiveIntensity: 0 })) as THREE.MeshStandardMaterial,
    )
    mesh.position.set(r.data.pos[0], r.data.pos[1] + band.at * height, r.data.pos[2])
    plugins.render3d.scene.add(mesh)
    return { mesh, hits: r.data.hits, at: -Infinity }
  }
  const drop = ({ mesh }: Band) => {
    mesh.removeFromParent()
    mesh.geometry.dispose()
    mesh.material.dispose()
  }

  return {
    tick(plugins: Plugins) {
      const now = performance.now() / 1000, seen = new Set<number>()
      for (const r of plugins.wire.rows as Row[]) {
        if (r.kind !== 'post') continue
        seen.add(r.id)
        let b = drawn.get(r.id)
        if (!b) drawn.set(r.id, (b = make(plugins, r)))
        if (r.data.hits > b.hits) b.at = now
        b.hits = r.data.hits
        b.mesh.material.emissiveIntensity = Math.max(0, 1 - (now - b.at) / def(plugins.wire, r.kind).band.seconds) * 2
      }
      for (const [id, b] of drawn) if (!seen.has(id)) { drop(b); drawn.delete(id) }
    },
    close() {
      for (const b of drawn.values()) drop(b)
      drawn.clear()
    },
  }
}
