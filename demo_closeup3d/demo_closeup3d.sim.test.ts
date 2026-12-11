// demo_closeup3d: the manager booted as its page boots it and the tavern loaded, a seat in it. The seat walks up to the
// barmaid, uses her, the camera's `t` eases in over the offer's `ease`, she stops and attends, the menu dives and
// backs out, a choice's `buy` spends the purse, and leaving eases back and lets her go back to her loiter.
import { expect, test } from 'vitest'
import { boot, type Row, type Scene } from '#engine/engine.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { connection, load, manager } from '#addons/scenemanager/scenemanager.addon.ts'
import { sim } from './demo_closeup3d.sim.ts'
import file from './demo_closeup3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

async function tavern() {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('tavern')!
  connection(manager(truth), () => {})
  truth.step(DT)
  const me = () => room.rows.find(r => r.kind === 'player')! as Row
  let seq = 0
  const act = (action: string, ...args: number[]) => {
    room.inbox(0, { seq: ++seq, n: room.n, id: me().id, action, args })
    truth.step(DT)
  }
  const steps = (s: number) => { for (let i = 0; i < Math.round(s / DT); i++) truth.step(DT) }
  return { truth, room, me, act, steps }
}

test('walk up to the barmaid, use her, dive the menu, buy an ale, back out and leave', async () => {
  const { room, me, act, steps } = await tavern()
  steps(1)
  const barmaid = room.rows.find(r => r.kind === 'person' && r.data.chains[0][0] === 'tavern_bar')!
  const offer = room.world.closeup3d.offers[0]
  // stood in front of the bar, out of reach first
  me().data.pos = [1.85, 0.02, -14]
  steps(0.2)
  expect(me().data.closeup3d.near).toBe(null)
  act('use')
  expect(me().data.closeup3d.open).toBe(null)
  me().data.pos = [barmaid.data.pos[0], barmaid.data.pos[1], barmaid.data.pos[2] + 1.4]
  steps(0.2)
  expect(me().data.closeup3d.near).toMatchObject({ offer: 0, thing: barmaid.id })

  act('use')
  const open = me().data.closeup3d.open
  expect(open).toMatchObject({ offer: 0, thing: barmaid.id, phase: 'in' })
  expect(me().data.dialogue).toEqual({ path: ['barmaid'] })
  expect(barmaid.data.doing).toBe('listen')
  expect(barmaid.data.clip).toBe('talking')
  // a choice before the camera is there does nothing
  act('choose', 0)
  expect(me().data.dialogue.path).toEqual(['barmaid'])
  // in after `ease` seconds, to the step
  const left = Math.round((1 - me().data.closeup3d.open.t) * offer.ease / DT)
  for (let i = 0; i < left - 1; i++) act('stick', 0, -1)
  expect(me().data.closeup3d.open.phase).toBe('in')
  steps(DT)
  expect(me().data.closeup3d.open).toMatchObject({ phase: 'open', t: 1 })
  // the stick held all the way in moved nothing; it is let go
  const at = [...me().data.pos]
  act('stick', 0, 0)

  act('choose', 0)
  expect(me().data.dialogue.path).toEqual(['barmaid', 'bar'])
  act('choose', 0)
  expect(me().data.purse).toEqual({ coins: 10, items: { ale: 1 } })
  expect(me().data.dialogue.path).toEqual(['barmaid', 'bar', 'served'])
  act('back')
  act('back')
  expect(me().data.dialogue.path).toEqual(['barmaid'])
  steps(3)
  expect(barmaid.data.doing).toBe('listen')
  act('back')
  expect(me().data.closeup3d.open.phase).toBe('out')
  expect(barmaid.data.doing).toBe('loiter')
  steps(offer.ease + DT)
  expect(me().data.closeup3d.open).toBe(null)
  expect(me().data.pos[0]).toBeCloseTo(at[0], 3)
  expect(me().data.pos[2]).toBeCloseTo(at[2], 3)
})

test('a seated drinker stays seated, and one nobody offers is never near', async () => {
  const { room, me, act, steps } = await tavern()
  steps(1)
  const old = room.rows.find(r => r.kind === 'person' && r.data.chains[0][0] === 'tavern_fireside_settle_a')!
  const clip = old.data.clip
  me().data.pos = [old.data.pos[0] + 1, old.data.pos[1], old.data.pos[2]]
  steps(0.2)
  expect(me().data.closeup3d.near).toMatchObject({ offer: 1, thing: old.id })
  act('use')
  expect(old.data.doing).toBe('heed')
  expect(old.data.clip).toBe(clip)
  const other = room.rows.find(r => r.kind === 'person' && r.data.chains[0][0] === 'tavern_seat_9a')!
  act('back')
  steps(2)
  me().data.pos = [other.data.pos[0] + 1, other.data.pos[1], other.data.pos[2]]
  steps(0.2)
  expect(me().data.closeup3d.near).toBe(null)
})

async function vault() {
  const truth = boot({ ...file, prefabs: { ...file.prefabs, scenemanager: { ...file.prefabs.scenemanager, entry: 'vault' } } } as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('vault')!
  connection(manager(truth), () => {})
  truth.step(DT)
  const me = () => room.rows.find(r => r.kind === 'player')! as Row
  let seq = 0
  const act = (action: string, ...args: number[]) => {
    room.inbox(0, { seq: ++seq, n: room.n, id: me().id, action, args })
    truth.step(DT)
  }
  const steps = (s: number) => { for (let i = 0; i < Math.round(s / DT); i++) truth.step(DT) }
  return { room, me, act, steps }
}

test('the vault: walk to the safe, open the close-up, a wrong code is refused, CLR and ENT, 1234 opens it', async () => {
  const { room, me, act, steps } = await vault()
  const safe = room.rows.find(r => r.kind === 'safe')!
  const offer = room.world.closeup3d.offers[0]
  steps(0.5)
  expect(me().data.closeup3d.near).toBe(null)
  // walked forward to the safe
  act('stick', 0, -1)
  for (let i = 0; i < 300 && !me().data.closeup3d.near; i++) steps(DT)
  act('stick', 0, 0)
  expect(me().data.closeup3d.near).toMatchObject({ offer: 0, thing: safe.id })

  act('use')
  expect(me().data.keypad).toEqual({ entered: '', said: null })
  steps(offer.ease + DT)
  expect(me().data.closeup3d.open.phase).toBe('open')

  // a wrong code is refused and stays refused until the next key
  for (const d of [1, 1, 1]) act('key', d)
  expect(me().data.keypad).toEqual({ entered: '111', said: null })
  act('key', 1)
  expect(me().data.keypad).toEqual({ entered: '', said: 'wrong' })
  expect(safe.data.open).toBe(false)
  act('key', 5)
  expect(me().data.keypad).toEqual({ entered: '5', said: null })

  // CLR clears; ENT on a short code refuses it, and on none does nothing
  act('clear')
  expect(me().data.keypad).toEqual({ entered: '', said: null })
  act('enter')
  expect(me().data.keypad).toEqual({ entered: '', said: null })
  for (const d of [1, 2]) act('key', d)
  act('enter')
  expect(me().data.keypad).toEqual({ entered: '', said: 'wrong' })

  for (const d of [1, 2, 3]) act('key', d)
  expect(me().data.keypad).toEqual({ entered: '123', said: null })
  act('key', 4)
  expect(safe.data.open).toBe(true)
  // an open safe takes no more keys
  act('key', 7)
  expect(me().data.keypad).toEqual({ entered: '1234', said: null })

  act('back')
  steps(offer.ease + DT)
  expect(me().data.closeup3d.open).toBe(null)
  expect(me().data.keypad).toBe(null)
})

// A stick's axes pointing at `deg` (0 up, clockwise, y down), `r` of the way out.
const stickAt = (deg: number, r = 1) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r]

test('the vault: the second safe is picked with both sticks within 5° of their marks', async () => {
  const { room, me, act, steps } = await vault()
  const safe = room.rows.find(r => r.kind === 'safe')!
  const pick = room.rows.find(r => r.kind === 'picksafe')!
  const offer = room.world.closeup3d.offers[1]
  steps(0.5)
  me().data.pos = [pick.data.pos[0], 0, pick.data.pos[2] + 1.2]
  steps(0.2)
  expect(me().data.closeup3d.near).toMatchObject({ offer: 1, thing: pick.id })

  act('use')
  const { targets } = me().data.lockpick
  expect(me().data.lockpick.sticks).toEqual([null, null])
  steps(offer.ease + DT)
  const [a, b] = targets as number[]
  // resting sticks point nowhere
  act('pick', 0.1, 0.1, 0, 0)
  expect(me().data.lockpick.sticks).toEqual([null, null])
  const hold = def(room, 'picksafe').lockpick.hold
  // one stick on its mark, the other 6° off: nothing is held
  act('pick', ...stickAt(a + 4), ...stickAt(b - 6))
  steps(hold + 0.5)
  expect(me().data.lockpick.held).toBe(0)
  expect(pick.data.open).toBe(false)
  // both within 5° for under the hold, then one off: the hold is lost and it stays shut
  act('pick', ...stickAt(a + 4), ...stickAt(b - 4.5))
  steps(hold - 0.5)
  expect(me().data.lockpick.held).toBeGreaterThan(hold - 0.6)
  expect(pick.data.open).toBe(false)
  act('pick', ...stickAt(a + 4), ...stickAt(b - 6))
  expect(me().data.lockpick.held).toBe(0)
  // both on for the whole hold: open within a step of it, and the keypad safe is still shut
  act('pick', ...stickAt(a + 4), ...stickAt(b - 4.5))
  steps(hold - 2 * DT)
  expect(pick.data.open).toBe(false)
  steps(3 * DT)
  expect(pick.data.open).toBe(true)
  expect(safe.data.open).toBe(false)

  act('back')
  steps(offer.ease + DT)
  expect(me().data.closeup3d.open).toBe(null)
  expect(me().data.lockpick).toBe(null)

  // a new use draws new marks
  act('use')
  expect(me().data.lockpick.targets).not.toEqual(targets)
})
