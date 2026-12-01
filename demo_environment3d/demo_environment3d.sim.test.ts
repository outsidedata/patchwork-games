// demo_environment3d: the manager booted as its page boots it and main loaded; a seat joins, is given
// its `player` row, and the stage stands in the scene.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager } from '#addons/scenemanager/scenemanager.addon.ts'
import { sim } from './demo_environment3d.sim.ts'
import file from './demo_environment3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('a seat joins main, is given its player row, and the stage is there', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')!
  connection(manager(truth), () => {})
  truth.step(DT)
  expect(room.rows.filter(r => r.kind === 'player').map(r => r.data.seat)).toEqual([0])
  expect(room.rows.filter(r => r.kind === 'stage')).toHaveLength(1)
})
