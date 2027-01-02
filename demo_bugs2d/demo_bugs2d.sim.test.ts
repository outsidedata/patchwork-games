// demo_bugs2d's page, played in node in each of its scenes: an error in any look or plugin of the page fails it. The bugs keep near where they live, and some have landed after a while; and the web is built. The swarms
// are moved on a GPU, which node has not got.
import { expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_bugs2d.sim.ts'
import file from './demo_bugs2d.scene.json' with { type: 'json' }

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

test.each(['garden', 'garden_topdown', 'porch'])('%s', async scene => {
  const { run, room } = await open(scene), bugs = room.rows.filter(r => r.kind === 'butterfly')
  for (let i = 0; i < 60 * 9; i++) room.step(1 / 60)
  await run(0.5)
  expect(bugs.some(r => r.data.state === 'perch')).toBe(true)
  for (const { data: d } of bugs) expect(Math.abs(d.pos[0] - d.home[0])).toBeLessThan(10)
  expect(room.rows.find(r => r.kind === 'web')!.data.spun).toBeGreaterThan(9)
})
