// What is worn and what is held, played (`assets/room/equipment.json`, `inventory.json`, `classes.json`).
import { expect, test } from 'vitest'
import { play } from './room.play.ts'
import gas from './assets/room/gas3d.json' with { type: 'json' }
import classes from './assets/room/classes.json' with { type: 'json' }

const adds = (effect: 'rustySword' | 'leatherJerkin' | 'apprenticeWand') => gas.effects[effect].modifiers[0].add

test('each class starts with its own numbers, its things on', async () => {
  const f = await play('fighter')
  expect(f.val(f.me(), 'power')).toBe(classes.classes.fighter.attributes.power + adds('rustySword'))
  expect(f.val(f.me(), 'maxHealth')).toBe(classes.classes.fighter.attributes.maxHealth + adds('leatherJerkin'))
  const w = await play('wizard')
  expect(w.val(w.me(), 'maxMana')).toBe(classes.classes.wizard.attributes.maxMana + adds('apprenticeWand'))
  for (const p of [f, w]) for (const i of classes.classes[p.me().data.class as 'fighter'].items) expect(p.count(i.item)).toBeGreaterThanOrEqual(i.count)
})

test('taken off and put on again, what it gives goes and comes back', async () => {
  const p = await play('fighter')
  const jerkin = p.item('leatherJerkin'), most = p.val(p.me(), 'maxHealth')
  p.press('takeOff', jerkin)
  expect(p.val(p.me(), 'maxHealth')).toBe(most - adds('leatherJerkin'))
  p.press('wear', jerkin)
  expect(p.val(p.me(), 'maxHealth')).toBe(most)
  p.press('drop', jerkin)
  expect(p.count('leatherJerkin')).toBe(0)
  expect(p.val(p.me(), 'maxHealth')).toBe(most - adds('leatherJerkin'))
})

test('a slot emptied, filled and held again, the sword is in hand again', async () => {
  const p = await play('fighter')
  const sword = p.item('rustySword'), power = p.val(p.me(), 'power')
  p.press('unslot', 0)
  expect(p.worn()).not.toContain(sword)
  expect(p.val(p.me(), 'power')).toBe(power - adds('rustySword'))
  p.press('slot', 1, sword)
  p.press('hold', 1)
  expect(p.worn()).toContain(sword)
  expect(p.val(p.me(), 'power')).toBe(power)
})

// A known fault of rpg3d: this fails until it is fixed (`rpg3d.quickbar.ts`, `addToSlot`).
test('KNOWN FAULT: a sword put in the empty slot in hand is in hand, and another slot can be picked after', async () => {
  const p = await play('fighter')
  const sword = p.item('rustySword')
  p.press('unslot', 0)
  p.press('hold', 1)
  p.press('slot', 1, sword)
  expect(p.worn()).toContain(sword)
  p.press('hold', 0)
  expect(p.worn()).not.toContain(sword)
})
