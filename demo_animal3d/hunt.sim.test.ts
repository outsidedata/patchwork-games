// demo_animal3d's hunt, stepped on the server alone. The library's `animals/hunt` places two wolves and three deer on
// their own landmarks with nothing for a hunt; left alone, a wolf meets a deer, chases it, bites it, the deer
// reels and runs on wounded, the wolf bites it dead, and the deer lies where it fell. A timeline of what each animal is doing, how far it is from the nearest of the other kind, and
// its hp is printed.
import { expect, test } from 'vitest'
import { boot, type Row, type Scene } from '#engine/engine.ts'
import { load } from '#addons/scenemanager/scenemanager.addon.ts'
import { sim } from './demo_animal3d.sim.ts'
import file from './demo_animal3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('left alone, the animals walk their chains until a wolf meets a deer, chases it and bites it dead, and the deer lies where it fell', async () => {
  const f = structuredClone(file) as Scene & { prefabs: { scenemanager: { entry: string } } }
  f.prefabs.scenemanager.entry = 'hunt'
  const room = (await load(boot(f, sim), new URL('./', import.meta.url).href)).get('hunt')!
  const of = (kind: string) => room.rows.filter(r => r.kind === kind)
  const near = (r: Row) => Math.min(...of(r.kind === 'wolf' ? 'deer' : 'wolf').map(o => Math.hypot(o.data.pos[0] - r.data.pos[0], o.data.pos[2] - r.data.pos[2])))
  const lines: string[] = []
  const seen = new Set<string>()
  let t = 0
  const step = () => {
    room.step(DT)
    t += DT
    for (const r of [...of('wolf'), ...of('deer')]) seen.add(`${r.kind} ${r.data.doing}`)
    if (Math.round(t / DT) % 60 === 0) lines.push([t.toFixed(0).padStart(4), ...[...of('wolf'), ...of('deer')]
      .map(r => `${r.kind}${r.id} ${(r.data.doing || '-').padEnd(7)} ${near(r).toFixed(1).padStart(5)}m hp${r.data.hp}`)].join(' | '))
  }
  let dead: Row | undefined
  for (let i = 0; i < 900 / DT && !dead; i++) { step(); dead = of('deer').find(d => d.data.dead) }
  const fell = dead && [...dead.data.pos]
  for (let i = 0; i < 20 / DT; i++) step()
  console.log([...seen].sort().join(', ') + '\n' + lines.join('\n'))
  for (const s of ['wolf den', 'wolf prowl', 'deer den', 'deer prowl', 'wolf chase', 'deer shy', 'wolf strike', 'deer reel', 'deer fall']) expect(seen.has(s), s).toBe(true)
  expect(dead).toBeDefined()
  expect(dead!.data.doing).toBe('fall')
  expect(Math.hypot(dead!.data.pos[0] - fell![0], dead!.data.pos[2] - fell![2])).toBeLessThan(0.05)
}, 600000)
