// A scenario of `assets/scenarios.json`, stepped on the server alone, nothing moved by hand. A scenario's entry:
//   scene    its scene in the manager
//   within   the seconds of game time it has
//   cast     `{ <kind>: { does, verbs } }`: the behaviour keys a row of the kind must be seen doing and the verbs it
//            must be seen on
//   dies     kinds of which one row at least must be dead by the end
//   returns  kinds of which a row must be seen back on `den` or `prowl` after it has acted on another animal
// A row acts on another while its `toward` (`{ id, doing }`, written by the game's behaviours) names its own `doing`.
// Every kind of a cast must act on a row of another kind, or be acted on by one. The run's timeline is printed: one
// line each time a row's `doing` or the row it acts on changes.
// Before any run: every verb a scenario's definitions name is one the animal's item has (`assets/<item>.verbs.json`).
// `scenario(name)` is the two tests of one scenario; each scenario's own `<scene>.scenario.test.ts` calls it, so a
// scenario is run alone: `yarn vitest run games/demo_animal3d/<scene>.scenario.test.ts`.
import fs from 'node:fs'
import path from 'node:path'
import { expect, test } from 'vitest'
import { boot, type Row, type Scene } from '#engine/engine.ts'
import { load } from '#addons/scenemanager/scenemanager.addon.ts'
import { sim } from './demo_animal3d.sim.ts'
import file from './demo_animal3d.scene.json' with { type: 'json' }
import scenarios from './assets/scenarios.json' with { type: 'json' }

export type Scenario = { scene: string; within: number; cast: Record<string, { does: string[]; verbs: string[] }>; dies: string[]; returns: string[] }
const DT = file.prefabs.engine.dt
const assets = path.join(import.meta.dirname, 'assets')
const read = (name: string) => JSON.parse(fs.readFileSync(path.join(assets, name), 'utf8'))
// the settings that name a verb, in a behaviour's settings or one level under them
const VERBS = ['clip', 'stand', 'clips', 'rest', 'in', 'hold', 'out', 'point', 'drop', 'up']

export function scenario(name: string) {
  const s = (scenarios as Record<string, Scenario>)[name]
  test('every verb its definitions name is one the animal has', () => {
    const defs = read(`${s.scene}.json`) as Record<string, any>
    const missing: string[] = []
    for (const [kind, k] of Object.entries(defs)) {
      if (!k.item) continue
      const has = read(`${k.item}.verbs.json`)
      const check = (where: string, set: Record<string, any>) => {
        for (const [key, v] of Object.entries(set)) {
          if (VERBS.includes(key)) for (const verb of [v].flat()) if (typeof verb === 'string' && !has[verb]) missing.push(`${kind} ${where}.${key}: ${verb}`)
          if (v && typeof v === 'object' && !Array.isArray(v)) check(`${where}.${key}`, v)
        }
      }
      check('behaviors', k.behaviors ?? {})
      for (const key of ['ground', 'takeoff', 'landing']) for (const verb of k[key] ?? []) if (!has[verb]) missing.push(`${kind} ${key}: ${verb}`)
      for (const verb of Object.entries(k.wet ?? {}).flat() as string[]) if (!has[verb]) missing.push(`${kind} wet: ${verb}`)
    }
    for (const [kind, c] of Object.entries(s.cast)) {
      expect(defs[kind], `${kind} has no definition in assets/${s.scene}.json`).toBeDefined()
      const has = read(`${defs[kind].item}.verbs.json`)
      for (const verb of c.verbs) if (!has[verb]) missing.push(`${kind} cast verb: ${verb}`)
    }
    expect(missing).toEqual([])
  })

  test('left alone, every animal of its cast does what its entry says, with another animal', async () => {
    const f = structuredClone(file) as Scene & { prefabs: { scenemanager: { entry: string } } }
    f.prefabs.scenemanager.entry = s.scene
    const room = (await load(boot(f, sim), new URL('./', import.meta.url).href)).get(s.scene)!
    const kinds = Object.keys(s.cast)
    const rows = () => room.rows.filter(r => kinds.includes(r.kind))
    const did = new Set<string>(), played = new Set<string>(), met = new Set<string>(), back = new Set<string>(), died = new Set<string>()
    const acted = new Set<number>()
    const was = new Map<number, string>()
    const kindOf = new Map<number, string>()
    const lines: string[] = []
    const other = (r: Row): Row | undefined => {
      const t = r.data.toward as { id: number; doing: string } | null
      return t && t.doing === r.data.doing ? room.rows.find(o => o.id === t.id) : undefined
    }
    const need = () => kinds.flatMap(k => [
      ...s.cast[k].does.filter(d => !did.has(`${k} ${d}`)).map(d => `${k} never does ${d}`),
      ...s.cast[k].verbs.filter(v => !played.has(`${k} ${v}`)).map(v => `${k} is never on ${v}`),
      ...(met.has(k) ? [] : [`${k} never acts on another animal and none acts on it`]),
    ]).concat(s.dies.length && !s.dies.some(k => died.has(k)) ? [`none of ${s.dies.join(', ')} dies`] : [], s.returns.filter(k => !back.has(k)).map(k => `${k} never goes back to its chain`))
    let t = 0
    for (let i = 0; i < s.within / DT; i++) {
      room.step(DT)
      t += DT
      for (const r of rows()) {
        kindOf.set(r.id, r.kind)
        did.add(`${r.kind} ${r.data.doing}`)
        played.add(`${r.kind} ${r.data.verb}`)
        if (r.data.dead) died.add(r.kind)
        const o = other(r)
        if (o && o.kind !== r.kind) { met.add(r.kind); met.add(o.kind); acted.add(r.id) }
        if (acted.has(r.id) && !o && (r.data.doing === 'den' || r.data.doing === 'prowl')) back.add(r.kind)
        const now = `${r.data.doing || '-'} ${o ? `${o.kind}${o.id}` : ''}`
        if (was.get(r.id) !== now) {
          was.set(r.id, now)
          lines.push(`${t.toFixed(1).padStart(6)}  ${`${r.kind}${r.id}`.padEnd(28)} ${(r.data.doing || '-').padEnd(8)} ${String(r.data.verb).padEnd(18)} ${o ? `${o.kind}${o.id}` : ''}`)
        }
      }
      for (const [id, kind] of kindOf) if (!room.rows.some(r => r.id === id) && was.get(id) !== 'gone') { was.set(id, 'gone'); lines.push(`${t.toFixed(1).padStart(6)}  ${`${kind}${id}`.padEnd(28)} gone`) }
      if (i % 60 === 0 && !need().length) break
    }
    console.log(`${name}: ${t.toFixed(0)} s of ${s.within}\n` + lines.join('\n'))
    expect(need()).toEqual([])
  }, 600000)
}
