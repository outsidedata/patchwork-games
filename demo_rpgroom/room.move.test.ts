// The body's moving in the room, played (`assets/xbot.motion3d.json`): what its feet do when the stick turns it round.
import { expect, test } from 'vitest'
import { play } from './room.play.ts'

test('a fighter with the sword put away who stands and then runs straight back turns and runs', async () => {
  const p = await play('fighter')
  p.pass(1)
  p.press('press', 'draw')
  p.wait('the sword put away', 6, () => p.me().data.upperActivity === null)
  const from = [...p.me().data.pos]
  p.send('fast', 1)
  p.send('stick', 0, 1)
  p.pass(2)
  expect(p.me().data.motion).toBe('run')
  expect(p.gap(from)).toBeGreaterThan(2)
})
