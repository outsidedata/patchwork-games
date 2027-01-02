// demo_npc2d's page, played in node: the village goes about its day, unafraid of a hero with nothing in hand; a sword drawn sends the
// villagers running and brings a guard, which fights; the bell brings the guards; and a brute that comes down from the camp is met
// by a guard, and another takes its place. An error in any look or plugin of the page fails this.
import { beforeEach, expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Row, type Scene, type Truth } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_npc2d.sim.ts'
import file from './demo_npc2d.scene.json' with { type: 'json' }

const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1])

// The page binds its keys, and node has none. Nor has it pictures: each is a blank one.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 4096, height: 8192 }) })) as never)

let room: Truth, me: Row['data'], keys: Record<string, (...a: unknown[]) => void>, run: (seconds: number, each?: () => void) => Promise<void>
const all = (kind: string) => room.rows.filter(r => r.kind === kind)
const place = (r: Row, pos: number[]) => Object.assign(r.data, { pos, vel: [0, 0, 0], on: null, grounded: false, route: null })

beforeEach(async () => {
  const truth = boot(file as Scene, sim)
  room = (await load(truth, import.meta.url)).get('village')!
  const page = view(link(loopback(accept(manager(truth)))), file as Scene, import.meta.url, () => {})
  run = async (seconds, each) => { for (let i = 0; i < Math.round(seconds * 60); i++) { page.input(); truth.step(file.prefabs.engine.dt); await page.frame(); each?.() } }
  await run(0.5)
  me = all('player')[0].data
  keys = page.client!.plugins.player
})

test('the village goes about its day, and a hero with nothing in hand worries nobody', async () => {
  const walked = new Map<number, number>(), doing = new Set<string>(), was = new Map<number, number[]>()
  await run(15, () => {
    for (const r of room.rows) if (r.data.facts) {
      doing.add(`${r.kind} ${r.data.doing}`)
      walked.set(r.id, (walked.get(r.id) ?? 0) + far(r.data.pos, was.get(r.id) ?? r.data.pos))
      was.set(r.id, r.data.pos)
    }
  })
  expect([...doing]).toEqual(expect.arrayContaining(['farmer wander', 'oldwoman wander', 'blacksmith wander', 'guard patrol']))
  expect([...doing].filter(d => /guard fight|flee/.test(d))).toEqual([])
  for (const g of all('guard')) expect(walked.get(g.id)).toBeGreaterThan(5)
})

test('a sword drawn sends the villagers running and brings a guard to fight', async () => {
  const [farmer] = all('farmer'), [guard] = all('guard')
  place(farmer, [4, 7, 0.2])
  place(guard, [6, 5, 0.2])
  keys.draw()
  // both looking the hero's way as it is drawn
  await run(1.2, () => { if (!farmer.data.facts.armed) farmer.data.facing = 0.375; if (!guard.data.facts.armed) guard.data.facing = 0.5 })
  const doing = new Set<string>()
  await run(6, () => { doing.add(`farmer ${farmer.data.doing}`); doing.add(`guard ${guard.data.doing}`) })
  expect(doing).toContain('farmer flee')
  expect(doing).toContain('guard fight')
  expect(far(farmer.data.pos, me.pos)).toBeGreaterThan(5)
  expect(me.health).toBeLessThan(20)
})

test('a brute comes down from the camp by the village\'s ways', async () => {
  const raider = all('brute').find(r => r.data.path.length === 3)!
  // nobody in its way
  for (const g of all('guard')) { place(g, [20, 20, 0.2]); g.data.path = [] }
  let low = 99
  await run(25, () => { low = Math.min(low, far(raider.data.pos, [-6, -2, 0])) })
  expect(low).toBeLessThan(6)
})

test('the bell brings the guards', async () => {
  me.pos = [3.4, 4.2, 0.2]
  for (const [i, g] of all('guard').entries()) { place(g, [[-8, -2, 0.2], [-8, 12, 0.2]][i]); g.data.path = [] }
  await run(0.2)
  keys.ring()
  await run(7)
  for (const g of all('guard')) expect(far(g.data.pos, all('bell')[0].data.pos)).toBeLessThan(2.5)
})

test('a brute by the houses is fought by a guard, and another comes to the camp in its place', async () => {
  const [brute] = all('brute'), [guard] = all('guard')
  place(brute, [-4, 5, 0.2])
  place(guard, [-7, 5, 0.2])
  Object.assign(guard.data, { facing: 0 })
  brute.data.health = 3
  const doing = new Set<string>()
  await run(12, () => doing.add(guard.data.doing))
  expect(doing).toContain('fight')
  expect(room.rows.includes(brute)).toBe(false)
  all('camp')[0].data.wait = 1
  await run(1.5)
  expect(all('brute').length).toBe(2)
})
