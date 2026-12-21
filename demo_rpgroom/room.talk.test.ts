// Talk, played: what the old woman says changes with what has happened (`assets/room/talk.json`).
import { expect, test } from 'vitest'
import { play } from './room.play.ts'
import talk from './assets/room/talk.json' with { type: 'json' }

const lines = (rule: string) => talk.rules.find(r => r.name === rule)!.say

test('the old woman greets a stranger, answers what is picked, and greets them otherwise once they have heard', async () => {
  const p = await play('fighter')
  const hello = p.talk('old_woman')
  expect(lines('oldWomanHello')).toContain(hello.line)
  const told = p.talk('old_woman', 'graves')
  expect(lines('oldWomanGraves')).toContain(told.line)
  p.bye()
  expect(p.me().data.talking).toBeNull()
  expect(lines('oldWomanHelloHeard')).toContain(p.talk('old_woman').line)
})

test('hurt, she sees to the player before anything else', async () => {
  const p = await play('wizard')
  const low = 4
  p.go('to the dead', p.living('zombie')[0], 1)
  p.wait('hurt', 60, () => p.val(p.me(), 'health') < low)
  const was = p.val(p.me(), 'health')
  if (p.me().data.dead) throw new Error('bitten to death before she could be asked')
  const said = p.talk('old_woman')
  expect(lines('oldWomanHelloHurt')).toContain(said.line)
  expect(p.val(p.me(), 'health')).toBeGreaterThan(was)
})

test('nobody in reach, the talk key starts nothing', async () => {
  const p = await play('fighter')
  p.press('talk')
  p.pass(0.5)
  expect(p.me().data.talking).toBeNull()
})
