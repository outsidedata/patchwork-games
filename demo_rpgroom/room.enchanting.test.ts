// The priest's blessing, played (`assets/room/enchanting.json`): put on the blade in hand, it is paid for, works at
// once, and stays on the blade.
import { expect, test } from 'vitest'
import { play } from './room.play.ts'
import file from './assets/room/enchanting.json' with { type: 'json' }
import gas from './assets/room/gas3d.json' with { type: 'json' }

const blessed = file.enchants.blessedEdge
const power = gas.effects.blessedEdge.modifiers[0].add

test('the held blade blessed, its power comes and goes with it', async () => {
  const p = await play('fighter')
  const sword = p.item('rustySword')
  const was = p.val(p.me(), 'power'), gold = p.count('gold'), rings = p.count('graveRing')
  p.talk('priest', 'priestBless')
  p.press('enchant', 'blessedEdge', p.item('leatherJerkin'))
  expect(p.count('gold')).toBe(gold)
  p.press('enchant', 'blessedEdge', sword)
  expect(p.entries().find(e => e.instance.id === sword)!.instance.enchant?.name).toBe('blessedEdge')
  expect(p.count('gold')).toBe(gold - blessed.gold)
  expect(p.count('graveRing')).toBe(rings - blessed.reagents[0].count)
  expect(p.val(p.me(), 'power')).toBe(was + power)
  p.press('hold', -1)
  const bare = p.val(p.me(), 'power')
  p.press('hold', 0)
  expect(p.val(p.me(), 'power')).toBe(was + power)
  expect(bare).toBeLessThan(was)
})

test('the priest\'s other blessing goes on what is worn, not on the blade', async () => {
  const p = await play('fighter')
  const hide = file.enchants.blessedHide
  const most = p.val(p.me(), 'maxHealth'), gold = p.count('gold')
  p.talk('priest', 'priestBless')
  p.press('enchant', 'blessedHide', p.item('rustySword'))
  expect(p.count('gold')).toBe(gold)
  p.press('enchant', 'blessedHide', p.item('leatherJerkin'))
  expect(p.count('gold')).toBe(gold - hide.gold)
  expect(p.val(p.me(), 'maxHealth')).toBe(most + gas.effects.blessedHide.modifiers[0].add)
})
