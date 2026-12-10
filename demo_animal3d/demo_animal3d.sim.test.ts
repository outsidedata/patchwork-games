// demo_animal3d: the manager booted as its server boots it. main holds one row of each rigged animal of the
// pro-ng kit, and after five seconds every one still stands where the scene put it, playing its idle.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { load } from '#addons/scenemanager/scenemanager.addon.ts'
import { sim } from './demo_animal3d.sim.ts'
import file from './demo_animal3d.scene.json' with { type: 'json' }
import main from './main.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt
const animals = Object.keys(main.world.anim.kinds)
const clipOf = (kind: string) => (main.prefabs as unknown as Record<string, { clip: string }>)[kind].clip

test('every animal stands where they were put, each on its idle', async () => {
  const truth = boot(structuredClone(file) as Scene, sim)
  const room = (await load(truth, new URL('./', import.meta.url).href)).get('main')!
  const rows = () => room.rows.filter(r => animals.includes(r.kind))
  expect(rows().map(r => r.kind).sort()).toEqual([...animals].sort())
  const start = Object.fromEntries(rows().map(r => [r.kind, [...r.data.pos]]))
  for (let i = 0; i < 300; i++) truth.step(DT)
  for (const r of rows()) {
    const [x, , z] = r.data.pos, [sx, , sz] = start[r.kind]
    expect(Math.hypot(x - sx, z - sz), r.kind).toBeLessThan(0.01)
    expect(r.data.clip, r.kind).toBe(clipOf(r.kind))
  }
})
