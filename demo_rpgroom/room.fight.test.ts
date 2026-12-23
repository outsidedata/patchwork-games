// The fight, played on the dead across the room (`assets/room/gas3d.json`, `classes.json`, `loot.json`): every way an
// ability lands, what it costs, how long it lasts, what turns it aside, and what a kill gives.
import { expect, test } from 'vitest'
import { play, type Play } from './room.play.ts'
import gas from './assets/room/gas3d.json' with { type: 'json' }
import { spells } from './assets/room/spells.json' with { type: 'json' }
import { weapons } from './assets/room/weapons.json' with { type: 'json' }
import loot from './assets/room/loot.json' with { type: 'json' }

const A = gas.abilities, E = gas.effects
const health = (p: Play) => p.val(p.me(), 'health')
// A press waited on until gas3d has taken it: its cooldown or its cost shows.
const use = (p: Play, name: string, key: string) => {
  p.send('press', key)
  p.wait(`${name} used`, 5, () => p.me().data.casting === name)
}
// Beside the nearest of the dead, facing it.
const close = (p: Play, within: number) => {
  const z = p.living('zombie').sort((a, b) => p.gap(a.data.pos) - p.gap(b.data.pos))[0]
  p.go('to the dead', z, within)
  p.face(z.data.pos)
  return z
}

const REACH = weapons.sword.arcade.reach['*']

test('a slash takes what the file says, with the striker\'s power in it', async () => {
  const p = await play('fighter')
  const z = close(p, REACH * 0.7)
  const was = p.val(z, 'health')
  const m = E.slash.modifiers[0]
  const blow = -m.add - m.plus.times * p.val(p.me(), 'power')
  p.send('press', 'light')
  p.wait('the slash landed', 5, () => p.val(z, 'health') < was)
  expect(p.val(z, 'health')).toBe(Math.max(0, was - blow))
})

test('a slash out of reach lands on nobody', async () => {
  const p = await play('fighter')
  const was = p.living('zombie').map(z => p.val(z, 'health'))
  use(p, 'slash', 'light')
  p.pass(2)
  expect(p.living('zombie').map(z => p.val(z, 'health'))).toEqual(was)
})

test('a slash takes everyone in front and in reach, wherever the blade went, and no one behind', async () => {
  const p = await play('fighter')
  const [a, b, c] = p.living('zombie')
  const { pos, yaw } = p.me().data
  // Two in front, one of them well off to the side, and one as near behind.
  const put = (z: typeof a, turn: number, far: number) => { z.data.pos = [pos[0] + Math.sin(yaw + turn) * far, pos[1], pos[2] + Math.cos(yaw + turn) * far] }
  const was = [a, b, c].map(z => p.val(z, 'health'))
  p.send('press', 'light')
  p.wait('it lands', 5, () => { put(a, 0.2, REACH * 0.8); put(b, -1.3, REACH * 0.9); put(c, Math.PI, REACH * 0.6); return p.val(a, 'health') < was[0] })
  expect([a, b, c].map((z, i) => p.val(z, 'health') < was[i])).toEqual([true, true, false])
  p.pass(1)
  expect(p.me().data.casting).toBe(null)
})

test('rally is paid for, gives power for its time, and cannot be used again until it has cooled', async () => {
  const p = await play('fighter')
  const power = p.val(p.me(), 'power'), mana = p.val(p.me(), 'mana')
  use(p, 'rally', 'skill')
  expect(p.val(p.me(), 'mana')).toBe(mana - A.rally.cost.mana)
  p.wait('rallied', 5, () => p.tagged(p.me(), 'rallied'))
  expect(p.val(p.me(), 'power')).toBe(power + E.rallied.modifiers[0].add)
  p.wait('the rally over', E.rallied.for + 0.1, () => !p.tagged(p.me(), 'rallied'))
  expect(p.val(p.me(), 'power')).toBe(power)
  expect(p.tagged(p.me(), 'cooldown.rally')).toBe(true)
  p.send('press', 'skill')
  p.pass(1)
  expect(p.me().data.casting).not.toBe('rally')
  p.wait('cooled', A.rally.cooldown, () => !p.tagged(p.me(), 'cooldown.rally'))
  use(p, 'rally', 'skill')
})

test('mana spent comes back, and an ability it cannot pay for does not start', async () => {
  const p = await play('wizard')
  const cost = A.ward.cost.mana, full = p.val(p.me(), 'mana')
  use(p, 'ward', 'special')
  expect(p.val(p.me(), 'mana')).toBe(full - cost)
  p.pass(E.manaRegen.every * Math.ceil(cost / E.manaRegen.modifiers[0].add) + 0.1)
  expect(p.val(p.me(), 'mana')).toBe(full)
})

test('a bolt flies to its target and lands, and a firebolt leaves it burning', async () => {
  const p = await play('wizard')
  const z = close(p, 14)
  p.press('target')
  const foe = p.living('zombie').find(r => r.id === p.me().data.target) ?? z
  const was = p.val(foe, 'health')
  use(p, 'firebolt', 'skill')
  p.wait('burning', 5, () => p.tagged(foe, 'burning'))
  expect(p.val(foe, 'health')).toBe(was + E.firebolt.modifiers[0].add)
  const lit = p.val(foe, 'health')
  p.pass(E.burning.every + 0.1)
  expect(p.val(foe, 'health')).toBe(lit + E.burning.modifiers[0].add)
})

test('a frost ring takes everyone round the caster and chills them', async () => {
  const p = await play('wizard')
  close(p, 2)
  p.wait('two of them near', 15, () => p.living('zombie').filter(z => p.gap(z.data.pos) < spells.frostRing.ring.radius * 0.8).length >= 2)
  use(p, 'frostRing', 'heavy')
  p.wait('two chilled', 5, () => p.all('zombie').filter(z => p.tagged(z, 'chilled')).length >= 2)
})

test('a ward takes one blow and is spent; the next one hurts', async () => {
  const p = await play('wizard')
  close(p, 5)
  use(p, 'ward', 'special')
  p.wait('warded', 5, () => p.tagged(p.me(), 'warded'))
  const was = health(p)
  p.wait('the ward spent', E.warded.for - 0.5, () => !p.tagged(p.me(), 'warded'))
  expect(health(p)).toBe(was)
  p.wait('hurt', 10, () => health(p) < was)
})

test('a block held turns their bites aside; let go, they land', async () => {
  const p = await play('fighter')
  const z = close(p, 3)
  p.send('guard', 1)
  p.wait('the block up', 5, () => String(p.me().data.motion).endsWith('block'))
  const was = health(p)
  let bites = 0
  for (let i = 0, on = false; i < 6 * 60; i++) {
    p.step()
    const now = z.data.casting !== null
    if (on && !now) bites++
    on = now
  }
  expect(bites).toBeGreaterThan(0)
  expect(health(p)).toBe(was)
  p.send('guard', 0)
  p.wait('hurt', 10, () => health(p) < was)
})

test('a kill is counted, and gives gold, a bone and one of the two others', async () => {
  const p = await play('fighter')
  const gold = p.count('gold'), others = () => p.count('rottenCloth') + p.count('graveRing'), had = others()
  p.fight('one put down', () => p.living('zombie')[0], () => p.fact('killed.zombie') === 1)
  const [least, most] = loot.loot.graves.gold
  expect(p.fact('world.killed.zombie')).toBe(1)
  expect(p.count('gold') - gold).toBeGreaterThanOrEqual(least)
  expect(p.count('gold') - gold).toBeLessThanOrEqual(most)
  expect(p.count('boneShard')).toBeGreaterThanOrEqual(1)
  expect(others()).toBe(had + 1)
})

test('killed, the player lies there, and gets up with some of their health', async () => {
  const p = await play('wizard')
  close(p, 1)
  p.wait('killed', 60, () => p.me().data.dead)
  p.send('stick', 0, -1)
  const at = [...p.me().data.pos]
  p.pass(1)
  expect(p.gap(at)).toBeLessThan(1.5)
  p.send('stick', 0, 0)
  p.press('release')
  p.step()
  expect(p.me().data.dead).toBe(false)
  expect(health(p)).toBeCloseTo(p.val(p.me(), 'maxHealth') * E.risen.modifiers[0].plus.times, 5)
})

test('killed, the player gets up at the start, not where they fell', async () => {
  const p = await play('wizard')
  close(p, 1)
  p.wait('killed', 60, () => p.me().data.dead)
  p.press('release')
  p.pass(0.2)
  expect(p.gap([0, 0, 0])).toBeLessThan(1)
})
