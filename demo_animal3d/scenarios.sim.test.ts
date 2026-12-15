// Every animal of the main scene is in the cast of a scenario of `assets/scenarios.json`. Each scenario's own run is
// its `<scene>.scenario.test.ts` (`scenarios.run.ts`).
import { expect, test } from 'vitest'
import scenarios from './assets/scenarios.json' with { type: 'json' }
import main from './assets/demo_animal3d.json' with { type: 'json' }
import type { Scenario } from './scenarios.run.ts'

test('every animal of the main scene is in a scenario', () => {
  const cast = new Set(Object.values(scenarios as Record<string, Scenario>).flatMap(s => Object.keys(s.cast)))
  const animals = Object.keys(main).filter(k => (main as Record<string, any>)[k].item)
  console.log(`${animals.filter(a => cast.has(a)).length} of ${animals.length} animals are in a scenario`)
  expect(animals.filter(a => !cast.has(a))).toEqual([])
})
