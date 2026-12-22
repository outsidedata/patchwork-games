// demo_postprocess3d: the manager booted as its page boots it and main loaded; a seat joins and is sent
// the stage.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { sim } from './demo_postprocess3d.sim.ts'
import file from './demo_postprocess3d.scene.json' with { type: 'json' }

test('a seat joins main and is sent the stage', async () => {
  const truth = boot(file as Scene, sim)
  await load(truth, import.meta.url)
  const heard: Down[] = []
  connection(manager(truth), d => heard.push(d))
  truth.step(file.prefabs.engine.dt)
  const kinds = heard.at(-1)!.packet.rows.map(r => r.kind)
  expect(kinds).toContain('stage')
  expect(kinds).toContain('player')
})
