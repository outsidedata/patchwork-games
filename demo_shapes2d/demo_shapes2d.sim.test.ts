// demo_shapes2d's page, played in node on both scenes: from the side the body goes over the kerbs and the ramp, rides the
// lift and the raft, and rests in the glade the Tiled map places; from above it goes up the incline onto the deck, is
// stopped by a wall, and is lifted by the hoist. An error in any look or plugin of the page fails this.
import { expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_shapes2d.sim.ts'
import file from './demo_shapes2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none. Nor has it pictures: each is a blank one.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 256, height: 256 }) })) as never)

async function open(scene: string) {
  const top = structuredClone(file) as Scene
  top.prefabs.scenemanager.entry = scene
  const truth = boot(top, sim), room = (await load(truth, import.meta.url)).get(scene)!
  const page = view(link(loopback(accept(manager(truth)))), top, import.meta.url, () => {})
  const run = async (seconds: number, each?: () => void) => { for (let i = 0; i < Math.round(seconds * 60); i++) { page.input(); truth.step(file.prefabs.engine.dt); await page.frame(); each?.() } }
  await run(0.3)
  const row = (kind: string) => room.rows.find(r => r.kind === kind)!.data
  return { run, row, me: row('player'), keys: page.client!.plugins.player, at: (pos: number[]) => Object.assign(row('player'), { pos, vel: pos.map(() => 0), on: null, grounded: false }) }
}

test('from the side', async () => {
  const { run, row, me, keys, at } = await open('side')
  expect(me.pos[1]).toBeCloseTo(10)
  let high = 10
  keys.move(1, 0)
  await run(2.6, () => { high = Math.min(high, me.pos[1]) })
  expect(high).toBeCloseTo(8.8)
  expect(me.seen.kind).toBe('boulder')
  keys.move(0, 0)
  for (const [kind, axis] of [['lift', 1], ['raft', 0]] as const) {
    at([row(kind).pos[0], row(kind).pos[1] - 0.6])
    await run(0.5)
    const from = me.pos[axis], off = me.pos[axis] - row(kind).pos[axis]
    await run(0.8)
    expect(Math.abs(me.pos[axis] - from)).toBeGreaterThan(0.3)
    expect(me.pos[axis] - row(kind).pos[axis]).toBeCloseTo(off, 1)
  }
  at([55.5, 9.5])
  await run(0.5)
  expect(me.within.length).toBe(1)
})

test('from above', async () => {
  const { run, row, me, keys, at } = await open('field')
  at([8, 12, 0])
  keys.move(1, 0)
  await run(1.5)
  expect(me.pos[2]).toBeCloseTo(1)
  at([6, 6, 0])
  keys.move(0, -1)
  await run(1)
  expect(me.pos[1]).toBeCloseTo(4.3)
  expect(me.hit.wall).toBeDefined()
  keys.move(0, 0)
  at([14, 4, row('hoist').pos[2] + 0.4])
  await run(0.3)
  const from = me.pos[2]
  await run(0.6)
  expect(Math.abs(me.pos[2] - from)).toBeGreaterThan(0.2)
  expect(me.pos[2]).toBeCloseTo(row('hoist').pos[2] + 0.3, 1)
})
