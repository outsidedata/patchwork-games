// The forge, played (`assets/room/crafting.json`): the iron sword learned from the smith and made at his anvil.
import { expect, test } from 'vitest'
import { play } from './room.play.ts'
import file from './assets/room/crafting.json' with { type: 'json' }

const recipe = file.recipes.ironSword
const cost = file.trainers.smith.room[0].cost

test('unlearned nothing is made; learned and paid for, it is made at the anvil from what it takes, and nowhere else', async () => {
  const p = await play('fighter')
  p.go('to the anvil', p.one('smith'), recipe.focus.reach * 0.5)
  p.press('craft', 'ironSword')
  expect(p.count('ironSword')).toBe(0)
  const gold = p.count('gold')
  p.talk('smith', 'smithTrain')
  p.press('learn', 'ironSword')
  expect(p.fact('recipe.ironSword')).toBe(1)
  expect(p.count('gold')).toBe(gold - cost)
  p.press('leave')
  p.press('unslot', 0)
  p.go('away from the anvil', p.one('zombie').data.pos.map((v: number) => v * 0.4), 1)
  p.press('craft', 'ironSword')
  expect(p.count('ironSword')).toBe(0)
  p.go('to the anvil', p.one('smith'), recipe.focus.reach * 0.5)
  const had = recipe.reagents.map(r => p.count(r.item))
  p.press('craft', 'ironSword')
  expect(p.count('ironSword')).toBe(recipe.creates.count)
  recipe.reagents.forEach((r, i) => expect(p.count(r.item)).toBe(had[i] - r.count))
  p.press('craft', 'ironSword')
  expect(p.count('ironSword')).toBe(recipe.creates.count)
})
