// The gunfighter in the arena, played (`arena.scene.json`, `assets/arena/classes.json`, `assets/arena/gas3d.json`,
// `assets/arena/guns.json`): the pistol the class gives, its shot, its fan, its heavy round, steadying, the sights and
// the reload. Health is the ability's to take (gas3d's file); the rounds, the cone and the reload are the pistol's
// (the guns sheet).
import { expect, test } from 'vitest'
import { play, type Play } from './room.play.ts'
import gas from './assets/arena/gas3d.json' with { type: 'json' }
import classes from './assets/arena/classes.json' with { type: 'json' }
import sheet from './assets/arena/guns.json' with { type: 'json' }

const A = gas.abilities, C = classes.classes.gunfighter
const feed = sheet.guns.glock17.words.feed.magazine
const full = feed.size + feed.chamber

// What an ability's round takes, the gunfighter's power in it.
const takes = (p: Play, ability: 'shot' | 'fan' | 'heavyRound') => {
  const [m] = (gas.effects as any)[A[ability].effects[0]].modifiers
  return -m.add - m.plus.times * p.val(p.me(), 'power')
}
const gun = (p: Play) => p.me().data.gun
const left = (p: Play) => gun(p).rounds + gun(p).chambered
// The practice zombie's chest, which the look is put on.
const chest = (p: Play) => { const [x, y, z] = p.one('dummy').data.pos; return [x, y + 1, z] }
// The trigger let go and no move of the pistol's playing, so the next press is taken.
const idle = (p: Play) => p.wait('the pistol idle', 3, () => !gun(p).held && gun(p).pressed === 0 && !gun(p).act)
// One press of a key and its rounds let go: how much health the practice zombie lost.
const fire = (p: Play, key: string, rounds: number) => {
  const z = p.one('dummy'), was = p.val(z, 'health'), shots = gun(p).shots
  idle(p)
  p.press('press', key)
  p.wait(`${rounds} round(s) on ${key}`, 3, () => gun(p).shots === shots + rounds && p.me().data.firing === null)
  return was - p.val(z, 'health')
}

test('the gunfighter starts with the pistol in hand and loaded, and no other class carries one', async () => {
  const p = await play('gunfighter', 'arena')
  expect(p.me().data.class).toBe('gunfighter')
  expect(p.val(p.me(), 'power')).toBe(C.attributes.power)
  expect(gun(p).name).toBe(C.gun.name)
  expect(gun(p).carry).toBe(C.gun.carries.stand)
  expect(left(p)).toBe(full)
  for (const other of ['fighter', 'wizard', 'brawler'] as const) expect((await play(other, 'arena')).me().data.gun).toBe(null)
})

test('a shot where the reticle points takes the shot\'s health from who it hits and spends a round', async () => {
  const p = await play('gunfighter', 'arena')
  p.aim(chest(p))
  expect(fire(p, 'light', 1)).toBe(takes(p, 'shot'))
  expect(left(p)).toBe(full - 1)
  // turned away, the round hits nobody
  p.press('look', Math.PI, 0)
  expect(fire(p, 'light', 1)).toBe(0)
  expect(left(p)).toBe(full - 2)
})

test('fanning lets its rounds go on one press, then cools down', async () => {
  const p = await play('gunfighter', 'arena')
  const rounds = A.fan.delivery.gun.rounds
  p.aim(chest(p))
  fire(p, 'heavy', rounds)
  expect(left(p)).toBe(full - rounds)
  expect(p.tagged(p.me(), 'cooldown.fan')).toBe(true)
  p.press('press', 'heavy')
  p.pass(0.5)
  expect(left(p)).toBe(full - rounds)
})

test('a heavy round takes more than a shot, costs mana and cools down', async () => {
  const p = await play('gunfighter', 'arena')
  const mana = p.val(p.me(), 'mana')
  p.aim(chest(p))
  const took = fire(p, 'special', A.heavyRound.delivery.gun.rounds)
  expect(took).toBe(takes(p, 'heavyRound'))
  expect(took).toBeGreaterThan(takes(p, 'shot'))
  expect(p.val(p.me(), 'mana')).toBe(mana - A.heavyRound.cost.mana)
  expect(p.tagged(p.me(), 'cooldown.heavyRound')).toBe(true)
})

test('steadying gives power, and the next shot takes more for it', async () => {
  const p = await play('gunfighter', 'arena')
  const plain = takes(p, 'shot')
  p.press('press', 'skill')
  p.wait('steadied', 5, () => p.val(p.me(), 'power') > C.attributes.power)
  p.wait('the gun back in hand', 5, () => p.me().data.motion === 'gunstand')
  p.aim(chest(p))
  const took = fire(p, 'light', 1)
  expect(took).toBe(takes(p, 'shot'))
  expect(took).toBeGreaterThan(plain)
})

// How far a group of rounds spreads: the mean angle, in degrees, of each from the middle of the group.
const spread = (dirs: number[][]) => {
  const mid = [0, 1, 2].map(i => dirs.reduce((s, d) => s + d[i], 0) / dirs.length), n = Math.hypot(...mid)
  return dirs.reduce((s, d) => s + Math.acos(Math.min(1, (d[0] * mid[0] + d[1] * mid[1] + d[2] * mid[2]) / n)), 0) / dirs.length * 180 / Math.PI
}
// Six rounds let go one at a time at the practice zombie's chest, the cone and the kick settled before each.
const group = (p: Play) => {
  const dirs: number[][] = []
  for (let i = 0; i < 6; i++) {
    p.wait('the pistol settled', 3, () => gun(p).bloom === 0 && gun(p).kick === 0)
    p.aim(chest(p))
    fire(p, 'light', 1)
    dirs.push([...gun(p).fired.at(-1).dir])
  }
  return dirs
}

test('held up to the sights the pistol groups tighter than from the hip', async () => {
  const p = await play('gunfighter', 'arena')
  const hip = spread(group(p))
  p.press('guard', 1)
  p.wait('the pistol at the sights', 3, () => gun(p).sighted === 1)
  expect(gun(p).carry).toBe(C.gun.carries.aim)
  const sighted = spread(group(p))
  expect(sighted).toBeLessThan(hip)
})

test('the reload key fills the pistol, and the trigger on an empty pistol reloads it and fires nothing', async () => {
  const p = await play('gunfighter', 'arena')
  fire(p, 'light', 1)
  p.press('press', 'reload')
  expect(gun(p).act).toBe(true)
  p.wait('reloaded', 6, () => !gun(p).act)
  expect(left(p)).toBe(full)
  while (left(p) > 0) fire(p, 'light', 1)
  const shots = gun(p).shots
  idle(p)
  p.press('press', 'light')
  expect(gun(p).act).toBe(true)
  p.wait('reloaded from empty', 8, () => !gun(p).act)
  expect(gun(p).shots).toBe(shots)
  // an empty pistol has no round in the chamber to keep: the magazine's rounds are all it holds
  expect(left(p)).toBe(feed.size)
})

test('no round leaves the pistol in a roll, which pays nothing for the key, or in a reload', async () => {
  const p = await play('gunfighter', 'arena')
  p.send('stick', 0, -1)
  p.pass(0.3)
  p.press('press', 'use')
  p.wait('rolling', 2, () => p.me().data.motion === 'gunroll')
  const mana = p.val(p.me(), 'mana')
  p.press('press', 'special')
  p.pass(0.2)
  expect(p.me().data.motion).toBe('gunroll')
  expect(left(p)).toBe(full)
  expect(p.val(p.me(), 'mana')).toBe(mana)
  p.wait('the roll over', 5, () => p.me().data.motion !== 'gunroll')
  p.send('stick', 0, 0)
  expect(left(p)).toBe(full)
  p.wait('the heavy round the roll held back', 3, () => left(p) === full - 1)
  const shots = gun(p).shots
  p.press('press', 'reload')
  p.press('press', 'light')
  p.pass(0.3)
  expect(gun(p).act).toBe(true)
  expect(gun(p).shots).toBe(shots)
})
