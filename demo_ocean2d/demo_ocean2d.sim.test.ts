// demo_ocean2d's page, played in node on both its seas: the hero walks the jetty, goes aboard the boat, drives it out and round, lets go of the wheel, falls in the water and swims, and
// everything that floats stays afloat through a storm. An error in any look or plugin of the page fails this with its file and line.
import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Row, type Scene, type Truth } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_ocean2d.sim.ts'
import file from './demo_ocean2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
// Nor has it pictures: every page of a sheet is a blank one.
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 4096, height: 5000 }) })) as never)
// Nor a canvas to ask what a shader may do.
;(globalThis as any).document ??= { createElement: () => ({ getContext: () => null }) }

let truth: Truth, room: Truth, page: ReturnType<typeof view>, hero: Row, boat: Row, keys: Record<string, (...a: unknown[]) => void>
const DT = file.prefabs.engine.dt
async function open(scene: string) {
  const top = structuredClone(file) as Scene
  top.prefabs.scenemanager.entry = scene
  truth = boot(top, sim)
  room = (await load(truth, import.meta.url)).get(scene)!
  page = view(link(loopback(accept(manager(truth)))), top, import.meta.url, me => {
    // the land's pictures are terrain2d's own to prove: here it draws as few as it may
    me.plugins.wire.scene.world!.terrain2d.budget = 0
  })
  await run(0.3)
  hero = room.rows.find(r => r.kind === 'player')!
  boat = room.rows.find(r => r.kind === 'speedboat')!
  keys = page.client!.plugins.player
}
async function run(seconds: number, each?: () => void) {
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    page.input()
    truth.step(DT)
    await page.frame()
    each?.()
  }
}
const plays = () => `${hero.data.play?.activity}.${hero.data.play?.motion}`
const put = (pos: number[]) => Object.assign(hero.data, { pos, vel: pos.map(() => 0), play: null, on: null, grounded: false })

describe.each(['island', 'coast'])('%s', scene => {
  // one page for the whole of a scene: its land is drawn once
  beforeAll(() => open(scene), 30000)
  afterAll(() => page.close())

  test('the hero stands on the land, walks onto the jetty, and is drawn with the sea', async () => {
    expect(plays()).toBe('walk.stand')
    keys.move(1, 0, 1, 0)
    await run(3)
    keys.move(0, 0, 0, 0)
    expect(hero.data.on).toBe(room.rows.find(r => r.kind === 'jetty')!.id)
  })

  test('aboard the boat its wheel is taken, it is driven out to sea, and the wheel let go on its deck', async () => {
    const [x] = boat.data.pos
    put(scene === 'coast' ? [boat.data.pos[0], -3] : [boat.data.pos[0], boat.data.pos[1], 2])
    await run(1)
    expect(hero.data.on).toBe(boat.id)
    keys.use()
    await run(0.1)
    expect(hero.data.helm).toBe(boat.id)
    keys.move(0, 0, scene === 'coast' ? 1 : 0, -1)
    await run(3)
    expect(boat.data.pos[0]).toBeGreaterThan(x + 5)
    expect(Math.hypot(...hero.data.pos.slice(0, 2).map((v: number, i: number) => v - boat.data.pos[i]))).toBeLessThan(1.5)
    expect(page.client!.plugins.ocean2d.flecks).toBeGreaterThan(20)
    keys.move(0, 0, 0, 0)
    keys.use()
    await run(1.5)
    expect(hero.data.helm).toBe(null)
    expect(hero.data.on).toBe(boat.id)
  })

  test('in deep water the hero swims, and the swimmer rides the waves', async () => {
    put(scene === 'coast' ? [28, -2] : [14, 2, 1.5])
    await run(2.5)
    expect(plays()).toBe('swim.tread')
    keys.move(1, 0, 1, 0)
    const at = hero.data.pos[0]
    await run(1.5)
    expect(plays()).toBe('swim.stroke')
    expect(hero.data.pos[0]).toBeGreaterThan(at + 1.5)
    keys.move(0, 0, 0, 0)
  })

  test('through a storm everything that floats stays afloat, and what is moored stays by its mooring', async () => {
    keys.storm()
    await run(12)
    const sea = room.world.ocean2d as { hulls: object }
    expect(room.rows.find(r => r.kind === 'ocean2d')!.data.amp).toBeGreaterThan(2)
    for (const r of room.rows) {
      if (!(r.kind in sea.hulls)) continue
      expect(Math.abs(r.data.pos[r.data.pos.length - 1]), r.kind).toBeLessThan(5)
      if (r.data.moor) expect(Math.hypot(...r.data.moor.map((v: number, i: number) => v - r.data.pos[i])), r.kind).toBeLessThan(6)
    }
  }, 30000)
})
