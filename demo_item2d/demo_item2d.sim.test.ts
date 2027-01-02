// demo_item2d's page, played in node: the worker stoops for the wrench, holds it, its sheet drawn over the worker's own at the
// same frame, and puts it down; the soldier's cap, shield and sword are drawn over the soldier; and an item is turned.
import { expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_item2d.sim.ts'
import file from './demo_item2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none. Nor has it pictures: every page of a sheet is a blank one.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 4096, height: 4096 }) })) as never)

test('a wrench is taken up, drawn in the hand, and put down', async () => {
  const truth = boot(file as Scene, sim), room = (await load(truth, import.meta.url)).get('yard')!
  const page = view(link(loopback(accept(manager(truth)))), file as Scene, import.meta.url, () => {})
  const run = async (steps: number) => { for (let i = 0; i < steps; i++) { page.input(); truth.step(file.prefabs.engine.dt); await page.frame() } }
  await run(30)
  const { player, render2d, loader } = page.client!.plugins
  const row = (kind: string) => room.rows.find(r => r.kind === kind)!
  const me = row('player').data
  // the sprites drawn for a row, the body's own first, and the sheets their pictures are cut from
  const drawn = (pos: number[]) => {
    const [x, y] = render2d.place(pos).map(Math.round)
    return (render2d.layer('things').children as PIXI.Container[]).filter(c => c.x === x && c.y === y && c.children.length).flatMap(c => c.children.filter(s => s.visible)) as PIXI.Sprite[]
  }
  const from = (sheet: string, s: PIXI.Sprite) => loader.get(sheet).pages.some((p: PIXI.Texture) => p.source === s.texture.source)

  me.pos = [2.2, 3, 0]
  await run(5)
  expect(drawn(me.pos).length).toBe(1)
  player.hand()
  await run(90)
  expect(me.holding).toEqual(['wrench'])
  expect(room.rows.some(r => r.kind === 'wrench')).toBe(false)
  const [body, held] = drawn(me.pos)
  expect(from('worker', body)).toBe(true)
  expect(from('worker_wrench', held)).toBe(true)

  // the torch and the sword are out of reach, so it is put down where the worker faces
  player.hand()
  await run(90)
  expect(me.holding).toEqual([])
  const { pos, facing } = row('wrench').data
  expect(Math.hypot(pos[0] - me.pos[0], pos[1] - me.pos[1])).toBeLessThan(0.7)
  player.turn()
  await run(2)
  expect(row('wrench').data.facing).toBeCloseTo((facing + 0.125) % 1)

  expect(drawn(row('soldier').data.pos).map((s, i) => from(['soldier', 'soldier_skullcap', 'soldier_shield', 'soldier_sword'][i], s))).toEqual([true, true, true, true])
  page.close()
})
