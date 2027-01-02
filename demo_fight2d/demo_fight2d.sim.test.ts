// demo_fight2d's page, played in node in both its scenes: a wave comes in, its foes go for the hero and hurt it, the hero's blows
// fell them one after another till the next wave comes, a guard stops most of a blow, a bolt flies, and the hero, felled, gets
// up whole. An error in any look or plugin of the page fails this.
import { beforeEach, describe, expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Row, type Scene, type Truth } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_fight2d.sim.ts'
import file from './demo_fight2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none. Nor has it pictures: each is a blank one.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 4096, height: 8192 }) })) as never)

const FOES = ['brute', 'guard', 'archer']
let room: Truth, me: Row['data'], keys: Record<string, (...a: unknown[]) => void>, run: (seconds: number, each?: () => void) => Promise<void>
const foes = () => room.rows.filter(r => FOES.includes(r.kind))

describe.each(['side', 'field'])('%s', scene => {
  beforeEach(async () => {
    const top = structuredClone(file) as Scene
    top.prefabs.scenemanager.entry = scene
    const truth = boot(top, sim)
    room = (await load(truth, import.meta.url)).get(scene)!
    const page = view(link(loopback(accept(manager(truth)))), top, import.meta.url, () => {})
    run = async (seconds, each) => { for (let i = 0; i < Math.round(seconds * 60); i++) { page.input(); truth.step(file.prefabs.engine.dt); await page.frame(); each?.() } }
    await run(0.2)
    me = room.rows.find(r => r.kind === 'player')!.data
    keys = page.client!.plugins.player
  })

  test('a wave comes, hurts the hero, is felled, and the next comes', async () => {
    await run(2)
    expect(foes().map(r => r.kind)).toEqual(['brute'])
    await run(8)
    expect(me.health).toBeLessThan(20)
    keys.next()
    const felled = new Set<number>()
    for (let i = 0; i < 60 && room.rows.find(r => r.kind === 'waves')!.data.nth < 3; i++) {
      me.health = 20
      const [f] = foes()
      // stood beside one, facing it, as a player would walk up to it
      if (f && me.down <= 0) Object.assign(me, { pos: f.data.pos.map((v: number, k: number) => (k ? v : v - 1.2)), facing: 0 })
      for (let k = 0; k < 3; k++) { keys.key('light'); await run(0.3) }
      foes().forEach(r => { if (r.data.health <= 0) felled.add(r.id) })
      await run(0.4)
    }
    expect(felled.size).toBeGreaterThanOrEqual(3)
    expect(room.rows.find(r => r.kind === 'waves')!.data.nth).toBe(3)
  })

  test('a guard takes most of a blow, and the hero felled gets up whole', async () => {
    await run(2)
    const [f] = foes()
    keys.next()
    keys.guard(true)
    Object.assign(me, { facing: 0 })
    f.data.pos = me.pos.map((v: number, k: number) => (k ? v : v + 1.2))
    await run(4, () => { me.facing = 0 })
    const lost = 20 - me.health
    expect(lost).toBeGreaterThan(0)
    expect(lost).toBeLessThan(2)
    keys.guard(false)
    me.health = 0.5
    await run(5, () => { if (me.down > 0 && me.hurt > 0.2) expect(me.play.motion).toMatch(/down|rise/) })
    expect(me.health).toBeGreaterThan(5)
  })

  test('a bolt let go flies at a foe', async () => {
    await run(2)
    const [f] = foes()
    for (let i = 0; i < 3; i++) keys.next()
    await run(0.05)
    expect(me.weapon).toBe('crossbow')
    f.data.pos = me.pos.map((v: number, k: number) => (k ? v : v + 2.8))
    me.facing = 0
    keys.guard(true)
    await run(0.2)
    const { health } = f.data
    keys.key('light')
    await run(0.6)
    expect(f.data.health).toBe(health - 3)
  })
})
