// hunger's `feed`, on demo_animal3d's hunt stepped on the server alone: a wolf kills a deer, goes to the body, eats
// it, and then hunts a living deer; no wolf ever
// chases a dead one. The timeline of every animal's doing, nearest other kind, and hp is printed.
import { expect, test } from 'vitest'
import { boot, type Row, type Scene } from '#engine/engine.ts'
import { load } from '#addons/scenemanager/scenemanager.addon.ts'
import { sim } from '../../demo_animal3d.sim.ts'
import file from '../../demo_animal3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('a wolf that kills a deer eats the body and then hunts a living deer', async () => {
  const f = structuredClone(file) as Scene & { prefabs: { scenemanager: { entry: string } } }
  f.prefabs.scenemanager.entry = 'hunt'
  const room = (await load(boot(f, sim), new URL('../../', import.meta.url).href)).get('hunt')!
  const of = (kind: string) => room.rows.filter(r => r.kind === kind)
  const near = (r: Row) => Math.min(...of(r.kind === 'wolf' ? 'deer' : 'wolf').map(o => Math.hypot(o.data.pos[0] - r.data.pos[0], o.data.pos[2] - r.data.pos[2])))
  const lines: string[] = []
  let onDead = 0
  let t = 0
  const step = () => {
    room.step(DT)
    t += DT
    for (const w of of('wolf')) if (w.data.doing === 'chase' && of('deer').some(d => d.id === w.data.target && d.data.dead)) onDead++
    if (Math.round(t / DT) % 60 === 0) lines.push([t.toFixed(0).padStart(4), ...[...of('wolf'), ...of('deer')]
      .map(r => `${r.kind}${r.id} ${(r.data.doing || '-').padEnd(6)} ${near(r).toFixed(1).padStart(5)}m hp${r.data.hp}${r.kind === 'wolf' ? ` fed[${r.data.fed}]` : ''}`)].join(' | '))
  }
  let first: Row | undefined
  for (let i = 0; i < 900 / DT && !first; i++) { step(); first = of('deer').find(d => d.data.dead) }
  expect(first, 'a deer is killed').toBeDefined()
  const killed = t
  const fell = first!.id
  let fed: Row | undefined
  for (let i = 0; i < 120 / DT && !fed; i++) { step(); fed = of('wolf').find(w => w.data.fed.includes(first!.id)) }
  expect(fed, 'a wolf eats the body').toBeDefined()
  const ate = t
  let next: Row | undefined
  for (let i = 0; i < 1800 / DT && !next; i++) {
    step()
    next = of('wolf').find(w => w.data.fed.includes(fell) && (w.data.doing === 'chase' || w.data.doing === 'strike'))
  }
  console.log(`killed ${killed.toFixed(1)}s, wolf${fed!.id} ate from ${ate.toFixed(1)}s, after: ${next ? `wolf${next.id} ${next.data.doing} at ${t.toFixed(1)}s` : 'no hunt'}\n` + lines.join('\n'))
  expect(next, 'after eating, a wolf hunts a living deer').toBeDefined()
  expect(onDead, 'steps a wolf spent chasing a dead deer').toBe(0)
}, 900000)
