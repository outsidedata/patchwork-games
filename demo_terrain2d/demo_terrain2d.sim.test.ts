// demo_terrain2d's page, played in node on both lands: in the valley the hero goes up the ramp onto the high ground, along it and
// off its edge, and wades the river; in the hills it walks over the hill, down into the pond and out, and into the cave. An
// error in any look or plugin of the page fails this. On the land with no end the hero goes far off, and the page holds no more of it than it did.
import { expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_terrain2d.sim.ts'
import file from './demo_terrain2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none. Nor has it pictures: each is a blank one.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 2048, height: 4096 }) })) as never)

async function open(scene: string) {
  const top = structuredClone(file) as Scene
  top.prefabs.scenemanager.entry = scene
  const truth = boot(top, sim), room = (await load(truth, import.meta.url)).get(scene)!
  const page = view(link(loopback(accept(manager(truth)))), top, import.meta.url, () => {})
  const run = async (seconds: number, each?: () => void) => { for (let i = 0; i < Math.round(seconds * 60); i++) { page.input(); truth.step(file.prefabs.engine.dt); await page.frame(); each?.() } }
  await run(0.3)
  const me = room.rows.find(r => r.kind === 'player')!.data
  return { run, me, page, keys: page.client!.plugins.player, at: (pos: number[]) => Object.assign(me, { pos, vel: pos.map(() => 0), play: null, on: null, grounded: false }) }
}

test('the valley', async () => {
  const { run, me, keys, at, page } = await open('valley')
  expect(page.client!.plugins.render2d.layer('under').children.length).toBeGreaterThan(10)
  at([-8, -4, 0.5])
  keys.move(0, -1)
  await run(4.5)
  expect(me.pos[2]).toBeGreaterThan(1)
  keys.move(0, 0)
  at([11, -1, 0])
  await run(1)
  expect(me.pos[2]).toBeLessThan(-1)
})

test('the hills', async () => {
  const { run, me, keys, at } = await open('hills')
  keys.move(1, 0)
  let high = 0
  await run(9, () => { high = Math.min(high, me.pos[1]) })
  expect(high).toBeLessThan(-1.8)
  at([19, -1.5])
  let low = 0
  await run(8, () => { low = Math.max(low, me.pos[1]) })
  expect(low).toBeCloseTo(1.9, 1)
  at([39, -0.5])
  await run(3)
  expect(me.pos[1]).toBeCloseTo(2.6)
})

test('the land with no end', async () => {
  const { run, me, keys, at, page } = await open('endless'), { render2d } = page.client!.plugins, squares = () => render2d.layer('under').children.length
  // what a view and its margins take, and never the land behind
  const few = () => { expect(squares()).toBeGreaterThan(10); expect(squares()).toBeLessThan(200) }
  few()
  for (const [x, y] of [[500, 0], [500, 900], [-3000, 900], [0, 0]]) {
    at([x, y, 8])
    await run(1.3)
    expect(me.pos[2]).toBeGreaterThan(-3)
    expect(me.grounded).toBe(true)
    few()
  }
  const from = [...me.pos]
  keys.move(1, 0)
  await run(2)
  expect(Math.hypot(me.pos[0] - from[0], me.pos[1] - from[1])).toBeGreaterThan(1.5)
}, 30000)
