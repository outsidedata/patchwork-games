// The brawler as a class, played in the arena (`assets/arena/classes.json`, `gas3d.json`): picked, paid for, hurt, killed,
// geared, and taken through the talk, the shop, the forge, the blessing and a quest as the other two are; and the other
// two in the arena, landing their blows as they do in the room.
import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { play, type Play } from './room.play.ts'
import scene from './arena.scene.json' with { type: 'json' }
import classes from './assets/arena/classes.json' with { type: 'json' }
import defs from './assets/arena/defs.json' with { type: 'json' }
import gas from './assets/arena/gas3d.json' with { type: 'json' }
import { weapons } from './assets/arena/weapons.json' with { type: 'json' }
import crafting from './assets/room/crafting.json' with { type: 'json' }
import enchanting from './assets/room/enchanting.json' with { type: 'json' }
import vendor from './assets/room/vendor.json' with { type: 'json' }
import quests from './assets/room/quests.json' with { type: 'json' }

const A = gas.abilities, E = gas.effects
const near = 1.2
const health = (p: Play) => p.val(p.me(), 'health')
// The nearest of the dead, come within reach of the brawler's arm.
const met = (p: Play, within = 1.5) => {
  p.go('to the dead', p.living('zombie')[0], 9)
  const z = p.living('zombie').sort((a, b) => p.gap(a.data.pos) - p.gap(b.data.pos))[0]
  p.wait('it comes', 15, () => p.gap(z.data.pos) < within)
  p.face(z.data.pos)
  return z
}

test('picked, the brawler stands with the class file\'s numbers, abilities and things, and nothing in hand', async () => {
  const p = await play('brawler', 'arena')
  const k = classes.classes.brawler
  const jerkin = E.leatherJerkin.modifiers[0].add
  expect(p.val(p.me(), 'power')).toBe(k.attributes.power)
  expect(p.val(p.me(), 'maxHealth')).toBe(k.attributes.maxHealth + jerkin)
  for (const i of k.items) expect(p.count(i.item)).toBe(i.count)
  p.press('press', 'draw')
  p.press('press', 'switch')
  p.pass(1)
  expect(p.me().data.upperMotion).toBe(null)
  expect(p.me().data.weapon).toBe('')
})

test('the class screen has a card, a place to stand and an icon for all it shows of each class, side by side on the screen', () => {
  const { hud, lineup } = defs.player
  const all = Object.entries(classes.classes)
  const { first, size, step } = hud.classPick
  expect(lineup.across).toHaveLength(all.length)
  expect(step).toBeGreaterThanOrEqual(size[0])
  expect(first[0] + step * (all.length - 1) + size[0]).toBeLessThanOrEqual(scene.prefabs.engine.width)
  for (const [id, k] of all) {
    expect(hud.classColours, id).toHaveProperty(id)
    for (const a of k.abilities) {
      expect(hud.abilities, a).toHaveProperty(a)
      const icon = (scene.world.loader.assets as Record<string, { url: string }>)[`icon.${a}`]
      expect(existsSync(`.${icon.url}`), a).toBe(true)
    }
  }
})

test('the MMA kick is paid for and has to cool; the taunt gives power, and the punches show it', async () => {
  const p = await play('brawler', 'arena')
  const z = p.one('dummy')
  const mana = p.val(p.me(), 'mana'), power = p.val(p.me(), 'power')
  p.walk('to the practice zombie', z, near)
  p.send('press', 'special')
  p.wait('the kick thrown', 3, () => p.me().data.casting === 'mmaKick')
  expect(p.val(p.me(), 'mana')).toBe(mana - A.mmaKick.cost.mana)
  expect(p.tagged(p.me(), 'cooldown.mmaKick')).toBe(true)
  p.wait('it is over', 3, () => p.me().data.casting === null)
  p.send('press', 'special')
  p.pass(0.5)
  expect(p.me().data.casting).toBe(null)
  p.wait('cooled', A.mmaKick.cooldown, () => !p.tagged(p.me(), 'cooldown.mmaKick'))

  p.wait('it is back at its spot', 20, () => z.data.fell === '' && z.data.doing === 'idle' && z.data.since > 2)
  p.walk('to it again', z, near)
  p.send('press', 'skill')
  p.wait('taunted', 5, () => p.tagged(p.me(), 'rallied'))
  expect(p.me().data.clip).toBe('uataunt')
  expect(p.val(p.me(), 'power')).toBe(power + E.rallied.modifiers[0].add)
  p.wait('the taunt over', 5, () => p.me().data.motion === 'stand')
  const was = p.val(z, 'health'), jab = E.jab.modifiers[0]
  p.send('press', 'light')
  p.wait('the jab landed', 3, () => p.val(z, 'health') < was)
  expect(was - p.val(z, 'health')).toBe(-jab.add + power + E.rallied.modifiers[0].add)
})

test('the guard held turns bites aside and strafes; let go, they land', async () => {
  const p = await play('brawler', 'arena')
  const z = met(p, 3)
  p.send('guard', 1)
  p.wait('fists up', 5, () => p.me().data.motion === 'block' && p.me().data.clip === 'uaguard')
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
  const yaw = p.me().data.yaw, at = [...p.me().data.pos]
  p.send('stick', 1, 0)
  p.pass(0.5)
  expect(p.me().data.motion).toBe('guardwalk')
  expect(p.gap(at)).toBeGreaterThan(0.2)
  expect(Math.abs(p.me().data.yaw - yaw)).toBeLessThan(0.5)
  p.send('stick', 0, 0)
  p.send('guard', 0)
  p.wait('hurt', 10, () => health(p) < was)
})

test('use is a roll, a dive, a side step and a step back, by the way the stick is held', async () => {
  const p = await play('brawler', 'arena')
  const dodge = (set: () => void) => {
    set()
    p.pass(0.4)
    p.send('press', 'use')
    p.wait('the dodge', 3, () => /^ua(roll|dive|step)/.test(p.me().data.clip))
    const clip = p.me().data.clip
    p.send('stick', 0, 0); p.send('fast', 0); p.send('guard', 0)
    p.wait('it is over', 5, () => p.me().data.motion === 'stand')
    return clip
  }
  const got = [
    dodge(() => { p.send('stick', 0, -1) }),
    dodge(() => { p.send('fast', 1); p.send('stick', 0, -1) }),
    dodge(() => { p.send('guard', 1); p.send('stick', -1, 0) }),
    dodge(() => { p.send('guard', 1); p.send('stick', 1, 0) }),
    dodge(() => { p.send('guard', 1); p.send('stick', 0, 1) }),
  ]
  expect(new Set(got)).toEqual(new Set(['uaroll', 'uadive', 'uastepleft', 'uastepright', 'uastepback']))
})

test('struck in the middle of a punch, the punch stops and lands nothing', async () => {
  const p = await play('brawler', 'arena')
  const z = met(p)
  let stopped = false
  for (let i = 0; i < 40 && !stopped; i++) {
    p.wait('it bites', 10, () => { p.face(z.data.pos); return z.data.casting !== null })
    // Pressed so that the bite comes while the kick is still on its way.
    const was = health(p)
    let pressed = false
    p.wait('the bite over', 5, () => {
      if (!pressed && z.data.clipT > 0.75) { p.send('press', 'heavy'); pressed = true }
      return z.data.casting === null
    })
    if (health(p) < was && p.me().data.clip === 'uahit') {
      const hits = z.data.hits
      p.step()
      expect(p.me().data.casting).toBe(null)
      p.pass(0.3)
      expect(z.data.hits).toBe(hits)
      stopped = true
    }
    if (health(p) < 6) break
  }
  expect(stopped).toBe(true)
})

test('killed, the brawler lies there, and gets up with some of their health', async () => {
  const p = await play('brawler', 'arena')
  met(p)
  p.wait('killed', 100, () => p.me().data.dead)
  p.send('press', 'light')
  p.pass(0.5)
  expect(p.me().data.casting).toBe(null)
  p.press('release')
  p.step()
  expect(p.me().data.dead).toBe(false)
  expect(health(p)).toBeCloseTo(p.val(p.me(), 'maxHealth') * E.risen.modifiers[0].plus.times, 5)
})

test('a sword bought and held adds its power to a punch, and the hands stay bare', async () => {
  const p = await play('brawler', 'arena')
  const z = p.one('dummy')
  const power = p.val(p.me(), 'power')
  p.talk('smith', 'smithShop')
  p.press('buy', vendor.vendors.smith.room.findIndex(s => s.item === 'rustySword'), 1)
  p.press('leave')
  p.bye()
  p.press('slot', 0, p.item('rustySword'))
  p.press('hold', 0)
  p.pass(1)
  expect(p.val(p.me(), 'power')).toBe(power + E.rustySword.modifiers[0].add)
  expect(p.me().data.upperMotion).toBe(null)
  p.go('back', [-5, 0, -1.8], 1)
  p.walk('to the practice zombie', z, near)
  const was = p.val(z, 'health'), jab = E.jab.modifiers[0]
  p.send('press', 'light')
  p.wait('the jab landed', 3, () => p.val(z, 'health') < was)
  expect(p.me().data.clip).toBe('uajab')
  expect(was - p.val(z, 'health')).toBe(-jab.add + p.val(p.me(), 'power'))
})

test('the forge and the blessing work for the brawler', async () => {
  const p = await play('brawler', 'arena')
  const recipe = crafting.recipes.ironSword, hide = enchanting.enchants.blessedHide
  p.talk('smith', 'smithShop')
  p.press('buy', vendor.vendors.smith.room.findIndex(s => s.item === 'rustySword'), 1)
  p.press('leave')
  p.talk('smith', 'smithTrain')
  p.press('learn', 'ironSword')
  p.press('leave')
  p.go('to the anvil', p.one('smith'), recipe.focus.reach * 0.5)
  p.press('craft', 'ironSword')
  expect(p.count('ironSword')).toBe(recipe.creates.count)
  const most = p.val(p.me(), 'maxHealth'), gold = p.count('gold')
  p.talk('priest', 'priestBless')
  p.press('enchant', 'blessedHide', p.item('leatherJerkin'))
  expect(p.count('gold')).toBe(gold - hide.gold)
  expect(p.val(p.me(), 'maxHealth')).toBe(most + E.blessedHide.modifiers[0].add)
})

test('a quest is taken, done bare-handed and handed in', async () => {
  const p = await play('brawler', 'arena')
  const { graves } = quests.quests
  p.talk('old_woman', 'graves', 'takeGraves')
  p.bye()
  p.fight('the dead put down', () => p.living('zombie').sort((a, b) => p.gap(a.data.pos) - p.gap(b.data.pos))[0], () => p.fact('quest.graves') === 1, 120)
  p.talk('old_woman')
  const gold = p.count('gold')
  p.press('choose', 0)
  expect(p.count('gold')).toBe(gold + graves.gold)
})

test('from a stand, and from every stop and guard, running back the way it came never sticks', async () => {
  const p = await play('brawler', 'arena')
  const yaw = () => p.me().data.yaw
  for (const [from, set] of [
    ['a stand', () => {}],
    ['a run let go', () => { p.send('fast', 1); p.send('stick', 0, -1); p.pass(1); p.send('stick', 0, 0); p.pass(0.1) }],
    ['a guard let go', () => { p.send('guard', 1); p.pass(1); p.send('guard', 0) }],
  ] as const) {
    set()
    const [x, , z] = p.me().data.pos, a = yaw()
    p.face([x - Math.sin(a) * 9, 0, z - Math.cos(a) * 9])
    p.send('fast', 1)
    p.send('stick', 0, -1)
    p.pass(1.5)
    expect(p.gap([x, 0, z]), from).toBeGreaterThan(1)
    p.send('stick', 0, 0); p.send('fast', 0)
    p.wait('stood still', 5, () => p.me().data.motion === 'stand')
  }
})

test('a fighter\'s sword and a wizard\'s bolt land on the arena\'s dead as they do on the room\'s', async () => {
  for (const [name, ability, effect] of [['fighter', 'slash', 'slash'], ['wizard', 'arcaneBolt', 'arcane']] as const) {
    const p = await play(name, 'arena')
    const z = met(p, name === 'fighter' ? weapons.sword.arcade.reach['*'] * 0.7 : 6)
    const m = (E as any)[effect].modifiers[0]
    const was = p.val(z, 'health')
    p.send('press', 'light')
    p.wait(`the ${ability} landed`, 5, () => p.val(z, 'health') < was)
    expect(was - p.val(z, 'health')).toBe(-m.add + (m.plus ? p.val(p.me(), 'power') : 0))
    expect(z.data.down).toBe(0)
    // The sword lands as a punch does: both freeze, and the one struck is shoved and bent. A bolt makes it flinch.
    if (name === 'fighter') expect([p.me().data.stop > 0, z.data.stop > 0, z.data.hits, Object.keys(z.data.jolt).length > 0]).toEqual([true, true, 1, true])
    else expect([z.data.clip, z.data.hits]).toEqual(['hit', 0])
  }
})
