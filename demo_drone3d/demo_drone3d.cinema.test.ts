// The scene cinema, booted as its page boots it and flown by a gamepad: both sticks, the triggers and the shoulder
// buttons.
import { expect, test, vi } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { turned } from '#plugins/drone3d/drone3d.sim.ts'
import { sim } from './demo_drone3d.sim.ts'
import file from './demo_drone3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

async function flown() {
  vi.stubGlobal('addEventListener', () => {})
  vi.stubGlobal('removeEventListener', () => {})
  const pad = { connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] }
  vi.stubGlobal('navigator', { getGamepads: () => [pad] })
  const scene = structuredClone(file)
  scene.prefabs.scenemanager.entry = 'cinema'
  const truth = boot(scene as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('cinema')!
  const page = view(link(loopback(accept(manager(truth)))), scene as Scene, import.meta.url, () => {})
  const run = async (seconds: number) => { for (let i = 0; i < Math.round(seconds / DT); i++) { page.input(); truth.step(DT); await page.frame() } }
  await run(0.1)
  const { data } = room.rows.find(r => r.kind === 'player')!
  const hold = (button: number, value: number) => { pad.buttons[button] = { pressed: value > 0, value } }
  /** Its nose and its right, and how fast it goes along each. */
  const going = () => [[0, 0, -1], [1, 0, 0]].map(way => { const [x, , z] = turned(data.rot, way), l = Math.hypot(x, z); return (data.vel[0] * x + data.vel[2] * z) / l })
  const heading = () => { const [x, , z] = turned(data.rot, [0, 0, -1]); return (Math.atan2(x, -z) * 180) / Math.PI }
  return { data, pad, run, hold, going, heading, close: () => { page.close(); vi.unstubAllGlobals() } }
}
const away = (a: number[], b: number[]) => Math.hypot(...a.map((v, i) => v - b[i]))
const turnedBy = (from: number, to: number) => ((to - from + 540) % 360) - 180

test('it hangs still in the air, flies where the left stick is pushed without turning, and holds its place when it is let go', async () => {
  const { data, pad, run, going, heading, close } = await flown()
  const start = [...data.pos], nose = heading()
  await run(2)
  expect(away(data.pos, start)).toBeLessThan(0.1)
  for (const [x, y, ahead, aside] of [[0, -0.4, 1, 0], [0, 0.4, -1, 0], [0.4, 0, 0, 1], [-0.4, 0, 0, -1]]) {
    pad.axes = [x, y, 0, 0]
    await run(2)
    const [forward, right] = going()
    expect(forward * ahead + right * aside).toBeGreaterThan(2)
    expect(Math.abs(forward * aside) + Math.abs(right * ahead)).toBeLessThan(0.2)
    const left = [...data.pos]
    pad.axes = [0, 0, 0, 0]
    await run(12)
    expect(away(data.pos, left)).toBeLessThan(0.3)
    expect(Math.abs(turnedBy(nose, heading()))).toBeLessThan(1)
  }
  close()
}, 10000)

test('the right trigger climbs, the left descends, and with neither it holds its height', async () => {
  const { data, run, hold, close } = await flown()
  for (const [trigger, way] of [[7, 1], [6, -1]]) {
    hold(trigger, 1)
    await run(1.5)
    expect(data.vel[1] * way).toBeGreaterThan(3)
    hold(trigger, 0)
    const height = data.pos[1]
    await run(8)
    expect(Math.abs(data.pos[1] - height)).toBeLessThan(0.2)
  }
  close()
}, 10000)

test('the shoulder buttons turn it left and right, all the way round in 6 seconds, where it is', async () => {
  const { data, run, hold, heading, close } = await flown()
  const start = [...data.pos]
  for (const [button, way] of [[5, 1], [4, -1]]) {
    let was = heading(), sum = 0
    hold(button, 1)
    for (let i = 0; i < 12; i++) {
      await run(0.5)
      sum += turnedBy(was, heading())
      was = heading()
    }
    hold(button, 0)
    await run(1)
    expect(sum * way).toBeGreaterThan(350)
    expect(sum * way).toBeLessThan(365)
  }
  expect(away(data.pos, start)).toBeLessThan(0.2)
  close()
}, 10000)

test('with the left stick all the way over it flies at about 94 km/h', async () => {
  const { data, pad, run, hold, going, close } = await flown()
  hold(7, 1)
  await run(8)
  hold(7, 0)
  pad.axes = [0, -1, 0, 0]
  await run(20)
  expect(data.crashed).toBe(false)
  expect(going()[0] * 3.6).toBeGreaterThan(89)
  expect(going()[0] * 3.6).toBeLessThan(99)
  close()
}, 10000)

test('the right stick aims the camera a quarter turn a second and never moves the drone, and let go it stays aimed while the drone turns and flies', async () => {
  const { data, pad, run, hold, heading, close } = await flown()
  await run(1)
  const start = [...data.pos], nose = heading()
  const push = async (x: number, y: number, seconds: number) => {
    const was = [...data.aim]
    pad.axes = [0, 0, x, y]
    await run(seconds)
    pad.axes = [0, 0, 0, 0]
    await run(0.1)
    return [was[0] - data.aim[0], data.aim[1] - was[1]] // right and up, °
  }
  expect((await push(1, 0, 4))[0]).toBeCloseTo(360, -1)
  expect((await push(-1, 0, 1))[0]).toBeCloseTo(-90, -1)
  expect((await push(0, 1, 0.5))[1]).toBeCloseTo(-45, -1)
  expect((await push(0, -1, 0.5))[1]).toBeCloseTo(45, -1)
  expect((await push(0.5, 0, 1))[0]).toBeLessThan(60)
  expect(away(data.pos, start)).toBeLessThan(0.1)
  expect(Math.abs(turnedBy(nose, heading()))).toBeLessThan(1)
  const aim = [...data.aim]
  hold(5, 1)
  await run(7)
  hold(5, 0)
  pad.axes = [0.5, -0.5, 0, 0]
  await run(2)
  expect(data.aim).toEqual(aim)
  close()
}, 10000)
