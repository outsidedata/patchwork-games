// demo_world2d's page, played in node: the hero opens the sun room's door and walks in, and the room opens and the rest stay shut; upstairs, the room under it
// is shut again; the lever opens the two doors it is linked to; the hearth burns while its room is open; and the place's people go about their day.
// An error in any look or plugin of the page fails this.
import { beforeEach, expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Row, type Scene, type Truth } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { placeOf } from '#plugins/world2d/world2d.sim.ts'
import { sim } from './demo_world2d.sim.ts'
import file from './demo_world2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none. Nor has it pictures: each is a blank one.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
// PixiJS asks a canvas what precision a shader may have.
;(globalThis as any).document ??= { createElement: () => ({ getContext: () => null }) }
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 2048, height: 2048 }) })) as never)

let room: Truth, me: Row['data'], keys: Record<string, (...a: unknown[]) => void>, plugins: Record<string, any>, run: (seconds: number, each?: () => void) => Promise<void>, named: (n: string) => number
const place = (pos: number[], facing = 0.25) => Object.assign(me, { pos, facing, vel: [0, 0, 0], on: null, grounded: false })

beforeEach(async () => {
  const truth = boot(file as Scene, sim)
  room = (await load(truth, import.meta.url)).get('lab')!
  const page = view(link(loopback(accept(manager(truth)))), file as Scene, import.meta.url, () => {})
  run = async (seconds, each) => { for (let i = 0; i < Math.round(seconds * 60); i++) { page.input(); truth.step(file.prefabs.engine.dt); await page.frame(); each?.() } }
  await run(0.5)
  me = room.rows.find(r => r.kind === 'player')!.data
  plugins = page.client!.plugins
  keys = plugins.player
  const { rooms } = placeOf(room)
  named = n => rooms.findIndex(r => r.name === n)
})

test('a shut door stops the hero; opened, it lets them into the sun room, which opens', async () => {
  keys.move(0, -1)
  await run(3)
  expect(me.pos[1]).toBeGreaterThan(-6.3)
  place([9.08, -5.2, 0])
  keys.move(0, 0)
  await run(0.2)
  me.facing = 0.25
  keys.use()
  await run(1.6)
  keys.move(0, -1)
  await run(3)
  expect(me.pos[1]).toBeLessThan(-7)
  const sunroom = named('sun room/building')
  expect(plugins.world2d.room()).toBe(sunroom)
  expect(plugins.world2d.open[sunroom]).toBe(1)
  expect(plugins.world2d.open.filter((v: number) => v > 0)).toHaveLength(1)
  // out again, and it shuts
  place([9.08, -3, 0])
  await run(0.1)
  keys.move(0, 0)
  await run(1)
  expect(plugins.world2d.open[sunroom]).toBe(0)
})

test('the two rooms open together through their doorway, and of two storeys only the one the hero is on', async () => {
  place([18, -8.6, 0.1])
  await run(1)
  expect(plugins.world2d.open[named('two rooms/west building')]).toBe(1)
  expect(plugins.world2d.open[named('two rooms/east building')]).toBe(1)
  place([64.8, -8, 0.1])
  await run(1)
  expect([plugins.world2d.open[named('stairwell/lower floor')], plugins.world2d.over[named('stairwell/upper floor')]]).toEqual([1, 1])
  place([64, -12.8, 3.4])
  await run(1)
  expect(me.pos[2]).toBeCloseTo(3.2, 1)
  expect([plugins.world2d.open[named('stairwell/lower floor')], plugins.world2d.open[named('stairwell/upper floor')], plugins.world2d.over[named('stairwell/upper floor')]]).toEqual([0, 1, 0])
})

test('the hero climbs the stair to the upper floor', async () => {
  place([61.62, -7.4, 0.1])
  keys.move(0, -1)
  await run(5)
  expect(me.pos[2]).toBeGreaterThan(2.9)
  expect(plugins.world2d.room()).toBe(named('stairwell/upper floor'))
})

test('the lever opens both of its doors', async () => {
  place([83.36, -3.9, 0])
  await run(0.1)
  me.facing = 0.25
  keys.use()
  await run(1.6)
  const { things } = room.rows.find(r => r.kind === 'world2d')!.data
  expect([things['lever room/west door'].state, things['lever room/east door'].state, things['sun room/door'].state]).toEqual(['open', 'open', 'shut'])
})

test('the hearth burns while its room is open', async () => {
  expect(plugins.particle2d.count ?? 0).toBe(0)
  place([34.5, -9, 0.1])
  await run(1.5)
  expect(plugins.particle2d.count).toBeGreaterThan(3)
})

test('the people of the place walk between their landmarks and talk there', async () => {
  const people = room.rows.filter(r => r.kind === 'person'), doing = new Set<string>(), was = people.map(r => [...r.data.pos]), far = people.map(() => 0)
  expect(people.length).toBe(8)
  await run(20, () => people.forEach((r, i) => { doing.add(r.data.clip); far[i] = Math.max(far[i], Math.hypot(r.data.pos[0] - was[i][0], r.data.pos[1] - was[i][1])) }))
  expect([...doing]).toEqual(expect.arrayContaining(['walk', 'talk']))
  expect(far.filter(d => d > 1).length).toBeGreaterThan(4)
})
