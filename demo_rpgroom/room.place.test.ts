// The place, played (`assets/room/place.json`): who stands in it, who comes back, who doesn't, and who waits to be woken.
import { expect, test } from 'vitest'
import { play } from './room.play.ts'
import place from './assets/room/place.json' with { type: 'json' }
import crowd from './assets/room/landmarks.json' with { type: 'json' }

const zone = place.zones[0]
const landmark = (at: string) => (crowd.landmarks as Record<string, { at: number[] }>)[at.replace('.', '/')].at

test('everyone the place names without a condition unmet stands where it says, and the king is not there yet', async () => {
  const p = await play('fighter')
  for (const who of place.placements.filter(x => x.kind !== 'barrow_king')) {
    const [x, , z] = landmark(who.at)
    expect(p.all(who.kind).some(r => Math.hypot(r.data.pos[0] - x, r.data.pos[2] - z) < 0.5), who.at).toBe(true)
  }
  expect(p.all('barrow_king')).toHaveLength(0)
})

test('walking into the barrow wakes the king, and he stands on his mark', async () => {
  const p = await play('fighter')
  p.go('to the barrow', landmark(zone.at), zone.radius - 0.5)
  p.step()
  expect(p.fact('world.barrow.woken')).toBe(1)
  p.wait('the king', 1, () => p.all('barrow_king').length === 1)
})

test('one put down comes back after its time, and none do once the graves are cleared', async () => {
  const p = await play('fighter')
  const back = place.placements.find(x => x.kind === 'zombie')!.respawn!
  const before = p.all('zombie').map(r => r.id)
  p.fight('one put down', () => p.living('zombie')[0], () => p.all('zombie').some(r => r.data.dead))
  p.fight('a new one', () => p.living('zombie')[0], () => p.all('zombie').some(r => !before.includes(r.id)), back + 40)
  p.talk('old_woman', 'graves', 'takeGraves')
  p.bye()
  p.fight('the dead put down', () => p.living('zombie')[0], () => p.fact('quest.graves') === 1)
  p.talk('old_woman', 'handGraves')
  p.bye()
  const now = p.all('zombie').map(r => r.id)
  p.pass(back + 35)
  expect(p.all('zombie').every(r => now.includes(r.id))).toBe(true)
})
