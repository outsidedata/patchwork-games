// The seat's gamepad on one page, as `index.html` makes it, with a stand-in gamepad the player plugin reads each frame. What the
// car was asked for is read off the seat's `player` row in the truth.
import { expect, test, vi } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_drive3d.sim.ts'
import file from './demo_drive3d.scene.json'
import main from './main.scene.json'

const DT = file.prefabs.engine.dt
const { deadzone } = main.world.player

vi.stubGlobal('addEventListener', () => {})
vi.stubGlobal('removeEventListener', () => {})
const pad = {
  connected: true, id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', mapping: 'standard',
  buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0],
}
vi.stubGlobal('navigator', { getGamepads: () => [pad] })
const trigger = (i: number, value: number) => { pad.buttons[i] = { pressed: value > 0, value } }

test('a gamepad drives the car: each trigger its own pedal, both at once, and the stick the steering, each by how far it is pushed', async () => {
  const here = new URL('./', import.meta.url).href
  const truth = boot(structuredClone(file) as Scene, sim)
  const room = (await load(truth, here)).get('main')!
  const page = view(link(loopback(accept(manager(truth)))), file as Scene, here, () => {})
  const frames = async (n: number) => { for (let i = 0; i < n; i++) { page.input(); truth.step(DT); await page.frame() } }
  await frames(3)
  const { data } = room.rows.find(r => r.kind === 'player')!

  trigger(7, 0.5)
  await frames(1)
  expect(data).toMatchObject({ throttle: 0.5, brake: 0 })
  await frames(30)
  expect(Math.hypot(...(data.vel as number[]))).toBeGreaterThan(1)

  trigger(6, 0.25)
  pad.axes[0] = -(deadzone + (1 - deadzone) / 2)
  await frames(1)
  expect(data).toMatchObject({ throttle: 0.5, brake: 0.25, steer: 0.5 })

  trigger(7, 0)
  trigger(6, 0)
  pad.axes[0] = 0
  await frames(1)
  expect(data).toMatchObject({ throttle: 0, brake: 0, steer: 0 })
  page.close()
})
