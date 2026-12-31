// fields' mod for terrain3d, on the game's own farmland scene: a page on the loopback, as `index.html` makes one, with
// render3d handed a canvas stand-in. The ground's program draws a point by the read terrain3d writes for the layer its
// field is, one for each crop the field file names, and lays the hedge's over the edges.
import { expect, test } from 'vitest'
import * as THREE from 'three'
import { boot, type Scene } from '#engine/engine.ts'
import type { Client } from '#engine/browser.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from '../../demo_terrain3d.sim.ts'
import file from '../../demo_terrain3d.scene.json' with { type: 'json' }
import farmland from '../../assets/farmland.json' with { type: 'json' }

;(globalThis as any).addEventListener = () => {}
;(globalThis as any).removeEventListener = () => {}
const here = new URL('../../', import.meta.url).href
const surface = () => ({ addEventListener() {}, removeEventListener() {}, style: {} as any, width: 1280, height: 720, remove() {} })

test('each field is drawn by the read of a layer the field file names, and the hedge by its own', async () => {
  const top = structuredClone(file) as Scene
  top.prefabs!.scenemanager.entry = 'farmland'
  const truth = boot(top, sim)
  await load(truth, here)
  const page = view(link(loopback(accept(manager(truth)))), top, here, (me: Client) => { me.plugins.render3d.canvas = surface() })
  let material: THREE.Material | undefined
  for (let i = 0; i < 20 && !material; i++) {
    truth.step(1 / 60)
    await page.frame()
    material = page.client?.plugins.terrain3d?.rings[0]?.mesh.material as THREE.Material | undefined
  }
  const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader }
  material!.onBeforeCompile(shader as any, undefined as any)
  const names = farmland.ground.layers.map(l => l.name)
  const { crops, hedge } = farmland.ground.layers.find(l => l.name === 'fields')!.fields!
  const body = shader.fragmentShader.split(`void tdRead${names.indexOf('fields')}(`)[1]
  for (const name of [...crops, hedge.layer]) expect(body).toContain(`tdRead${names.indexOf(name)}(p,`)
}, 60_000)
