// The bench's throwers, booted as the page boots them: every one of them throws its own effect, a burst lands within the
// ground it is thrown over, and the tracks' one effect is the same one a second later, carried on round its circle.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { load } from '#addons/scenemanager/scenemanager.addon.ts'
import type { Entry } from '#plugins/particle3d/particle3d.sim.ts'
import { sim } from './demo_particle3d.sim.ts'
import file from './demo_particle3d.scene.json' with { type: 'json' }
import defs from './assets/demo_particle3d.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('every thrower throws its effect, and the track runs on round its circle', async () => {
  const room = (await load(boot(file as Scene, sim), import.meta.url)).get('bench')!
  const live = () => room.rows.find(r => r.kind === 'particle3d')!.data.live as Entry[]
  const thrown = new Map<string, Entry>()
  const step = (seconds: number) => {
    for (let i = 0; i < seconds / DT; i++) {
      room.step(DT)
      for (const e of live()) if (!thrown.has(e.effect)) thrown.set(e.effect, structuredClone(e))
    }
  }
  step(1.5)
  const throws = defs.thrower.throws
  expect([...thrown.keys()].sort()).toEqual(Object.values(throws).map(t => t.effect).sort())
  expect(Math.abs(thrown.get('hit')!.at[0])).toBeLessThanOrEqual(throws.hits.over[0])
  expect(Math.abs(thrown.get('hit')!.at[2])).toBeLessThanOrEqual(throws.hits.over[1])

  const track = live().find(e => e.effect === 'track')!
  const { id, at: [x, , z] } = structuredClone(track)
  step(1)
  const now = live().find(e => e.effect === 'track')!
  expect(now.id).toBe(id)
  expect(Math.hypot(now.at[0], now.at[2])).toBeCloseTo(throws.tracks.radius)
  expect(Math.hypot(now.at[0] - x, now.at[2] - z)).toBeGreaterThan(throws.tracks.radius)
})
