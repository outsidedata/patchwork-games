// The archer, played in the arena (`arena.scene.json`): their bow (`assets/arena/archery.json`), the abilities it delivers
// (`assets/arena/gas3d.json`, a `bow` delivery) and the class (`assets/arena/classes.json`).
import { expect, test } from 'vitest'
import { play, type Play } from './room.play.ts'
import gas from './assets/arena/gas3d.json' with { type: 'json' }
import classes from './assets/arena/classes.json' with { type: 'json' }

const A = gas.abilities, E = gas.effects
const arrows = (p: Play) => p.room.rows.find(r => r.kind === 'volley3d')!.data.next as number
const ready = (p: Play) => p.wait('the bow in hand', 5, () => p.me().data.bow.state === 'ready')

// The practice zombie put `far` metres off the way the archer looks, on the line their screen's middle covers.
function set(p: Play, far: number) {
  const z = p.room.rows.find(r => r.kind === 'dummy')!, d = p.me().data
  const { yaw, side } = d.look, s = Math.sin(yaw), c = Math.cos(yaw)
  z.data.pos = [d.pos[0] - c * side + s * far, d.pos[1], d.pos[2] + s * side + c * far]
  return z
}

test('picked, the archer takes the bow out, and no other class has one', async () => {
  const p = await play('archer', 'arena')
  ready(p)
  expect(p.me().data).toMatchObject({ class: 'archer', as: classes.classes.archer.bow.as, bow: { name: 'compound', shots: 0 } })
  expect((await play('fighter', 'arena')).me().data.bow).toBeUndefined()
})

test('one press is one arrow, and who it meets takes the ability\'s effects once', async () => {
  for (const [name, key] of [['arrow', 'light'], ['fullDraw', 'heavy'], ['broadhead', 'special']] as const) {
    const p = await play('archer', 'arena')
    ready(p)
    const z = set(p, 8), was = p.val(z, 'health'), mana = p.val(p.me(), 'mana'), n = arrows(p)
    p.send('press', key)
    // It walks back to its own spot, so it is put there every step until the arrow is in it.
    p.wait(`the ${name} leaves`, 6, () => { set(p, 8); return arrows(p) > n })
    const cost = (A[name] as { cost?: { mana: number } }).cost?.mana ?? 0
    expect(mana - p.val(p.me(), 'mana')).toBeCloseTo(cost, 0)
    p.wait(`the ${name} lands`, 3, () => { set(p, 8); return p.val(z, 'health') < was })
    p.pass(2)
    expect(was - p.val(z, 'health')).toBe(-E[name].modifiers[0].add + p.val(p.me(), 'power'))
    expect([arrows(p), p.me().data.firing]).toEqual([n + 1, null])
  }
})

test('a full draw is held longer than an arrow, and has to cool', async () => {
  const p = await play('archer', 'arena')
  ready(p)
  const shoot = (key: string) => {
    const n = arrows(p)
    let steps = 0
    p.send('press', key)
    p.wait('it leaves', 6, () => { steps++; return arrows(p) > n })
    ready(p)
    return steps / 60
  }
  const quick = shoot('light'), full = shoot('heavy')
  expect(full - quick).toBeGreaterThan(A.fullDraw.delivery.bow.draw * 0.9)
  const n = arrows(p)
  p.send('press', 'heavy'); p.pass(1.5)
  expect(arrows(p)).toBe(n)
})

test('a roll lets the bow down: no arrow leaves and nothing is paid', async () => {
  const p = await play('archer', 'arena')
  ready(p)
  const mana = p.val(p.me(), 'mana'), n = arrows(p)
  p.send('press', 'special')
  p.wait('it draws', 3, () => p.me().data.bow.state === 'draw')
  p.pass(0.3)
  p.send('press', 'use')
  p.wait('it dodges', 2, () => p.me().data.motion === 'bowmdodge')
  p.pass(3)
  expect([arrows(p), p.val(p.me(), 'mana'), p.me().data.firing]).toEqual([n, mana, null])
  expect(p.tagged(p.me(), 'cooldown.broadhead')).toBe(false)
  expect(p.me().data.bow.state).toBe('ready')
})

test('the archer walks every way with the bow, is hit, dies and gets up with it', async () => {
  const p = await play('archer', 'arena')
  ready(p)
  const clips: string[] = []
  for (const [x, y] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) { p.send('stick', x, y); p.pass(1); clips.push(p.me().data.clip) }
  expect(clips).toEqual(['bwwalk', 'bwwalkleft', 'bwwalkright', 'bwwalkback'])
  p.send('stick', 0, 0); p.pass(1)
  p.me().data.gas.base.health = 0; p.pass(1)
  expect(p.me().data).toMatchObject({ dead: true, motion: 'bowmdeath' })
  p.pass(4); p.send('release')
  p.wait('up again', 8, () => p.me().data.bow.state === 'ready' && p.me().data.motion === 'bowmstand')
})
