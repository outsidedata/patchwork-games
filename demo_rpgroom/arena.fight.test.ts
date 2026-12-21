// The brawler's fight in the arena, played (`arena.scene.json`, `assets/arena/gas3d.json`): punches, kicks, and what they
// do to the one they touch. Health is the ability's to take (gas3d's file), the shove, the freeze and the fall
// fight3d's (`world.fight3d`).
import { expect, test } from 'vitest'
import type { Row } from '#engine/engine.ts'
import { play, type Play } from './room.play.ts'
import gas from './assets/arena/gas3d.json' with { type: 'json' }
import defs from './assets/arena/defs.json' with { type: 'json' }
import scene from './arena.scene.json' with { type: 'json' }

const A = gas.abilities, F = scene.world.fight3d.kinds
const near = 1.2 // metres: an arm's length and a little
type Clips = Record<string, string[]>

// What a clip of an ability takes, the brawler's power in it.
const takes = (p: Play, ability: 'fists' | 'kicks' | 'mmaKick', clip: string) => {
  const [m] = (gas.effects as any)[(A[ability].delivery.touch as Clips)[clip][0]].modifiers
  return -m.add - m.plus.times * p.val(p.me(), 'power')
}
// Every fall of a row's health over some seconds, each with the clip the brawler was playing.
const watch = (p: Play, row: Row, seconds: number, each: () => void = () => {}) => {
  const hits: { clip: string; took: number }[] = []
  let was = p.val(row, 'health')
  for (let i = 0; i < seconds * 60; i++) {
    each()
    p.step()
    const now = p.val(row, 'health')
    if (now < was) hits.push({ clip: p.me().data.clip, took: was - now })
    was = now
  }
  return hits
}

test('light three times is a jab, a cross and a hook, and each takes what its ability says, once', async () => {
  const p = await play('brawler', 'arena')
  const z = p.one('dummy')
  p.walk('to the practice zombie', z, near)
  let pressed = 0
  const hits = watch(p, z, 5, () => {
    if (pressed < 3 && p.me().data.waiting === null) { p.send('press', 'light'); pressed++ }
  })
  expect(hits).toEqual(['uajab', 'uacross', 'uahook'].map(clip => ({ clip, took: takes(p, 'fists', clip) })))
})

test('a punch that touches nobody takes nothing and moves nobody', async () => {
  const p = await play('brawler', 'arena')
  const z = p.one('dummy')
  p.walk('short of the practice zombie', z, defs.player.target.lock + 1)
  const at = [...z.data.pos]
  p.send('press', 'light')
  p.wait('the jab thrown', 3, () => p.me().data.clip === 'uajab')
  expect(watch(p, z, 2)).toEqual([])
  expect(z.data.hits).toBe(0)
  expect(z.data.pos).toEqual(at)
})

test('a punch that lands freezes them both, and shoves, bloodies and bends the one struck', async () => {
  const p = await play('brawler', 'arena')
  const z = p.one('dummy')
  p.walk('to the practice zombie', z, near)
  const at = [...z.data.pos], from = [...p.me().data.pos]
  p.send('press', 'light')
  p.wait('it landed', 3, () => z.data.hits === 1)
  expect(p.me().data.stop).toBeCloseTo(F.player.strikes.uajab.stop, 5)
  expect(z.data.stop).toBeGreaterThan(0)
  expect(Object.keys(z.data.jolt).length).toBeGreaterThan(0)
  expect(JSON.stringify(p.one('particle3d').data.live)).toContain(`"${F.dummy.blood}"`)
  const mine = p.me().data.clipT, its = z.data.clipT
  p.step()
  expect(p.me().data.clipT - mine).toBeLessThan(1 / 120)
  expect(z.data.clipT - its).toBeLessThan(1 / 120)
  p.pass(1)
  const far = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[2] - b[2])
  expect(far(z.data.pos, from)).toBeGreaterThan(far(at, from))
  p.wait('it stands straight again', 5, () => Object.keys(z.data.jolt).length === 0)
})

test('thrown at one to the side and out of reach, a punch turns and slides onto it', async () => {
  const p = await play('brawler', 'arena')
  const z = p.one('dummy')
  p.walk('to the practice zombie', z, 1.9)
  const gap = p.gap(z.data.pos)
  // How far off the way to it the brawler faces, radians.
  const off = () => {
    const { pos, yaw } = p.me().data
    const a = Math.atan2(z.data.pos[0] - pos[0], z.data.pos[2] - pos[2]) - yaw
    return Math.abs(Math.atan2(Math.sin(a), Math.cos(a)))
  }
  // Turned aside by a tap of the stick across the way to it.
  p.send('stick', 1, 0)
  p.wait('turned aside', 2, () => off() > 0.6)
  p.send('stick', 0, 0)
  const before = off(), was = [...p.me().data.pos]
  p.send('press', 'light')
  p.wait('the jab thrown', 3, () => p.me().data.clip === 'uajab')
  p.pass(0.3)
  expect(gap).toBeGreaterThan(near)
  expect(off()).toBeLessThan(before / 2)
  expect(p.gap(was)).toBeGreaterThan(0.1)
})

test('a roundhouse throws an enemy down; it lies, does nothing till it is up, and comes back for more', async () => {
  const p = await play('brawler', 'arena')
  p.go('to the dead', p.living('zombie')[0], 9)
  const z = p.living('zombie').sort((a, b) => p.gap(a.data.pos) - p.gap(b.data.pos))[0]
  p.wait('it comes', 15, () => p.gap(z.data.pos) < 1.6)
  p.face(z.data.pos)
  p.send('press', 'heavy')
  p.wait('it is down', 3, () => z.data.down > 0)
  expect(p.me().data.clip).toBe('uakick')
  expect(p.val(z, 'health')).toBe(defs.zombie.attributes.health - takes(p, 'kicks', 'uakick'))
  p.pass(1)
  const lying = [...z.data.pos]
  let i = 0
  p.wait('it is up', 10, () => {
    i++
    expect(z.data.casting).toBe(null)
    expect(z.data.doing).toBe(defs.zombie.floored)
    return z.data.fell === ''
  })
  expect(i).toBeGreaterThan(60)
  expect(z.data.pos[0]).toBeCloseTo(lying[0], 0)
  p.wait('it hunts again', 5, () => z.data.doing === 'hunt')
  p.wait('it bites again', 15, () => z.data.casting !== null)
})

test('heavy after a light is the uppercut, and heavy again the hurricane kick', async () => {
  const p = await play('brawler', 'arena')
  const z = p.one('dummy')
  p.walk('to the practice zombie', z, near)
  p.send('press', 'light')
  p.wait('the jab landed', 3, () => z.data.hits === 1)
  p.send('press', 'heavy')
  p.wait('the uppercut', 3, () => p.me().data.clip === 'uauppercut')
  p.send('press', 'heavy')
  p.wait('the hurricane kick', 3, () => p.me().data.clip === 'uahurricane')
})

test('special is the MMA kick standing and the flying kick moving, and both land', async () => {
  for (const [moving, clip] of [[false, 'uammakick'], [true, 'uaflykick']] as const) {
    const p = await play('brawler', 'arena')
    const z = p.one('dummy')
    if (!moving) p.walk('to the practice zombie', z, near)
    else {
      p.send('stick', 0, -1)
      p.wait('within a leap of it', 20, () => { p.face(z.data.pos); return p.gap(z.data.pos) < 2 })
    }
    p.send('press', 'special')
    const hits = watch(p, z, 3)
    expect(hits).toEqual([{ clip, took: takes(p, 'mmaKick', clip) }])
  }
})

test('one kick through two of them strikes each once', async () => {
  const p = await play('brawler', 'arena')
  p.go('to the dead', p.living('zombie')[0], 9)
  const [a, b] = p.living('zombie').sort((x, y) => p.gap(x.data.pos) - p.gap(y.data.pos))
  let both = false
  for (let tries = 0; tries < 6 && !both && a.data.dead === false && b.data.dead === false; tries++) {
    p.wait('two of them close', 20, () => { p.face(a.data.pos); return [a, b].every(z => p.gap(z.data.pos) < 1.3 && z.data.fell === '') })
    const was = [a, b].map(z => z.data.hits)
    p.send('press', 'heavy')
    // A bite may stop the kick before it lands; it is thrown again.
    p.pass(2)
    const now = [a, b].map((z, i) => z.data.hits - was[i])
    expect(Math.max(...now)).toBeLessThanOrEqual(1)
    both = now.every(n => n === 1)
  }
  expect(both).toBe(true)
})

test('the blow that kills it kills it once: it stays down, and gives its loot and its kill', async () => {
  const p = await play('brawler', 'arena')
  const bones = p.count('boneShard')
  p.go('to the dead', p.living('zombie')[0], 9)
  const z = p.living('zombie').sort((a, b) => p.gap(a.data.pos) - p.gap(b.data.pos))[0]
  p.wait('it comes', 15, () => p.gap(z.data.pos) < 1.6)
  p.fight('it is killed', () => z, () => z.data.dead)
  expect(p.fact('killed.zombie')).toBe(1)
  const got = p.count('boneShard')
  expect(got).toBeGreaterThan(bones)
  const hits = z.data.hits
  const clips = new Set<string>()
  for (let i = 0; i < 6 * 60; i++) {
    p.step()
    if (p.room.rows.includes(z)) clips.add(z.data.clip)
  }
  expect(clips.has('upfromback') || clips.has('upfromfront')).toBe(false)
  expect(z.data.dead).toBe(true)
  expect(z.data.hits).toBe(hits)
  expect(p.count('boneShard')).toBeGreaterThanOrEqual(got)
})

test('killed by a kick that throws it, it stays lying as it fell', async () => {
  const p = await play('brawler', 'arena')
  const z = p.one('dummy')
  p.walk('to the practice zombie', z, near)
  const last: string[] = []
  p.fight('all but dead', () => (z.data.fell === '' ? z : undefined), () => p.val(z, 'health') <= takes(p, 'kicks', 'uakick'), 120)
  p.wait('it stands at its spot', 20, () => z.data.fell === '' && z.data.doing === 'idle' && z.data.since > defs.dummy.post.after)
  p.walk('to it again', z, near)
  p.send('press', 'heavy')
  p.wait('dead', 5, () => z.data.dead)
  for (let i = 0; i < 3 * 60 && p.room.rows.includes(z); i++) { p.step(); if (last.at(-1) !== z.data.clip) last.push(z.data.clip) }
  expect(last).toHaveLength(1)
  expect(last[0]).toMatch(/^down/)
})

test('the practice zombie, knocked away, gets up and walks back to its spot', async () => {
  const p = await play('brawler', 'arena')
  const z = p.one('dummy')
  const spot = [...z.data.pos]
  const off = () => Math.hypot(z.data.pos[0] - spot[0], z.data.pos[2] - spot[2])
  p.walk('to the practice zombie', z, near)
  p.send('press', 'heavy')
  p.wait('it is down', 3, () => z.data.down > 0)
  p.wait('it is up', 10, () => z.data.fell === '')
  expect(off()).toBeGreaterThan(defs.dummy.post.within)
  p.wait('it is back', 15, () => off() <= defs.dummy.post.within)
})

test('the Barrow King takes a flying kick on the ground, gets up and goes on with his fight', async () => {
  const p = await play('brawler', 'arena')
  p.go('toward the barrow', [0, 0, -33], 1)
  p.wait('he wakes', 3, () => p.one('barrow_king') !== undefined)
  const k = p.one('barrow_king')
  p.wait('he comes', 20, () => p.gap(k.data.pos) < 5)
  p.send('stick', 0, -1)
  p.wait('within a leap of him', 10, () => { p.face(k.data.pos); return p.gap(k.data.pos) < 2.6 })
  p.send('press', 'special')
  p.wait('he is down', 3, () => k.data.down > 0)
  p.send('stick', 0, 0)
  expect(k.data.script.fighting).toBe(true)
  const phase = k.data.script.phase
  p.wait('he is up', 10, () => {
    expect(k.data.casting).toBe(null)
    expect(k.data.script.fighting).toBe(true)
    return k.data.fell === ''
  })
  expect(k.data.script.phase).toBe(phase)
  p.wait('he strikes again', 20, () => k.data.casting !== null)
})
