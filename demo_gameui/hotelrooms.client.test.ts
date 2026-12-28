// Grand Hotel on a page in node, entered as `dev.html?scene=grandhotel` enters it and played with the keys:
// from the menu to the hotels, another brought to the middle and picked, another after it, and back.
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

test('from the menu to a picked hotel with the keys, another picked after it, and back to the menu', async () => {
  const scene = structuredClone(file) as Scene
  scene.prefabs.scenemanager.entry = 'grandhotel'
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
  const name = () => (ui.panel('hotelrooms').getChildByLabel('name') as PIXI.Text).text
  const { hotels } = defs.hotelrooms
  const [left, middle, right] = store.get('hotel.order') as number[]

  expect(ui.modal()).toBe('hotelmenu')
  expect(on('hotelmenu', 'go')).toBe(true)
  await press('Enter')
  expect(ui.modal()).toBe('hotelrooms')
  expect(on('hotelrooms', 'checkin')).toBe(true)
  expect(name()).toBe(hotels[middle].name)

  // Across to the hotel on the left, which pressing brings to the middle, and back to check in to it.
  await press('ArrowLeft', 'Enter')
  expect(name()).toBe(hotels[left].name)
  expect(store.get('hotel.picked')).toBe(-1)
  await press('ArrowRight', 'Enter')
  expect(store.get('hotel.picked')).toBe(left)
  expect(ui.panel('hotelrooms').getChildByLabel('tag.1')).not.toBeNull()

  // The one on the right, by way of the second button, and the first hotel is picked no longer.
  await press('ArrowRight', 'ArrowRight', 'Enter')
  expect(name()).toBe(hotels[right].name)
  await press('ArrowLeft', 'ArrowLeft', 'Enter')
  expect(store.get('hotel.picked')).toBe(right)
  expect(ui.panel('hotelrooms').getChildByLabel('tag.2')).toBeNull()

  await press('Escape')
  expect(ui.modal()).toBe('hotelmenu')
  page.close()
})
