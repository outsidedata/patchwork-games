// demo_physics2d's page, played in node in every scene: the jeep goes through the crates and off the ramp in the yard, over the bridge and under the tower on the hill, and across the desert, where somebody it hits flies,
// lies and gets up, and the camps it leaves behind are taken down. An error in any look or plugin of the page fails this with its file and line.
import { afterEach, expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Row, type Scene, type Truth } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { heightAt } from '#plugins/terrain2d/terrain2d.sim.ts'
import { sim } from './demo_physics2d.sim.ts'
import file from './demo_physics2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
// Nor has it pictures: every page of a sheet is a blank one.
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 4096, height: 5000 }) })) as never)
// Nor a canvas to ask what a shader may do.
;(globalThis as any).document ??= { createElement: () => ({ getContext: () => null }) }

let truth: Truth, room: Truth, page: ReturnType<typeof view>
const DT = file.prefabs.engine.dt
afterEach(() => page.close())
async function open(scene: string) {
  const top = structuredClone(file) as Scene
  top.prefabs.scenemanager.entry = scene
  truth = boot(top, sim)
  room = (await load(truth, import.meta.url)).get(scene)!
  // the land's pictures are terrain2d's own to prove: here it draws as few as it may
  page = view(link(loopback(accept(manager(truth)))), top, import.meta.url, me => { me.plugins.wire.scene.world!.terrain2d.budget = 0 })
  await run(0.3)
}
async function run(seconds: number, each?: () => void) {
  for (let i = 0; i < Math.round(seconds / DT); i++) {
    page.input()
    truth.step(DT)
    if (i % 10 === 0) await page.frame()
    each?.()
  }
}
// how high the desert is at a place
const ground = (x: number, y: number) => heightAt({ world: room.world, find: (k: string) => room.rows.find(r => r.kind === k) } as never, x, y)!
const all = (...kinds: string[]) => room.rows.filter((r: Row) => kinds.includes(r.kind)), car = () => all('player')[0].data, press = () => page.client!.plugins.player

test.each(['yard', 'yard_topdown'])('%s: the wall of crates comes down, the ramp throws the jeep, and an explosion throws what is by it', async scene => {
  await open(scene)
  const high = () => all('crate').filter(r => r.data.pos[0] < 0 && r.data.pos[2] > 2).length
  expect(high()).toBeGreaterThan(5)
  let air = 0
  press().throttle(1)
  await run(7, () => { if (car().pos[2] > 1 && car().wheels.every((h: any) => !h.grounded)) air++ })
  expect(high()).toBeLessThan(4)
  expect(air).toBeGreaterThan(3)
  press().throttle(0)
  const [x, y] = all('barrel')[0].data.pos
  press().blast(x + 0.5, y)
  await run(0.4)
  expect(Math.max(...all('barrel').map(r => r.data.pos[2]))).toBeGreaterThan(0.9)
})

test('hill: over the hills and the bridge, off the lip and through the tower, and up against the bank at the end', async () => {
  await open('hill')
  let air = 0
  press().steer(-1)
  await run(36, () => { if (car().pos[0] > 128 && car().pos[0] < 136 && car().wheels.every((h: any) => !h.grounded)) air++ })
  expect(car().pos[0]).toBeGreaterThan(205)
  expect(car().pos[0]).toBeLessThan(232)
  expect(air).toBeGreaterThan(5)
  // the top of the tower is down
  expect(Math.min(...all('deck').map(r => r.data.pos[1]))).toBeGreaterThan(-9)
}, 30000)

test('desert: somebody the jeep hits flies, lies and gets up again, and runs from it after', async () => {
  await open('desert')
  const who = all('farmer', 'smith', 'zombie')[0], [x, y] = who.data.pos
  who.data.home = [x, y, who.data.pos[2]]
  Object.assign(all('start')[0].data, { pos: [x - 14, y, ground(x - 14, y) + 0.3], yaw: 0 })
  press().reset()
  press().throttle(1)
  let high = 0, lay = false
  await run(4, () => {
    // they stand in its way
    if (who.data.thrown === null && !who.data.down && !lay && high === 0) Object.assign(who.data, { pos: [car().pos[0] + Math.max(0.5, x - car().pos[0]), car().pos[1], who.data.pos[2]] })
    if (who.data.thrown !== null) high = Math.max(high, who.data.pos[2] - ground(who.data.pos[0], who.data.pos[1]))
    if (who.data.down > 0) lay = true
  })
  press().throttle(0)
  await run(4, () => { if (who.data.down > 0) lay = true })
  expect(high).toBeGreaterThan(0.8)
  expect(lay).toBe(true)
  expect(who.data.thrown).toBeNull()
  expect(who.data.down).toBe(0)
  expect(who.data.play.motion).not.toBe('down')
})

test('desert: a camp is put up before the jeep comes to it and taken down when it has gone, and is the same when it comes back', async () => {
  await open('desert')
  const there = () => JSON.stringify(Object.fromEntries(Object.entries(all('camps')[0].data.out as Record<string, number[]>).map(([k, ids]) => [k, ids.length]))), before = there()
  const go = async (x: number, y: number) => { Object.assign(all('start')[0].data, { pos: [x, y, ground(x, y) + 0.5] }); press().reset(); await run(0.4) }
  expect(room.rows.length).toBeGreaterThan(40)
  await go(4000, -3000)
  expect(Object.keys(all('camps')[0].data.out).every(k => Math.abs(+k.split(',')[0]) > 50)).toBe(true)
  expect(room.rows.length).toBeLessThan(400)
  await go(0, 0)
  expect(there()).toBe(before)
})

test('desert: every ramp is driven up and off by a jeep that comes at it', async () => {
  await open('desert')
  const ramps = all('ramp').map(r => ({ pos: r.data.pos as number[], a: 2 * Math.atan2(r.data.rot[2], r.data.rot[3]) }))
  expect(ramps.length).toBeGreaterThan(2)
  for (const { pos: [x, y], a } of ramps) {
    const c = Math.cos(a), s = Math.sin(a), sx = x - 11 * c, sy = y - 11 * s
    Object.assign(all('start')[0].data, { pos: [sx, sy, ground(sx, sy) + 0.5], yaw: -a })
    press().reset()
    press().throttle(1)
    let over = false
    await run(6, () => { const [px, py] = car().pos, on = (px - x) * c + (py - y) * s, off = -a - car().yaw; press().steer(Math.max(-1, Math.min(1, 3 * Math.atan2(Math.sin(off), Math.cos(off)) + 0.4 * ((py - y) * c - (px - x) * s)))); if (on > 3 && on < 9 && Math.abs((py - y) * c - (px - x) * s) < 3 && car().wheels.every((h: any) => !h.grounded)) over = true })
    expect(over, `the ramp at ${x.toFixed(0)}, ${y.toFixed(0)}`).toBe(true)
  }
}, 60000)
