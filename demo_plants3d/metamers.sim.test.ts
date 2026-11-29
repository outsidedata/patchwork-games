// demo_plants3d's metamers scene: every plant built of metamers is laid out from its sheet entry alone; a pokeweed
// carries the spike its phase names; and a pokeweed cut on its main stem loses what grew past the cut and, grown on,
// sends out the shoots its cut wakes, the same shoots each time.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { load } from '#addons/scenemanager/scenemanager.addon.ts'
import { layout, prune } from '#plugins/plants3d/plants3d.sim.ts'
import { sim } from './demo_plants3d.sim.ts'
import file from './demo_plants3d.scene.json' with { type: 'json' }

test('plants of metamers lay out, carry their phase, and a cut wakes the buds under it', async () => {
  const room = (await load(boot(file as Scene, sim), import.meta.url)).get('metamers')! as any
  const plants = room.rows.filter((r: any) => r.kind === 'specimen' && r.data.plant.endsWith('_metamers'))
  for (const r of plants) expect(layout(room, r).cards.length).toBeGreaterThan(0)

  const spikes: Record<string, string> = { budding: 'bud', flowering: 'bloom', green: 'green', ripe: 'ripe' }
  for (const r of plants.filter((r: any) => spikes[r.data.phase])) expect(layout(room, r).cards.some(c => c.set === spikes[r.data.phase])).toBe(true)

  const ripe = plants.find((r: any) => r.data.plant === 'pokeweed_metamers' && r.data.phase === 'ripe')
  const cut = () => {
    const row = { ...ripe, data: { ...structuredClone(ripe.data), grown: 0.6 } }
    prune(row, room, [0], 0.5)
    return row
  }
  const row = cut()
  const axes = () => layout(room, row).stems.filter(s => s.id.length).map(s => s.id.join('.'))
  expect(axes()).toEqual(['0'])
  row.data.grown = 1
  const woken = axes().filter(id => id.startsWith('0.200'))
  expect(woken.length).toBeGreaterThan(0)
  const again = cut()
  again.data.grown = 1
  expect(layout(room, again)).toEqual(layout(room, row))
})
