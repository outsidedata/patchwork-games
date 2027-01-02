// demo_grass2d's page, played in node in each of its scenes: an error in any look or plugin of the page fails it. In each, what the seat plays
// as goes through the grass and is among the things gpgpu2d holds for it. The blades are drawn on a GPU, which node has not got.
import { expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_grass2d.sim.ts'
import file from './demo_grass2d.scene.json' with { type: 'json' }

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

test.each([['meadow', 'round'], ['drive', 'convex'], ['hills', 'convex']])('%s', async (scene, word) => {
  const { run, me, plugins } = await open(scene), was = [...me.pos]
  plugins.player.move(1, scene === 'drive' ? -1 : 0)
  await run(1.5)
  expect(Math.hypot(me.pos[0] - was[0], me.pos[1] - was[1])).toBeGreaterThan(1)
  const things = plugins.gpgpu2d.shader(plugins, 'grass2d').things()
  expect(things.map((t: object) => Object.keys(t)[0])).toEqual([word])
  expect(Object.keys(plugins.grass2d.file.grasses)).toEqual(['meadow', 'wheat'])
})
