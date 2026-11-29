// demo_plants3d's pokeweed scene: one pokeweed for each of its phases, each carrying that phase's cards.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { load } from '#addons/scenemanager/scenemanager.addon.ts'
import { layout } from '#plugins/plants3d/plants3d.sim.ts'
import { sim } from './demo_plants3d.sim.ts'
import file from './demo_plants3d.scene.json' with { type: 'json' }
import sheet from './assets/plants.json' with { type: 'json' }

test('the pokeweed scene shows one pokeweed in each phase, carrying that phase\'s cards', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('pokeweed')!
  const w = room as any
  const plants = room.rows.filter(r => r.kind === 'specimen')
  const phases = sheet.plants.pokeweed.phases
  expect(plants.map(r => r.data.phase)).toEqual(phases)

  const sets: Record<string, string[]> = { seedling: ['seedleaf', 'leaves'], leafy: ['leaves'], budding: ['leaves', 'bud'], flowering: ['leaves', 'bloom'], green: ['leaves', 'green'], ripe: ['leaves', 'ripe'] }
  for (const r of plants) expect(new Set(layout(w, r).cards.map(c => c.set))).toEqual(new Set(sets[r.data.phase]))

})
