// The four role-playing designs on a page in node, each entered as `dev.html?scene=<design>` enters it and played
// from its title: a thing put on, taken off and used up, a skill learned, and a conversation that gives a quest which is
// then tracked. Each design is its own definitions and styles under the same screens, so each is played whole.
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import type { Client } from '#engine/browser.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { keyCode } from '#plugins/player/player.plugin.ts'
import { sim } from '../../demo_gameui.sim.ts'
import file from '../../demo_gameui.scene.json' with { type: 'json' }

// The page's listeners, by type, so a key can be pressed; and blank pictures, since node decodes none.
const heard: { type: string; f: (e: unknown) => void }[] = []
beforeAll(() => {
  vi.stubGlobal('addEventListener', (type: string, f: (e: unknown) => void) => { heard.push({ type, f }) })
  vi.stubGlobal('removeEventListener', () => {})
  vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 64, height: 36 }) })) as never)
})
afterAll(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

const home = new URL('../../', import.meta.url).href

async function played(design: string) {
  const scene = structuredClone(file) as Scene
  scene.prefabs.scenemanager.entry = design
  const truth = boot(scene, sim)
  await load(truth, home)
  const page = view(link(loopback(accept(manager(truth)))), scene, home, (me: Client) => {
    me.plugins.ui.canvas = { addEventListener() {}, removeEventListener() {}, style: {}, remove() {} }
  })
  const frames = async (n: number) => { for (let i = 0; i < n; i++) { page.input(); truth.step(scene.prefabs.engine.dt); await page.frame() } }
  const press = async (key: string) => {
    for (const type of ['keydown', 'keyup']) for (const l of heard.filter(l => l.type === type)) l.f({ key, code: keyCode(key), repeat: false, preventDefault() {} })
    await frames(2)
  }
  for (let i = 0; i < 60 && !page.client?.plugins.ui?.modal(); i++) await frames(1)
  const { ui, store } = page.client!.plugins
  const thing = (key: string) => ui.panel(ui.modal()).getChildByLabel(key) as PIXI.Container
  const tap = async (key: string) => { thing(key).emit('pointertap', {} as never); await frames(2) }
  return { page, ui, store, press, tap, thing }
}

test.each(['hearthguard', 'ashenvigil', 'azurepromise', 'perihelion'])('%s: gear, a skill, a conversation and its quest', async design => {
  heard.length = 0
  const { page, ui, store, press, tap, thing } = await played(design)
  const bag = () => store.get('rpg.bag') as (string | null)[], worn = () => store.get('rpg.worn') as Record<string, string | null>
  expect(ui.modal()).toBe('rpgtitle')
  await press('Enter')
  expect(ui.modal()).toBe('rpggear')

  // The first thing in the bag is told about, and Enter puts it on in place of what was worn there.
  const [first] = bag(), before = worn().weapon
  await press('Enter')
  expect([worn().weapon, bag()[0]]).toEqual([first, before])
  await press('Enter')
  expect(worn().weapon).toBe(null)
  expect(bag()).toContain(first)
  const potion = bag().indexOf('potion-a')
  await tap(`bag.${potion}`)
  await tap('act')
  expect(bag()).not.toContain('potion-a')

  await tap('tab.1')
  expect(ui.modal()).toBe('rpghero')
  const learned = store.get('rpg.learned') as string[], points = store.get('rpg.points') as number
  await press('Enter')
  expect((store.get('rpg.learned') as string[]).length).toBe(learned.length + 1)
  expect(store.get('rpg.points')).toBe(points - 1)
  await press('Escape')
  expect(ui.modal()).toBe('rpgtitle')

  const quests = store.get('rpg.quests') as string[], line = () => store.get('rpg.line') as string
  await tap('fresh')
  expect(ui.modal()).toBe('rpgtalk')
  // Always the last reply, which every line leads on from, to the one that opens the quest log.
  for (let n = 0; n < 8 && ui.modal() === 'rpgtalk'; n++) {
    let last = 0
    while (thing(`reply.${line()}.${last + 1}`)) last++
    await tap(`reply.${line()}.${last}`)
  }
  expect(ui.modal()).toBe('rpgquests')
  const [given] = store.get('rpg.quests') as string[]
  expect(quests).not.toContain(given)
  await press('Enter')
  expect(store.get('rpg.tracked')).toBe(given)
  page.close()
})
