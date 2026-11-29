// demo_plants3d: the manager booted as its page boots it and main loaded with every plant of main.actors.json; a
// seat joins, every plant grows at the greenhouse's `grow` pace of its sheet entry's `grows.seconds`, holding the
// grow key grows them at `hurry`, and replanting cuts every one back to planted. A seat sending a plant `replant`
// itself changes nothing.
import { expect, test } from 'vitest'
import { boot, type Arg, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { possessed } from '#addons/player/player.addon.ts'
import { sim } from './demo_plants3d.sim.ts'
import file from './demo_plants3d.scene.json' with { type: 'json' }
import defs from './assets/demo_plants3d.json' with { type: 'json' }
import sheet from './assets/plants.json' with { type: 'json' }
import placed from './main.actors.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('plants grow at the greenhouse pace, faster held, and replant cuts them back', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')!
  const heard: Down[] = []
  const seat = connection(manager(truth), d => heard.push(d))
  let seq = 0
  const send = (id: number, action: string, ...args: Arg[]) => {
    const last = heard[heard.length - 1]
    seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id, action, args } })
  }
  const press = (action: string, ...args: Arg[]) => send(possessed(heard[heard.length - 1].packet.rows)!.id, action, ...args)
  truth.step(DT)

  const plants = () => room.rows.filter(r => r.kind === 'plant')
  expect(plants().length).toBe(placed.filter(a => a.is === 'plant').length)
  const seconds = (r: { data: Record<string, any> }) => (sheet.plants as Record<string, { grows: { seconds: number } }>)[r.data.plant].grows.seconds
  const was = new Map(plants().map(r => [r.id, r.data.grown]))
  const steps = 60
  for (let i = 0; i < steps; i++) truth.step(DT)
  for (const r of plants()) expect(r.data.grown).toBeCloseTo(was.get(r.id)! + (steps * DT * defs.greenhouse.grow) / seconds(r))

  const before = new Map(plants().map(r => [r.id, r.data.grown]))
  press('hurry', 1)
  for (let i = 0; i < steps; i++) truth.step(DT)
  for (const r of plants()) expect(r.data.grown).toBeCloseTo(Math.min(1, before.get(r.id)! + (steps * DT * defs.greenhouse.hurry) / seconds(r)))
  press('hurry', 0)

  const one = plants()[0]
  const grown = one.data.grown
  send(one.id, 'replant')
  truth.step(DT)
  expect(one.data.grown).toBeCloseTo(grown + (DT * defs.greenhouse.grow) / seconds(one))

  press('replant')
  truth.step(DT)
  for (const r of plants()) expect(r.data.grown).toBeCloseTo((DT * defs.greenhouse.grow) / seconds(r))
})
