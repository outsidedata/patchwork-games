// demo_motion2d's page, played in node on both its yards: the hero walks, draws every weapon and has its sheet and its items
// in hand, chains blows onto the dummy, and uses every station of the side yard. An error in any look or plugin of the page
// fails this with its file and line.
import { beforeEach, describe, expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Row, type Scene, type Truth } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_motion2d.sim.ts'
import file from './demo_motion2d.scene.json' with { type: 'json' }
import defs from './assets/demo_motion2d.json' with { type: 'json' }

// The page binds its keys, and node has none.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
// Nor has it pictures: every page of a sheet is a blank one.
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 4096, height: 9000 }) })) as never)

let truth: Truth, room: Truth, page: ReturnType<typeof view>, hero: Row, keys: Record<string, (...a: unknown[]) => void>
const DT = file.prefabs.engine.dt
async function open(scene: string) {
  const top = structuredClone(file) as Scene
  top.prefabs.scenemanager.entry = scene
  truth = boot(top, sim)
  room = (await load(truth, import.meta.url)).get(scene)!
  page = view(link(loopback(accept(manager(truth)))), top, import.meta.url, () => {})
  await run(0.2)
  hero = room.rows.find(r => r.kind === 'player')!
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
const plays = () => `${hero.data.play.activity}.${hero.data.play.motion}`
const stand = (pos: number[]) => Object.assign(hero.data, { pos, vel: pos.map(() => 0), play: null, facing: 0 })

describe.each(['side', 'field'])('%s', scene => {
  beforeEach(() => open(scene))

  test('it walks, runs, jumps and lands', async () => {
    const [x] = hero.data.pos
    keys.move(1, 0)
    await run(0.5)
    expect(plays()).toBe('walk.walk')
    expect(hero.data.pos[0]).toBeGreaterThan(x + 0.5)
    keys.move(0, 0)
    await run(0.2)
    keys.key('jump')
    await run(0.1)
    expect(plays()).toBe('move.jump')
    await run(1.2)
    expect(plays()).toBe('walk.stand')
    // jumped from standing, the stick still carries it
    const [from] = hero.data.pos
    keys.key('jump')
    await run(0.1)
    keys.move(1, 0)
    await run(0.4)
    expect(hero.data.grounded).toBe(false)
    expect(hero.data.pos[0]).toBeGreaterThan(from + 0.3)
    keys.move(0, 0)
  })

  test('every weapon is drawn, its own clips played with its items laid over the body', async () => {
    keys.draw()
    for (const weapon of defs.player.order) {
      await run(1)
      expect(hero.data.weapon).toBe(weapon)
      expect(plays()).toBe(`${weapon}.stand`)
      expect(hero.data.sheet).toBe(`hero_${scene}_${weapon}`)
      expect(hero.data.holding).toEqual((defs.player.holds as Record<string, string[]>)[weapon])
      keys.next(1)
    }
  })

  test('three blows chained land on the dummy, and it falls and gets up', async () => {
    const dummy = room.rows.find(r => r.kind === 'dummy')!
    keys.draw()
    await run(1)
    stand(dummy.data.pos.map((v: number, i: number) => (i === 0 ? v - 1.4 : v)))
    await run(0.1)
    const seen = new Set<string>()
    for (let i = 0; i < 3; i++) { keys.key('light'); await run(0.25, () => seen.add(plays())) }
    await run(1, () => seen.add(plays()))
    expect([...seen]).toEqual(expect.arrayContaining(['greatsword.light1', 'greatsword.light2', 'greatsword.light3']))
    expect(dummy.data.health).toBe(3)
    dummy.data.health = 1
    stand(dummy.data.pos.map((v: number, i: number) => (i === 0 ? v - 1.4 : v)))
    keys.key('heavy')
    await run(1)
    expect(dummy.data.play.motion).toBe('die')
    await run(5)
    expect(dummy.data.health).toBe(6)
  })

  test('a bolt and a spark fly to the dummy', async () => {
    const dummy = room.rows.find(r => r.kind === 'dummy')!
    for (const weapon of ['crossbow', 'staff']) {
      Object.assign(hero.data, { weapon, holding: [weapon] })
      stand(dummy.data.pos.map((v: number, i: number) => (i === 0 ? v - 2 : v)))
      if (weapon === 'crossbow') keys.guard(true)
      await run(0.3)
      const { health } = dummy.data
      keys.key('light')
      await run(1)
      expect(dummy.data.health).toBe(health - 1)
      keys.guard(false)
      await run(0.5)
    }
  })

  test('run at a high box it climbs it, and it sits in the chair', async () => {
    stand(scene === 'side' ? [14, 0] : [-11, -10.8, 0])
    if (scene === 'side') {
      keys.run(true)
      keys.move(1, 0)
      await run(2.5, () => { if (hero.data.pos[1] < -2.1) keys.move(0, 0) })
      expect(hero.data.pos[1]).toBeCloseTo(-2.2)
      keys.run(false)
    }
    stand(scene === 'side' ? [-4, 0] : [-3.6, -8.6, 0])
    await run(0.1)
    keys.key('use')
    await run(2)
    expect(plays()).toBe('chair.seated')
    keys.key('use')
    await run(1.5)
    expect(plays()).toBe('walk.stand')
  })
})

describe('the side yard', () => {
  beforeEach(() => open('side'))

  test('it vaults the low wall at a run', async () => {
    stand([5, 0])
    keys.run(true)
    keys.move(1, 0)
    const seen = new Set<string>()
    await run(2, () => seen.add(plays()))
    expect(seen).toContain('vaultover.over')
    expect(hero.data.pos[0]).toBeGreaterThan(10)
    expect(hero.data.pos[1]).toBeCloseTo(0)
  })

  test('it hangs from the ledge with its hands on the lip, and climbs onto it', async () => {
    stand([29.4, 0])
    await run(0.1)
    keys.key('use')
    await run(1.5)
    expect(plays()).toBe('ledge.hang')
    keys.move(0, -1)
    await run(0.1)
    keys.move(0, 0)
    await run(1.5)
    expect(hero.data.pos[1]).toBeCloseTo(-2.65)
    expect(plays()).toBe('walk.stand')
  })

  test('it climbs the ladder to the top, and the rope and lets go', async () => {
    stand([37.5, 0])
    await run(0.1)
    keys.key('use')
    keys.move(0, -1)
    await run(6)
    keys.move(0, 0)
    await run(0.2)
    expect(hero.data.pos[1]).toBeCloseTo(-4)
    expect(plays()).toBe('walk.stand')
    stand([51, 0])
    await run(0.1)
    keys.key('use')
    keys.move(0, -1)
    await run(1.5)
    expect(plays()).toBe('rope.climb')
    expect(hero.data.pos[1]).toBeLessThan(-1)
    keys.move(0, 0)
    keys.key('use')
    await run(1)
    expect(hero.data.pos[1]).toBe(0)
  })

  test('it falls into the pool, swims across and jumps out', async () => {
    stand([42, -1])
    await run(1.5)
    expect(plays()).toBe('pool.tread')
    keys.move(1, 0)
    await run(3)
    expect(plays()).toBe('pool.swim')
    keys.move(1, -1)
    await run(1)
    keys.key('jump')
    await run(1.2)
    expect(hero.data.pos[0]).toBeGreaterThan(47.5)
    expect(hero.data.pos[1]).toBeCloseTo(0)
  })
})
