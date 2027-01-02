// demo_flight2d's page, played in node in both of its places. An error in any look or plugin of the page fails this with its file and line.
import { expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { launch } from '#plugins/flight2d/flight2d.sim.ts'
import { sim } from './demo_flight2d.sim.ts'
import file from './demo_flight2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none. Nor has it pictures: each is a blank one.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
// a shader is made with no canvas to draw on
;(globalThis as any).document ??= { createElement: () => ({ getContext: () => null }) }
PIXI.DOMAdapter.set({ ...PIXI.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as any })
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 4096, height: 4096 }) })) as never)

const DT = file.prefabs.engine.dt

async function open(scene: string) {
  const top = structuredClone(file) as unknown as Scene
  top.prefabs.scenemanager.entry = scene
  const truth = boot(top, sim), rooms = await load(truth, import.meta.url), room = rooms.get(scene)!
  const page = view(link(loopback(accept(manager(truth)))), top, import.meta.url, () => {})
  await page.frame()
  const frame = async () => { page.input(); truth.step(DT); await page.frame() }
  for (let i = 0; i < 10; i++) await frame()
  const all = (kind: string) => room.rows.filter(r => r.kind === kind), row = (kind: string) => all(kind)[0]
  const w = { world: room.world, all, find: (kind: string, f = (_: any) => true) => all(kind).find(f) } as never
  // steps alone, a page's frame every half a second
  const run = async (seconds: number, each?: () => boolean | void) => {
    for (let i = 0; i < Math.round(seconds / DT); i++) {
      if (i % 30) truth.step(DT)
      else await frame()
      if (each?.()) return true
    }
    return false
  }
  return { me: row('player').data, run, keys: page.client!.plugins.player, plugins: page.client!.plugins, put: (pos: number[], yaw = 0, throttle = 0.8) => launch(row('player'), w, pos, yaw, throttle), row, all, rooms, world: room.world }
}

test('the airfield: a plane takes off, goes through the first hoop, and lands again', async () => {
  const { me, run, keys, put, row } = await open('airfield')
  expect(me.on).toBe(true)
  keys.lever(1)
  expect(await run(12, () => { if (me.speed > 22) keys.pitch(0.55); return me.pos[2] > 16 })).toBe(true)
  expect(me.on).toBe(false)
  // level through the hoop past the runway's end
  put([150, 0, 18])
  expect(await run(3, () => row('course').data.next === 1)).toBe(true)
  // down onto the runway
  put([-150, 0, 9], 0, 0.3)
  keys.lever(-1)
  keys.pitch(-0.25)
  expect(await run(10, () => { if (me.pos[2] - me.under < 4) keys.pitch(0); return me.on })).toBe(true)
  keys.pitch(0)
  expect(await run(20, () => me.speed === 0)).toBe(true)
  expect(me.crashed).toBe(false)
})

test('the airfield: a hangar wrecks a plane, and it is back on the runway', async () => {
  const { me, run, put } = await open('airfield')
  put([-42, -100, 8], -Math.PI / 2)
  expect(await run(4, () => me.crashed)).toBe(true)
  expect(me.pos[1]).toBeLessThan(-55)
  expect(await run(4, () => me.on)).toBe(true)
  expect(me.health).toBe(12)
})

test('the front: a wave comes, the guns bring one down, and a balloon goes up', async () => {
  const { me, run, keys, put, all, row } = await open('front')
  expect(await run(6, () => all('pilot').length > 0)).toBe(true)
  const foe = all('pilot')[0], behind = () => { const d = foe.data, a = d.yaw; put([d.pos[0] - Math.cos(a) * 45, d.pos[1] + Math.sin(a) * 45, d.pos[2]], a, 1) }
  behind()
  keys.trigger(1)
  let n = 0
  expect(await run(20, () => { if (++n % 60 === 0) behind(); return foe.data.down || foe.data.crashed })).toBe(true)
  await run(0.1)
  expect(row('battle').data.downed).toBe(1)
  const balloons = all('balloon').length, [x, y] = all('balloon')[0].data.pos
  put([x, y + 80, 20], Math.PI / 2, 1)
  expect(await run(2, () => all('balloon').length < balloons)).toBe(true)
  expect(me.fired).toBeGreaterThan(10)
})

test('the seat goes round both places, and the sky and the clouds are changed by its keys', async () => {
  for (const scene of ['airfield', 'front']) {
    const { run, keys, rooms, world, row } = await open(scene), t = row('sky2d').data.t
    keys.hour(3)
    keys.clouds(0.8)
    await run(0.1)
    expect(row('sky2d').data.t).toBeCloseTo((t + world.sky2d.day / 8) % world.sky2d.day, 0)
    expect(row('clouds2d').data.cover).toBe(0.8)
    keys.go()
    await run(0.5)
    expect(rooms.get(world.next)!.rows.some(r => r.kind === 'player')).toBe(true)
  }
})
