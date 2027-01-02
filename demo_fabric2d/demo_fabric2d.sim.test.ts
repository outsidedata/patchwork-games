// demo_fabric2d's page, played in node in each of its scenes: an error in any look or plugin of the page fails it. The hero walks, and its cape is held by its head. The cloth is moved on a GPU,
// which node has not got.
import { expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { sources } from '#plugins/motion2d/motion2d.fabric2d.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_fabric2d.sim.ts'
import file from './demo_fabric2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none. Nor has it pictures: each is a blank one.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
// a shader is made with no canvas to draw on
;(globalThis as any).document ??= { createElement: () => ({ getContext: () => null }) }
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 2048, height: 4096 }) })) as never)

async function open(scene: string) {
  const top = structuredClone(file) as unknown as Scene
  top.prefabs.scenemanager.entry = scene
  const truth = boot(top, sim), room = (await load(truth, import.meta.url)).get(scene)!
  const page = view(link(loopback(accept(manager(truth)))), top, import.meta.url, () => {})
  const run = async (seconds: number) => { for (let i = 0; i < Math.round(seconds * 60); i++) { page.input(); truth.step(file.prefabs.engine.dt); await page.frame() } }
  await run(0.3)
  return { run, room, page, me: room.rows.find(r => r.kind === 'player')!.data, plugins: page.client!.plugins }
}

test.each(['yard', 'yard_topdown', 'wall'])('%s', async scene => {
  const { run, me, page } = await open(scene), was = [...me.pos]
  page.client!.plugins.player.move(1, 0)
  await run(1.5)
  expect(Math.hypot(me.pos[0] - was[0], me.pos[1] - was[1])).toBeGreaterThan(1)
  const hero = sources(page.client!.plugins).find(t => t.of === 'player')!, head = hero.point('Head')!
  expect(Math.abs(head[0] - me.pos[0])).toBeLessThan(0.6)
  expect(scene === 'wall' ? me.pos[1] - head[1] : head[2] - me.pos[2]).toBeGreaterThan(1)
})
