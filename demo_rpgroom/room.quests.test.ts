// Quests, played from the offer to the reward: one of kills, then the one after it, of a thing carried
// (`assets/room/quests.json`).
import { expect, test } from 'vitest'
import { play } from './room.play.ts'
import file from './assets/room/quests.json' with { type: 'json' }

const { graves, bones } = file.quests
const TAKEN = 3, DONE = 1, REWARDED = 6

test('the graves: taken, counted, done, handed in, paid, and only then the bones offered', async () => {
  const p = await play('fighter')
  expect(p.talk('priest').choices.some(c => c.concept === 'takeBones')).toBe(false)
  p.talk('old_woman', 'graves', 'takeGraves')
  expect(p.fact('quest.graves')).toBe(TAKEN)
  p.bye()
  const { kind, count } = graves.kills[0]
  p.fight('the dead put down', () => p.living(kind)[0], () => p.fact('quest.graves') === DONE)
  expect(p.fact(`quest.graves.kill.${kind}`)).toBeGreaterThanOrEqual(count)
  p.talk('old_woman')
  const gold = p.count('gold')
  p.press('choose', 0)
  expect(p.fact('quest.graves')).toBe(REWARDED)
  expect(p.count('gold')).toBe(gold + graves.gold)
  expect(p.fact('world.graves.cleared')).toBe(1)

  const { item, count: few } = bones.items[0]
  const had = p.count(item), bars = p.count('ironBar'), purse = p.count('gold')
  expect(had).toBeGreaterThanOrEqual(few)
  p.talk('priest', 'takeBones')
  p.step()
  expect(p.fact('quest.bones')).toBe(DONE)
  p.bye()
  p.talk('priest', 'handBones')
  expect(p.fact('quest.bones')).toBe(REWARDED)
  expect(p.count(item)).toBe(had - few)
  expect(p.count('ironBar')).toBe(bars + bones.rewards[0].count)
  expect(p.count('gold')).toBe(purse + bones.gold)
})

test('a thing the quest wants thrown away, the quest is no longer done', async () => {
  const p = await play('fighter')
  p.talk('old_woman', 'graves', 'takeGraves')
  p.bye()
  p.fight('the dead put down', () => p.living('zombie')[0], () => p.fact('quest.graves') === DONE)
  p.talk('old_woman', 'handGraves')
  p.talk('priest', 'takeBones')
  p.step()
  expect(p.fact('quest.bones')).toBe(DONE)
  for (const e of p.entries().filter(e => e.instance.definition === 'boneShard')) p.press('drop', e.instance.id)
  p.step()
  expect(p.fact('quest.bones')).toBe(TAKEN)
})
