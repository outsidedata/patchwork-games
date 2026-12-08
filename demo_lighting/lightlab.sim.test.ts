// demo_lighting: the manager booted as its page boots it and the light lab loaded, as `yarn bake demo_lighting` wrote
// it. A seat joins on the open ground outside the sun room's door, and walks.
import { expect, test } from 'vitest'
import { boot, type Scene, type W } from '#engine/engine.ts'
import { connection, load, manager } from '#addons/scenemanager/scenemanager.addon.ts'
import { player } from './player.sim.ts'
import { sim } from './demo_lighting.sim.ts'
import file from './demo_lighting.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('a seat starts on the open ground and walks when it presses forward', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('lightlab')!
  connection(manager(truth), () => {})
  const w = { world: room.world, find: (kind: string) => room.rows.find(r => r.kind === kind)! } as unknown as W
  truth.step(DT)
  const me = () => room.rows.find(r => r.kind === 'player')!
  for (let i = 0; i < 1 / DT; i++) truth.step(DT)
  expect(me().data.grounded).toBe(true)
  const from = [...me().data.pos]
  for (let i = 0; i < 1 / DT; i++) { player.acts!.stick(me(), w, 0, 0, 1); truth.step(DT) }
  expect(Math.hypot(me().data.pos[0] - from[0], me().data.pos[2] - from[2])).toBeGreaterThan(0.5)
})
