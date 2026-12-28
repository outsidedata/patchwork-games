// Stage Rally on a page in node, entered as `dev.html?scene=stagerally` enters it and played with the keys:
// from the menu to the stages, to another stage, picking it, picking another after it, and back.
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import type { Client } from '#engine/browser.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { keyCode } from '#plugins/player/player.plugin.ts'
import { sim } from './demo_gameui.sim.ts'
import file from './demo_gameui.scene.json' with { type: 'json' }
import defs from './assets/demo_gameui.json' with { type: 'json' }

// The page's listeners, by type, so a key can be pressed; and blank pictures, since node decodes none.
const heard: { type: string; f: (e: unknown) => void }[] = []
beforeAll(() => {
  vi.stubGlobal('addEventListener', (type: string, f: (e: unknown) => void) => { heard.push({ type, f }) })
  vi.stubGlobal('removeEventListener', () => {})
  vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 64, height: 36 }) })) as never)
})
afterAll(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

test('from the menu to a picked stage with the keys, another picked after it, and back to the menu', async () => {
  const scene = structuredClone(file) as Scene
  scene.prefabs.scenemanager.entry = 'stagerally'
  const truth = boot(scene, sim)
  await load(truth, import.meta.url)
  const page = view(link(loopback(accept(manager(truth)))), scene, import.meta.url, (me: Client) => {
    me.plugins.ui.canvas = { addEventListener() {}, removeEventListener() {}, style: {}, remove() {} }
  })
  const frames = async (n: number) => { for (let i = 0; i < n; i++) { page.input(); truth.step(scene.prefabs.engine.dt); await page.frame() } }
  const press = async (...keys: string[]) => {
    for (const key of keys) {
      for (const type of ['keydown', 'keyup']) for (const l of heard.filter(l => l.type === type)) l.f({ key, code: keyCode(key), repeat: false, preventDefault() {} })
      await frames(2)
    }
  }
  for (let i = 0; i < 40 && !page.client?.plugins.ui?.modal(); i++) await frames(1)
  const { ui, store } = page.client!.plugins
  const on = (panel: string, key: string) => ui.focused(ui.panel(panel).getChildByLabel(key))
  const name = () => (ui.panel('rallystages').getChildByLabel('name') as PIXI.Text).text
  const { stages } = defs.rallystages
  const first = store.get('rally.stage') as number

  expect(ui.modal()).toBe('rallymenu')
  expect(on('rallymenu', 'go')).toBe(true)
  await press('Enter')
  expect(ui.modal()).toBe('rallystages')
  expect(name()).toBe(stages[first].name)

  // Across to the bank and down to its last stage, which pressing shows, and back across to pick it.
  await press('ArrowRight', 'ArrowRight', ...stages.map(() => 'ArrowDown'), 'Enter')
  const last = stages.length - 1
  expect(name()).toBe(stages[last].name)
  expect(store.get('rally.picked')).toBe(-1)
  await press('ArrowLeft', 'ArrowLeft', 'ArrowLeft')
  expect(on('rallystages', 'drive')).toBe(true)
  await press('Enter')
  expect(store.get('rally.picked')).toBe(last)

  store.set('rally.stage', 0)
  await press('Enter')
  expect(store.get('rally.picked')).toBe(0)

  await press('Escape')
  expect(ui.modal()).toBe('rallymenu')
  page.close()
})
