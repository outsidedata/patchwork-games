// The gym's `world.rpg3d.mods.rigBody`: the gym names it for `rigBody`, and it hands back each mob kind's rig and body name, the same
// anim's own `rigOf` and `bodyName` give.
import { expect, test } from 'vitest'
import { boot, type Scene, type W } from '#engine/engine.ts'
import { load, mod } from '#addons/scenemanager/scenemanager.addon.ts'
import { sim } from './demo_rpg3d.sim.ts'
import file from './demo_rpg3d.scene.json' with { type: 'json' }
import { bodyName, numbersOf, rigOf } from '#plugins/anim/anim.sim.ts'
import { rigBody } from '#plugins/anim/anim.rpg3d.ts'

test('rigBody is the gym\'s world.rpg3d.mods.rigBody and hands back each mob kind\'s rig and body', async () => {
  const top = { ...file, prefabs: { ...file.prefabs, scenemanager: { ...file.prefabs.scenemanager, entry: 'gym' } } }
  const truth = boot(top as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('gym')!
  const w = { world: room.world, find: (kind: string) => room.rows.find(r => r.kind === kind)!, all: (kind: string) => room.rows.filter(r => r.kind === kind) } as unknown as W
  expect(mod(w.world, 'rpg3d', 'rigBody')).toBe(rigBody)
  for (const kind of ['zombie', 'zombie_man', 'barrow_king']) {
    const got = rigBody(w, kind)
    expect(got.rig).toBe(rigOf(w, kind))
    expect(got.body).toBe(bodyName(numbersOf(w).kinds[kind]))
    expect(got.rig.ends).toBeDefined()
  }
})
