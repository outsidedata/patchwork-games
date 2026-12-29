// The scene plane, booted as its page boots it and flown by a gamepad: each plane in the air from the start, flown by the two
// sticks, and put back after a crash. The other plane picked starts over.
import { expect, test, vi } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_drone3d.sim.ts'
import file from './demo_drone3d.scene.json' with { type: 'json' }
import scene from './plane.scene.json' with { type: 'json' }
import defs from './assets/demo_drone3d.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test.each(Object.entries(scene.world.drone3d.planes))('%s starts in the air at its cruise speed, flies by the gamepad, and flown into the ground starts so again', async (name, { cruise }) => {
  vi.stubGlobal('addEventListener', () => {})
  vi.stubGlobal('removeEventListener', () => {})
  const pad = { connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] }
  vi.stubGlobal('navigator', { getGamepads: () => [pad] })
  const top = structuredClone(file)
  top.prefabs.scenemanager.entry = 'plane'
  const truth = boot(top as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('plane')!
  room.scene.prefabs.player.drone = name
  const page = view(link(loopback(accept(manager(truth)))), top as Scene, import.meta.url, () => {})
  const run = async (seconds: number) => { for (let i = 0; i < Math.round(seconds / DT); i++) { page.input(); truth.step(DT); await page.frame() } }
  await run(0.1)
  const { data } = room.rows.find(r => r.kind === 'player')!
  expect(data.drone).toBe(name)
  const speed = () => Math.hypot(...data.vel), high = data.pos[1]
  await run(3)
  expect(Math.abs(data.pos[1] - high)).toBeLessThan(1)
  expect(Math.abs(speed() - cruise)).toBeLessThan(1)
  // The right stick pulled back climbs, and pushed forward dives into the ground.
  pad.axes = [0, 0, 0, 0.5]
  await run(0.5)
  expect(data.vel[1]).toBeGreaterThan(1)
  pad.axes = [0, 0, 0, -1]
  for (let t = 0; t < 15 && !data.crashed; t += DT) await run(DT)
  expect(data.crashed).toBe(true)
  pad.axes = [0, 0, 0, 0]
  await run(defs.player.down + 0.1)
  expect(data.crashed).toBe(false)
  expect(Math.abs(data.pos[1] - high)).toBeLessThan(1)
  expect(Math.abs(speed() - cruise)).toBeLessThan(1)
  await run(2)
  const [other, { cruise: its }] = Object.entries(scene.world.drone3d.planes).find(([plane]) => plane !== name)!
  data.drone = other
  await run(0.1)
  expect(Math.hypot(...data.pos.map((v: number, i: number) => v - data.back.pos[i]))).toBeLessThan(5)
  expect(Math.abs(speed() - its)).toBeLessThan(1)
  page.close()
  vi.unstubAllGlobals()
}, 10000)
