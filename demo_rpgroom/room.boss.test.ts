// The Barrow King, played (`assets/room/smartai.json`): woken by walking in, his phases, lines, servants, blows and death.
import { expect, test } from 'vitest'
import { blowAt } from '#plugins/rpg3d/rpg3d.gas3d.ts'
import { play, type Play } from './room.play.ts'
import room from './room.scene.json' with { type: 'json' }
import rig from './assets/zombie.rig.json' with { type: 'json' }
import place from './assets/room/place.json' with { type: 'json' }
import crowd from './assets/room/landmarks.json' with { type: 'json' }
import smart from './assets/room/smartai.json' with { type: 'json' }
import gas from './assets/room/gas3d.json' with { type: 'json' }
import defs from './assets/room/defs.json' with { type: 'json' }

const rows = smart.scripts.barrowKing as any[]
const barrow = crowd.landmarks['room/barrow_king'].at
const half = rows.find(r => r.event.healthPct).event.healthPct.max
const lines = rows.filter(r => r.action.talk).map(r => r.action.talk.line as string)
const servants = rows.find(r => r.action.summon).action.summon.count
const casts = [...new Set(rows.filter(r => r.action.cast).map(r => r.action.cast.ability as 'cleave' | 'slam'))]
const reach = Math.max(gas.abilities.kingBite.delivery.reach, ...casts.map(c => gas.abilities[c].delivery.reach))

const king = (p: Play) => p.one('barrow_king')
const wake = (p: Play) => {
  p.go('into the barrow', barrow, place.zones[0].radius - 1)
  p.wait('the king fighting', 10, () => king(p)?.data.script.fighting)
}
const pct = (p: Play) => (p.val(king(p), 'health') / p.val(king(p), 'maxHealth')) * 100
const hurt = (p: Play) => p.fight('the king hurt past half', () => king(p), () => pct(p) <= half, 90)

// First in the file: a rig is loaded once for every test here, and a zombie has to be the first to bite with it.
test('his bite lands when his own swing says, though a zombie bit first', async () => {
  const p = await play('fighter')
  const was = p.val(p.me(), 'health')
  p.go('to the dead', p.living('zombie')[0], 1)
  p.wait('bitten', 20, () => p.val(p.me(), 'health') < was)
  wake(p)
  // A copy of the rig, measured for him alone.
  const lands = blowAt(structuredClone(rig) as any, room.world.anim.kinds.barrow_king.model, gas.abilities.kingBite.clip)
  let at = 0
  p.wait('his bite', 20, () => {
    const biting = king(p).data.casting === 'kingBite'
    p.step()
    if (biting && king(p).data.casting === null && king(p).data.state === 'act') at = king(p).data.clipT
    return at > 0
  })
  expect(at).toBeGreaterThanOrEqual(lands)
  expect(at).toBeLessThan(lands + 0.05)
})

test('woken he speaks and fights; at half he calls his servants; dead he says so and leaves his blade', async () => {
  const p = await play('fighter')
  wake(p)
  expect(king(p).data.script.phase).toBe(1)
  expect(king(p).data.said.line).toBe(lines[0])
  const had = p.all('zombie').length
  hurt(p)
  p.step()
  expect(king(p).data.script.phase).toBe(2)
  expect(king(p).data.said.line).toBe(lines[1])
  expect(p.all('zombie').length).toBe(had + servants)
  p.fight('the king killed', () => king(p), () => king(p).data.dead, 90)
  p.step()
  expect(king(p).data.said.line).toBe(lines[2])
  expect(p.fact('world.barrow.woken')).toBe(2)
  expect(p.count('barrowBlade')).toBe(1)
})

test('he uses every blow his script gives him', async () => {
  const p = await play('fighter')
  wake(p)
  const seen = new Set<string>()
  const look = () => { for (const c of casts) if (p.tagged(king(p), `cooldown.${c}`)) seen.add(c) }
  p.fight('the king hurt past half', () => king(p), () => (look(), pct(p) <= half), 90)
  p.send('guard', 1)
  p.wait('every blow used', 40, () => (look(), casts.every(c => seen.has(c))))
})

test('left at half health and come back to, he still has his second phase', async () => {
  const p = await play('fighter')
  wake(p)
  hurt(p)
  // far enough that he cannot keep up: past his hunt's range
  const range = defs.barrow_king.behaviors.hunt.range
  for (let z = barrow[2]; p.gap(king(p).data.pos) <= range && z < range * 4; z += range) p.go('away from him', [-15, 0, z + range], 2)
  p.wait('the fight over', 40, () => !king(p).data.script.fighting)
  p.go('back to him', king(p), 4)
  p.wait('the king fighting', 10, () => king(p).data.script.fighting)
  p.fight('his second phase', () => king(p), () => king(p).data.script.phase === 2 || king(p).data.dead, 90)
  expect(king(p).data.script.phase).toBe(2)
})

test('kept well out of his reach, none of his blows land', async () => {
  const p = await play('fighter')
  wake(p)
  const was = p.val(p.me(), 'health')
  p.send('fast', 1)
  for (let i = 0; i < 15 * 60 && king(p).data.script.fighting; i++) {
    const [x, , z] = king(p).data.pos, [mx, , mz] = p.me().data.pos
    // round him, away when he is near
    if (i % 6 === 0) {
      const far = p.gap([x, 0, z]), a = Math.atan2(mx - x, mz - z) + (far < reach * 2 ? 0 : 1.6)
      p.face([mx + Math.sin(a) * 5, 0, mz + Math.cos(a) * 5])
      p.send('stick', 0, -1)
    }
    p.step()
    const gap = p.gap(king(p).data.pos)
    if (p.val(p.me(), 'health') < was) throw new Error(`hit from ${gap.toFixed(1)} m away; the furthest any of his blows reaches is ${reach} m`)
  }
})
