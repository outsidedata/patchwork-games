// The needs scene's test plants, each grown on node with the conditions its story gives it, laid out as the page lays it
// out: plain the same under anything; hungry walked down by too little nitrogen and back; extremes flowering only in
// very bright or very dark light; wet and dry going opposite ways under the same watering; fussy worn down faster by
// each weakness more; pod's one fruit swelling when the rest are plucked, bead's hardly; a worn pod's fruit smaller.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { load } from '#addons/scenemanager/scenemanager.addon.ts'
import { layout } from '#plugins/plants3d/plants3d.sim.ts'
import { sim } from './demo_plants3d.sim.ts'
import file from './demo_plants3d.scene.json' with { type: 'json' }
import sheet from './assets/plants.json' with { type: 'json' }

type Got = { name: string; age: number; value: number }
type Tend = { job: string; id: number; age: number }

const truth = boot(file as Scene, sim)
const room = (await load(truth, import.meta.url)).get('needs')! as any
truth.step(file.prefabs.engine.dt)
const w = { world: room.world, scene: room.scene, all: (kind: string) => room.rows.filter((r: any) => r.kind === kind) } as any

// The plant `plant` at `age`, given `got` and tended with `tends`.
const at = (plant: string, age: number, got: Got[] = [], tends: Tend[] = []) =>
  layout(w, { id: 900, kind: 'plant', data: { plant, pos: [0, 0, 0], rot: [0, 0, 0, 1], age, planted: 0, tends, met: [], got } } as any)
const given = (values: Record<string, number>): Got[] => Object.entries(values).map(([name, value]) => ({ name, age: 0, value }))
const count = (str: { s: string }[], s: string) => str.filter(m => m.s === s).length
const sets = (l: ReturnType<typeof at>, ...s: string[]) => l.cards.filter(c => s.includes(c.set)).length
const sized = (l: ReturnType<typeof at>, set: string) => l.cards.filter(c => c.set === set).map(c => c.height)
const decline = ['pale', 'yellowing', 'dropping', 'withering', 'sagging', 'stopped', 'dead']

// every condition the sheet names: each weakness's, and each a state's trigger reads
const conditions = [...new Set([
  ...Object.values(sheet.weaknesses).map(x => x.got),
  ...Object.values(sheet.plants).flatMap((p: any) => Object.values(p.states).flat().map((t: any) => t.got).filter(Boolean)),
])]

test('plain, weak to nothing, is the same plant with every condition at nothing and at its most', () => {
  for (const age of [40, 120, 300]) {
    const right = at('plain', age)
    expect(at('plain', age, given(Object.fromEntries(conditions.map(c => [c, 0]))))).toEqual(right)
    expect(at('plain', age, given(Object.fromEntries(conditions.map(c => [c, 1000]))))).toEqual(right)
  }
})

test('hungry inside its range never counts up', () => {
  for (const age of [40, 200, 400]) expect(at('hungry', age, given({ nitrogen: 0.8 })).counts).toEqual({ short_of_nitrogen: 0, total: 0 })
})

test('hungry short of nitrogen for five steps is smaller and paler, and comes back', () => {
  const short: Got[] = [{ name: 'nitrogen', age: 0, value: 0 }, { name: 'nitrogen', age: 24, value: 1 }]
  const fed = at('hungry', 24, given({ nitrogen: 1 }))
  const then = at('hungry', 20, short)
  expect(then.states).toEqual(['pale'])
  expect(sets(then, 'pale')).toBeGreaterThan(0)
  expect(Math.max(...sized(then, 'pale'))).toBeLessThan(Math.max(...sized(at('hungry', 20, given({ nitrogen: 1 })), 'leaf')))
  expect(count(at('hungry', 24, short).str, 'I')).toBe(count(fed.str, 'I'))
  const later = at('hungry', 60, short)
  expect(later).toEqual(at('hungry', 60, given({ nitrogen: 1 })))
})

test('hungry short of nitrogen for long walks down through each stage in turn, and dies', () => {
  const first: Record<string, number> = {}
  for (let age = 0; age <= 160; age += 4) for (const s of at('hungry', age, given({ nitrogen: 0 })).states) first[s] ??= age
  expect(Object.keys(first).sort()).toEqual([...decline].sort())
  for (let i = 1; i < decline.length; i++) expect(first[decline[i]]).toBeGreaterThan(first[decline[i - 1]])
  const dead = at('hungry', 160, given({ nitrogen: 0 }))
  expect(count(dead.str, 'A') + count(dead.str, 'L')).toBe(0)
  expect(dead.stems.flatMap(s => s.colour).every(c => c === sheet.plants.hungry.words.shoot.brown)).toBe(true)
})

test('hungry fed again before it dies climbs back, the leaves it lost lost', () => {
  const starved: Got[] = [{ name: 'nitrogen', age: 0, value: 0 }, { name: 'nitrogen', age: 84, value: 1 }]
  const low = at('hungry', 80, starved)
  expect(low.states).toContain('stopped')
  expect(low.states).not.toContain('dead')
  const back = at('hungry', 200, starved)
  expect(back.states).toEqual([])
  expect(count(back.str, 'I')).toBeGreaterThan(count(low.str, 'I'))
  expect(count(back.str, 'L')).toBeLessThan(count(at('hungry', 200, given({ nitrogen: 1 })).str, 'L'))
})

test('extremes flowers in very dark and very bright light, never in light between, and is never worn by it', () => {
  const dark = at('extremes', 60, given({ light: 0.1 }))
  const middling = at('extremes', 60, given({ light: 0.5 }))
  const bright = at('extremes', 60, given({ light: 0.9 }))
  expect(sets(dark, 'flower')).toBeGreaterThan(0)
  expect(sets(bright, 'flower')).toBeGreaterThan(0)
  expect(sets(middling, 'flower')).toBe(0)
  for (const l of [dark, middling, bright]) {
    expect(l.counts).toEqual({ total: 0 })
    expect(count(l.str, 'I')).toBe(count(middling.str, 'I'))
  }
})

test('wet and dry go opposite ways under the same watering', () => {
  const worn = (plant: string, water: number) => at(plant, 100, given({ water })).states.filter(s => decline.includes(s))
  expect(worn('wet', 1)).toEqual([])
  expect(worn('dry', 1).length).toBeGreaterThan(2)
  expect(worn('dry', 0)).toEqual([])
  expect(worn('wet', 0).length).toBeGreaterThan(2)
  expect(worn('wet', 0.5)).toEqual([])
  expect(worn('dry', 0.5)).toEqual([])
})

test('fussy is worn down faster by each weakness hit more', () => {
  const right = { phosphorus: 1, water: 0.5, light: 0.5 }
  const hit = { phosphorus: 0, water: 1, light: 1 }
  const fussy = (...which: (keyof typeof hit)[]) => at('fussy', 24, given({ ...right, ...Object.fromEntries(which.map(k => [k, hit[k]])) }))
  const ones = [fussy('phosphorus'), fussy('water'), fussy('light')]
  const twos = [fussy('phosphorus', 'water'), fussy('phosphorus', 'light'), fussy('water', 'light')]
  const three = fussy('phosphorus', 'water', 'light')
  const down = (l: ReturnType<typeof at>) => l.states.filter(s => decline.includes(s)).length
  for (const one of ones) expect(one.counts.total).toBeGreaterThan(0)
  for (const two of twos) for (const one of ones) {
    expect(two.counts.total).toBeGreaterThan(one.counts.total)
    expect(down(two)).toBeGreaterThan(down(one))
  }
  for (const two of twos) {
    expect(three.counts.total).toBeGreaterThan(two.counts.total)
    expect(down(three)).toBeGreaterThan(down(two))
  }
})

// Every flower and fruit but the first plucked at day 28, and the biggest fruit at day 120.
const plucked = (plant: string, got: Got[] = []) => {
  const [, ...rest] = at(plant, 28, got).cards.filter(c => c.set === 'flower' || c.set === 'fruit')
  return at(plant, 120, got, rest.map(c => ({ job: 'pluck', id: c.id, age: 28 })))
}
const biggest = (l: ReturnType<typeof at>) => Math.max(...sized(l, 'fruit'))

test("pod's one fruit left swells far bigger than each of a pod's many; bead's hardly", () => {
  const pods = at('pod', 120)
  expect(sets(pods, 'fruit')).toBeGreaterThan(2)
  const one = plucked('pod')
  expect(sets(one, 'fruit')).toBe(1)
  expect(biggest(one)).toBeGreaterThan(2 * biggest(pods))
  const beads = at('bead', 120)
  const bead = biggest(plucked('bead'))
  expect(bead).toBeGreaterThan(biggest(beads))
  expect(bead).toBeLessThan(1.3 * biggest(beads))
})

test("a worn pod's fruit are smaller than a pod's that is not", () => {
  const fed = at('pod', 120, given({ nitrogen: 1 }))
  const worn = at('pod', 120, given({ nitrogen: 0 }))
  expect(worn.states).toContain('stressed')
  expect(sets(worn, 'fruit')).toBe(sets(fed, 'fruit'))
  expect(biggest(worn)).toBeLessThan(biggest(fed))
})
