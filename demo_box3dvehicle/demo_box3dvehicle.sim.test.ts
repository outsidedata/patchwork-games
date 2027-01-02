// The limits scene, driven by the seat's own presses: sent at the wedge with its limits on the hatch keeps its wheels under it, with them off it is thrown onto its roof, and turned on again they roll it back.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { turn } from '#plugins/box3dvehicle/box3dvehicle.sim.ts'
import { sim } from './demo_box3dvehicle.sim.ts'
import file from './demo_box3dvehicle.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('with its limits on the car keeps its wheels under it, with them off it goes onto its roof, and on again it is rolled back', async () => {
  const top = structuredClone(file) as unknown as Scene
  top.prefabs.scenemanager.entry = 'limits'
  const truth = boot(top, sim), room = (await load(truth, import.meta.url)).get('limits')!, heard: Down[] = []
  const seat = connection(manager(truth), d => heard.push(d))
  let seq = 0
  const press = (action: string, ...args: number[]) => {
    const last = heard[heard.length - 1], me = last.packet.rows.find(r => r.kind === 'player' && r.data.mine)!
    seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id: me.id, action, args } })
  }
  const car = () => room.rows.find(r => r.kind === 'box3dvehicle')!.data, body = () => room.rows.find(r => r.id === car().chassis)!.data
  // how upright it is, 1 on its wheels and -1 on its roof, at the least over so many steps
  const run = (n: number, until = () => false) => { let least = 1; for (let i = 0; i < n && !until(); i++) { truth.step(DT); if (car().chassis !== undefined) least = Math.min(least, turn(body().rot, [0, 1, 0])[1]) } return least }
  run(60)
  press('pedal', 1)
  expect(run(330)).toBeGreaterThan(0.6)
  press('pedal', 0)
  press('limits')
  press('reset')
  run(60)
  expect(car().limited).toBe(false)
  press('pedal', 1)
  const over = () => turn(body().rot, [0, 1, 0])[1] < -0.3
  run(600, over)
  expect(over()).toBe(true)
  press('pedal', 0)
  press('limits')
  run(240)
  expect(turn(body().rot, [0, 1, 0])[1]).toBeGreaterThan(0.95)
  expect(car().grounded).toEqual([true, true, true, true])
})
