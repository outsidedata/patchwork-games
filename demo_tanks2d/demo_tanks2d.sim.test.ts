// demo_tanks2d's page, played in node in both of its places. An error in any look or plugin of the page fails this with its file and line.
import { expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { blocked, over, place, tankOf, tanks, wound } from '#plugins/tanks2d/tanks2d.sim.ts'
import { sheets } from '#plugins/tanks2d/tanks2d.sheets.ts'
import { clear } from '#plugins/tanks2d/tanks2d.crew.ts'
import { sim } from './demo_tanks2d.sim.ts'
import file from './demo_tanks2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none. Nor has it pictures: each is a blank one.
const on = new Map<string, (e: object) => void>()
globalThis.addEventListener = ((type: string, f: (e: object) => void) => { on.set(type, f) }) as never
globalThis.removeEventListener = () => {}
// a shader is made with no canvas to draw on
;(globalThis as any).document ??= { createElement: () => ({ getContext: () => null }) }
PIXI.DOMAdapter.set({ ...PIXI.DOMAdapter.get(), createCanvas: () => ({ getContext: () => null }) as any })
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 4096, height: 4096 }) })) as never)

const DT = file.prefabs.engine.dt

// A place some metres off one where the seat's tank stands clear and nothing is between them.
function beside(w: never, me: any, [x, y, h]: number[]): number[] {
  for (const far of [16, 20, 24, 12]) for (let i = 0; i < 16; i++) {
    const at = [x + Math.cos(i * 0.393) * far, y + Math.sin(i * 0.393) * far], on = over(w, at[0], at[1])
    if (on !== undefined && !blocked(w, tankOf(w, me), [...at, 40], 0) && clear(w, [...at, on + 2.2], [x, y, h + 0.9])) return at
  }
  throw new Error(`nowhere to see ${x}, ${y} from`)
}

async function open(scene: string) {
  const top = structuredClone(file) as unknown as Scene
  top.prefabs.scenemanager.entry = scene
  const truth = boot(top, sim), rooms = await load(truth, import.meta.url), room = rooms.get(scene)!
  const page = view(link(loopback(accept(manager(truth)))), top, import.meta.url, () => {})
  await page.frame()
  const frame = async () => { page.input(); truth.step(DT); await page.frame() }
  for (let i = 0; i < 10; i++) await frame()
  const all = (kind: string) => room.rows.filter(r => r.kind === kind), row = (kind: string) => all(kind)[0]
  const w = { world: room.world, all, find: (kind: string, f = (_: any) => true) => all(kind).find(f), die: () => 0.5, call: () => {} } as never
  // steps alone, a page's frame every half a second
  const run = async (seconds: number, each?: () => boolean | void) => {
    for (let i = 0; i < Math.round(seconds / DT); i++) {
      if (i % 30) truth.step(DT)
      else await frame()
      if (each?.()) return true
    }
    return false
  }
  const words = (panel: string) => page.client!.plugins.ui.panel(panel).children.map((t: { text?: string }) => t.text ?? '').join(' ')
  return { me: row('player').data, run, keys: page.client!.plugins.player, put: (pos: number[], yaw = 0) => place(row('player'), w, pos, yaw), w, row, all, rooms, world: room.world, words }
}

test('the farm: the tank drives up the road through the ford, and a wave comes, sees it and fights', async () => {
  const { me, run, keys, all, words } = await open('farm')
  // the mouse on the road ahead lays the gun there
  on.get('mousemove')!({ offsetX: 760, offsetY: 260, movementX: 1, movementY: 1, target: null })
  await run(1)
  expect(me.aim[1]).toBeLessThan(me.pos[1] - 3)
  keys.throttle(1)
  let wet = 0
  expect(await run(12, () => { wet = Math.max(wet, me.speed); return me.pos[1] < 16 })).toBe(true)
  keys.throttle(0)
  keys.brake(1)
  expect(await run(8, () => all('foe').length === 2)).toBe(true)
  expect(words('place')).toContain('THE FARM')
  // it is found, and shot at
  expect(await run(70, () => all('foe').some(f => f.data.fired > 0))).toBe(true)
})

test('the farm: a round in the side of a foe does for it, and it is counted', async () => {
  const { me, run, keys, all, put, row, w } = await open('farm')
  await run(7, () => all('foe').length > 0)
  await run(0.1)
  const foe = all('foe')[0].data
  put(beside(w, me, foe.pos))
  me.health = 1e6
  keys.fire(1)
  let n = 0
  expect(await run(60, () => { if (++n % 10 === 0) keys.aim(foe.pos[0], foe.pos[1]); return foe.wrecked })).toBe(true)
  await run(0.1)
  expect(row('battle').data.downed).toBeGreaterThan(0)
})

test('every place a foe or a tank starts from is clear, and every stretch of a foe\'s round', async () => {
  for (const scene of ['farm', 'town']) {
    const { w, world, all, row } = await open(scene), start = row('start').data
    expect(blocked(w, sheets(world).tanks.abrams, [...start.pos, 40], start.yaw)).toBe(false)
    for (const f of all('foe')) expect([scene, f.data.pos, blocked(w, tankOf(w, f.data), f.data.pos, f.data.yaw)]).toEqual([scene, f.data.pos, false])
    for (const f of all('foe')) for (const [i, p] of f.data.route.entries()) {
      const q = f.data.route[(i + 1) % f.data.route.length], far = Math.hypot(q[0] - p[0], q[1] - p[1]), yaw = Math.atan2(-(q[1] - p[1]), q[0] - p[0])
      for (let s = 0; s < far; s += 3) { const at = [p[0] + ((q[0] - p[0]) * s) / far, p[1] + ((q[1] - p[1]) * s) / far, 40]; expect([scene, at, blocked(w, tankOf(w, f.data), at, yaw)]).toEqual([scene, at, false]) }
    }
  }
})

test('the town: a dump goes up, and with every tank and dump gone it is taken, and begins again', async () => {
  const { me, run, keys, all, put, row, words, w } = await open('town')
  expect(all('foe')).toHaveLength(7)
  for (const t of tanks(w)) if (t.kind === 'foe') wound(t, w, { by: 0, damage: 1e6, at: [0, 0, 0], way: [1, 0, 0] })
  for (let left = 5; left; left--) {
    expect(all('dump')).toHaveLength(left)
    expect(row('raid').data.state).toBe('on')
    const at = all('dump')[0].data.pos
    put(beside(w, me, at))
    me.health = 1e6
    keys.aim(at[0], at[1])
    await run(2)
    keys.fire(1)
    expect([at, await run(9, () => all('dump').length < left)]).toEqual([at, true])
    keys.fire(0)
  }
  await run(1)
  expect(row('raid').data.state).toBe('won')
  expect(words('card')).toContain('TOWN TAKEN')
  keys.reset()
  await run(0.2)
  expect(all('foe')).toHaveLength(7)
  expect(all('dump')).toHaveLength(5)
})

test('fences go down under it, its keys change its round, its tank, the hour, and the place', async () => {
  const { me, run, keys, put, all, rooms, world, row } = await open('farm'), fences = all('crush').length, fence = all('crush')[0].data.pos
  put([fence[0], fence[1] - 7], -Math.PI / 2)
  keys.throttle(1)
  await run(3)
  expect(all('crush').length).toBeLessThan(fences)
  keys.load()
  keys.take('abrams')
  await run(0.1)
  expect(me.tank).toBe('abrams')
  keys.load()
  await run(0.1)
  expect(me.loads[0]).toBe(1)
  const t = row('sky2d').data.t
  keys.hour(3)
  await run(0.1)
  expect(row('sky2d').data.t).toBeCloseTo((t + world.sky2d.day / 8) % world.sky2d.day, 0)
  keys.go()
  await run(0.5)
  expect(rooms.get('town')!.rows.some(r => r.kind === 'player')).toBe(true)
})
