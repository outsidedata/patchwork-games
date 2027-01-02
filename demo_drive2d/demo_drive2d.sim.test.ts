// demo_drive2d's page, played in node in each of its places. An error in any look or plugin of the page fails this with its file and line.
import { expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_drive2d.sim.ts'
import file from './demo_drive2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none. Nor has it pictures: each is a blank one.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
// a shader is made with no canvas to draw on
;(globalThis as any).document ??= { createElement: () => ({ getContext: () => null }) }
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 2048, height: 4096 }) })) as never)

const DT = file.prefabs.engine.dt, DEGREES = 180 / Math.PI

async function open(scene: string) {
  const top = structuredClone(file) as unknown as Scene
  top.prefabs.scenemanager.entry = scene
  const truth = boot(top, sim), rooms = await load(truth, import.meta.url), room = rooms.get(scene)!
  const page = view(link(loopback(accept(manager(truth)))), top, import.meta.url, () => {})
  await page.frame()
  const frame = async () => { page.input(); truth.step(DT); await page.frame() }
  for (let i = 0; i < 10; i++) await frame()
  const me = room.rows.find(r => r.kind === 'player')!.data
  // steps alone, a page's frame every half a second
  const run = async (seconds: number, each?: () => boolean | void) => {
    for (let i = 0; i < Math.round(seconds / DT); i++) {
      if (i % 30) truth.step(DT)
      else await frame()
      if (each?.()) return true
    }
    return false
  }
  // the car standing on the land somewhere, its pedals let go
  const at = (pos: number[], yaw: number) => Object.assign(me, { pos, yaw, path: yaw, speed: 0, side: 0, swing: 0, rise: 0, flying: false, throttle: 0, brake: 0, steer: 0, handbrake: 0, boost: 0 })
  return { me, run, at, keys: page.client!.plugins.player, page, world: room.world, rooms }
}

test('the valley: a crest launches the car, a cliff stops it, and turf is slower than the road', async () => {
  const { me, run, at, keys } = await open('valley')
  keys.throttle(1)
  let high = 0
  await run(4, () => { if (me.flying) high = Math.max(high, me.pos[2] - me.under) })
  expect(high).toBeGreaterThan(0.5)
  // off the plateau's end
  at([46, -60, 3.2], -Math.PI / 2)
  keys.throttle(1)
  expect(await run(4, () => me.flying && me.pos[2] - me.under > 2)).toBe(true)
  // at its side
  at([10, -46, 0.5], 0)
  keys.throttle(1)
  let hit = 0
  await run(3, () => { hit = Math.max(hit, me.hit) })
  expect(hit).toBeGreaterThan(5)
  expect(me.pos[0]).toBeLessThan(16)
  const reaches = async (pos: number[], surface: string) => {
    at(pos, 0)
    keys.throttle(1)
    await run(1.5)
    expect(me.surface).toBe(surface)
    return me.speed
  }
  expect(await reaches([-80, 30, 0.3], 'tarmac')).toBeGreaterThan(await reaches([-40, 74, 0.3], 'turf') * 1.1)
})

test('the valley: the drift car goes round a figure 8 on its tarmac', async () => {
  const { me, run, at, keys } = await open('valley')
  keys.drive('drift')
  await run(0.1)
  at([-67, 34, 0.3], 0)
  keys.throttle(1)
  await run(1)
  // the handbrake pulled in a right-hand turn throws the tail out, and steering against the slide holds it there
  keys.steer(-1)
  await run(0.25)
  keys.handbrake(1)
  await run(0.25)
  keys.handbrake(0)
  const held = async (side: number) => {
    let round = 0, was = me.path, least = 90
    await run(12, () => {
      keys.steer(-me.side)
      round += Math.atan2(Math.sin(me.path - was), Math.cos(me.path - was))
      was = me.path
      if (Math.abs(round) > 1) least = Math.min(least, Math.abs((me.yaw - me.path) * DEGREES))
      return Math.abs(round) > 2 * Math.PI
    })
    expect(Math.sign(round)).toBe(side)
    expect(Math.abs(round)).toBeGreaterThan(2 * Math.PI)
    expect(least).toBeGreaterThan(20)
    expect(me.surface).toBe('tarmac')
  }
  await held(-1)
  // the throttle let up, still steering the same way, swings the tail over to the other side
  const to = -me.side
  keys.throttle(0)
  keys.steer(to)
  expect(await run(2, () => me.side === to && (me.yaw - me.path) * to * DEGREES > 15)).toBe(true)
  keys.throttle(1)
  await held(1)
})

test('the circuit: a lap, drifting its bends for boost and spending it on the straights', async () => {
  const { me, run, keys, world, page } = await open('circuit')
  const points = world.drive2d.tracks.circuit.points.map((p: { at: number[] }) => p.at) as number[][]
  let next = 1, laps = 0, drifted = 0, fastest = 0, wide = 9
  keys.throttle(1)
  await run(60, () => {
    while (Math.hypot(points[next][0] - me.pos[0], points[next][1] - me.pos[1]) < 22) if (!(next = (next + 1) % points.length)) laps++
    const way = Math.atan2(me.pos[1] - points[next][1], points[next][0] - me.pos[0]), off = Math.atan2(Math.sin(way - me.path), Math.cos(way - me.path))
    keys.steer(Math.max(-1, Math.min(1, off * 2.5)))
    keys.brake(Math.abs(off) > 0.45 && !me.side && me.speed > 24 ? 1 : 0)
    keys.boost(Math.abs(off) < 0.12 && me.charge > 0.3 ? 1 : 0)
    if (me.side) drifted++
    fastest = Math.max(fastest, me.speed)
    wide = Math.min(wide, page.client!.plugins.render2d.camera().zoom)
    return laps > 0
  })
  expect(laps).toBe(1)
  expect(drifted).toBeGreaterThan(60)
  // faster than it goes without boost, and the camera back as far as it goes
  expect(fastest).toBeGreaterThan(44)
  expect(wide).toBeCloseTo(world.drive2d.camera.zoom[1], 1)
})

test('the town: a kerb is climbed and a shop is not, and braking lights the lamps', async () => {
  const { me, run, at, keys } = await open('town')
  at([58, -70, 0.2], Math.PI / 2)
  keys.throttle(1)
  let hit = 0, kerb = 0
  await run(3, () => { hit = Math.max(hit, me.hit); kerb = Math.max(kerb, me.pos[2]) })
  expect(kerb).toBeGreaterThan(0.15)
  expect(hit).toBeGreaterThan(5)
  expect(me.pos[1]).toBeGreaterThan(-79)
  at([50, -16.2, 0.2], 0)
  keys.throttle(1)
  await run(1)
  keys.throttle(0)
  keys.brake(1)
  await run(0.2)
  expect(me.lights).toEqual(['lamps', 'brake'])
  expect(me.holding).toEqual(['headlight', 'brake'])
})

test('every car drives in every place, and the seat goes round them', async () => {
  for (const scene of ['valley', 'circuit', 'town']) {
    const { me, run, keys, rooms, world } = await open(scene)
    for (const car of ['road', 'drift', 'rally', 'arcade']) {
      keys.reset()
      keys.drive(car)
      keys.throttle(1)
      await run(1.2)
      expect([scene, me.car, me.speed > 8]).toEqual([scene, car, true])
    }
    keys.go()
    await run(0.5)
    expect(rooms.get(world.next)!.rows.some(r => r.kind === 'player')).toBe(true)
  }
})
