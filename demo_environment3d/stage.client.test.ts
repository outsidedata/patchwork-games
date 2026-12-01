// The stage drawn on a page of the game, as index.html makes one, with no canvas: one mesh for each of
// its definition's things, dressed, of its colour, roughness and metalness, standing at its `at` and
// casting shadows, over a ground that shows only shadows; the field's HDRI, decoded from its file,
// lighting the scene and drawn behind it as environment3d's world says; the camera going round its
// orbit; and everything taken off and disposed when the page's client closes.
import { expect, test } from 'vitest'
import * as THREE from 'three'
import { boot, type Scene } from '#engine/engine.ts'
import type { Client } from '#engine/browser.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_environment3d.sim.ts'
import file from './demo_environment3d.scene.json' with { type: 'json' }
import main from './main.scene.json' with { type: 'json' }
import defs from './assets/demo_environment3d.json' with { type: 'json' }

const DT = file.prefabs.engine.dt
// The player plugin listens on the page, and node has none.
;(globalThis as any).addEventListener = () => {}
;(globalThis as any).removeEventListener = () => {}
const mount = (_me: Client) => {}

test('the stage\'s things stand lit by the field\'s HDRI, which is drawn behind them, and the camera goes round', async () => {
  const truth = boot(structuredClone(file) as Scene, sim)
  await load(truth, import.meta.url)
  const page = view(link(loopback(accept(manager(truth)))), file as Scene, import.meta.url, mount)
  const frames = async (k: number) => { for (let i = 0; i < k; i++) { truth.step(DT); await page.frame() } }
  const r3 = () => page.client!.plugins.render3d
  await frames(3)
  await new Promise<void>(ok => { const wait = async () => (r3().scene.environment ? ok() : (await frames(1), setTimeout(wait, 5))); void wait() })
  const scene: THREE.Scene = r3().scene

  const meshes = scene.children.filter((o): o is THREE.Mesh => (o as THREE.Mesh).isMesh)
  const [ground, ...things] = meshes
  expect(ground.material).toBeInstanceOf(THREE.ShadowMaterial)
  expect([(ground.material as THREE.ShadowMaterial).opacity, ground.receiveShadow]).toEqual([defs.stage.ground.shadow, true])
  expect(things.map(m => [m.position.toArray(), (m.material as THREE.MeshStandardMaterial).roughness, (m.material as THREE.MeshStandardMaterial).metalness, '#' + (m.material as THREE.MeshStandardMaterial).color.getHexString(), m.castShadow]))
    .toEqual(defs.stage.things.map(t => [t.at, t.roughness, t.metalness, t.colour, true]))
  expect(things.map(m => m.geometry.type)).toEqual(defs.stage.things.map(t => (t.shape === 'knot' ? 'TorusKnotGeometry' : 'SphereGeometry')))
  // dressed: render3d's splices reach them
  for (const m of things) expect((m.material as THREE.Material).customProgramCacheKey()).not.toBe(new THREE.MeshStandardMaterial().customProgramCacheKey())

  // the HDRI, decoded for real from the game's .hdr: 2048 × 1024 half floats, its sun past 1
  const hdri = main.world.environment3d.hdri
  const env = scene.environment as THREE.DataTexture
  expect([env.image.width, env.image.height, env.type, env.mapping]).toEqual([2048, 1024, THREE.HalfFloatType, THREE.EquirectangularReflectionMapping])
  expect((env.image.data as Uint16Array).reduce((m, h) => Math.max(m, THREE.DataUtils.fromHalfFloat(h)), 0)).toBeGreaterThan(1000)
  expect([scene.environmentIntensity, scene.background, scene.backgroundIntensity]).toEqual([hdri.light, env, hdri.background])

  // the camera goes round `look` at its radius and height
  const { look, radius, height } = defs.stage.orbit
  const at = () => r3().camera.position.clone()
  const before = at()
  await frames(30)
  const after = at()
  expect(after.distanceTo(before)).toBeGreaterThan(0)
  for (const p of [before, after]) {
    expect(Math.hypot(p.x - look[0], p.z - look[2])).toBeCloseTo(radius, 6)
    expect(p.y).toBeCloseTo(look[1] + height, 6)
  }

  page.close()
  expect(scene.children.filter(o => (o as THREE.Mesh).isMesh)).toEqual([])
  expect([scene.environment, scene.background]).toEqual([null, null])
})
