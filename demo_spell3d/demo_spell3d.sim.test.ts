// demo_spell3d played in node: two seats on the rules, then one seat on its own page, as index.html opens it, where an error
// in any look or plugin fails it with its file and line.
import { expect, test } from 'vitest'
import { boot, type Arg, type Row, type Scene } from '#engine/engine.ts'
import { accept, connection, link, load, manager, view, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { possessed } from '#addons/player/player.addon.ts'
import { sim } from './demo_spell3d.sim.ts'
import file from './demo_spell3d.scene.json' with { type: 'json' }
import { spells } from './assets/spells.json' with { type: 'json' }

const DT = file.prefabs.engine.dt
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}

async function room() {
  const truth = boot(file as Scene, sim)
  const main = (await load(truth, import.meta.url)).get('main')!
  const all = (kind: string) => main.rows.filter((r: Row) => r.kind === kind)
  // A seat and what it presses.
  const join = () => {
    const heard: Down[] = []
    const seat = connection(manager(truth), d => heard.push(d))
    let seq = 0
    const me = () => all('player').find((r: Row) => r.id === possessed(heard.at(-1)!.packet.rows)!.id)!
    const press = (action: string, ...args: Arg[]) => {
      const last = heard.at(-1)!
      seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id: me().id, action, args } })
    }
    return { me, press }
  }
  const steps = (seconds: number) => { for (let i = 0; i < Math.round(seconds / DT); i++) truth.step(DT) }
  const taken = () => all('post').map((r: Row) => r.data.taken)
  return { all, join, steps, taken }
}
type Seat = { me(): Row; press(action: string, ...args: Arg[]): void }

// The seat's look turned until the middle of its screen is on a point.
function look(seat: Seat, at: number[], steps: (s: number) => void) {
  for (let i = 0; i < 6; i++) {
    const { pos, lift, look: { yaw, pitch, dist, side } } = seat.me().data
    const eye = [pos[0] - Math.cos(yaw) * side - Math.sin(yaw) * Math.cos(pitch) * dist, pos[1] + lift + Math.sin(pitch) * dist, pos[2] + Math.sin(yaw) * side - Math.cos(yaw) * Math.cos(pitch) * dist]
    const to = at.map((v, k) => v - eye[k])
    seat.press('look', Math.atan2(to[0], to[2]) - yaw, -Math.atan2(to[1], Math.hypot(to[0], to[2])) - pitch)
    steps(DT)
  }
}

test('two seats cast in one step: each bolt hits the post it is aimed at once, with its spell\'s damage', async () => {
  const { all, join, steps, taken } = await room()
  const one = join(), two = join()
  steps(1.5)
  const posts = all('post')
  for (const [seat, i] of [[one, 3], [two, 4]] as const) look(seat, [posts[i].data.pos[0], 1.2, posts[i].data.pos[2]], steps)
  one.press('cast', 'arcaneBolt'); two.press('cast', 'firebolt'); steps(4)
  expect(taken()).toEqual([0, 0, 0, spells.arcaneBolt.damage, spells.firebolt.damage])
  expect(posts.map(p => p.data.hits)).toEqual([0, 0, 0, 1, 1])
})

test('the ring hits every post in its reach and no other; the ward is the caster\'s own', async () => {
  const { all, join, steps, taken } = await room()
  const one = join(), two = join()
  steps(1.5)
  one.press('stick', 1, 0); steps(0.7); one.press('stick', 0, 0); steps(1)
  const reached = all('post').map(p => Math.hypot(p.data.pos[0] - one.me().data.pos[0], p.data.pos[2] - one.me().data.pos[2]) <= spells.frostRing.ring.radius)
  expect(reached.filter(Boolean).length).toBeGreaterThan(1)
  one.press('cast', 'frostRing'); steps(3)
  expect(taken()).toEqual(reached.map(r => (r ? spells.frostRing.damage : 0)))
  one.press('cast', 'ward'); steps(4)
  expect([one.me(), two.me()].map(r => r.data.worn.map((o: { spell: string }) => o.spell))).toEqual([['ward'], []])
})

test('protect goes to the buddy looked at, stays on them as they walk, and comes off', async () => {
  const { all, join, steps } = await room()
  const one = join()
  steps(1.5)
  const [buddy] = all('buddy'), on = () => buddy.data.worn.map((o: { spell: string }) => o.spell)
  one.press('cast', 'protect'); steps(1.6)
  look(one, [buddy.data.pos[0], 1.2, buddy.data.pos[2]], steps)
  steps(0.2)
  expect(on()).toEqual([])
  steps(0.6)
  expect(on()).toEqual(['protect'])
  expect(one.me().data.worn).toEqual([])
  const was = [...buddy.data.pos]
  steps(3)
  expect(Math.hypot(buddy.data.pos[0] - was[0], buddy.data.pos[2] - was[2])).toBeGreaterThan(1)
  expect(on()).toEqual(['protect'])
  steps(6)
  expect(on()).toEqual([])
})

test('a roll drops the spell: nothing goes off; bolts pressed one after another chain', async () => {
  const { all, join, steps, taken } = await room()
  const { me, press } = join()
  steps(1.5)
  press('cast', 'frostRing'); steps(0.95)
  expect(me().data.spell.name).toBe('frostRing')
  press('roll'); steps(0.3)
  expect(me().data).toMatchObject({ motion: 'backstep', spell: { name: null, gone: 0 } })
  steps(2)
  expect(taken()).toEqual([0, 0, 0, 0, 0])
  const clips = new Set<string>()
  for (let i = 0; i < 30; i++) { press('cast', 'arcaneBolt'); steps(0.1); clips.add(me().data.clip) }
  expect([...clips]).toEqual(expect.arrayContaining(['mgbolt1', 'mgbolt2', 'mgbolt3']))
  expect(me().data.spell.gone).toBeGreaterThan(2)
  expect(all('volley3d')[0].data.next).toBe(me().data.spell.gone + 1)
})

test('the page draws each spell: cast in the hand, the ring going off, and a bolt landing', async () => {
  const truth = boot(file as Scene, sim)
  const main = (await load(truth, import.meta.url)).get('main')!
  const page = view(link(loopback(accept(manager(truth)))), file as Scene, import.meta.url, () => {})
  const thrown: { name: string; at: number[] }[] = []
  const run = async (seconds: number) => {
    for (let i = 0; i < Math.round(seconds / DT); i++) { page.input(); truth.step(DT); await page.frame() }
  }
  await run(1.5)
  const { player, motion3d, particle3d } = page.client!.plugins
  const me = main.rows.find((r: Row) => r.kind === 'player')!
  // the body and the effects are read off the page's own clock, so they are waited for
  for (let i = 0; i < 300 && !(motion3d.model(me.id) && particle3d.ready()); i++) { await new Promise(r => setTimeout(r, 10)); await run(DT) }
  const emit = particle3d.emit
  particle3d.emit = (name: string, at: number[], more: object) => { thrown.push({ name, at: [...at] }); return emit(name, at, more) }
  player.cast('arcaneBolt'); await run(3)
  player.cast('frostRing'); await run(3)
  player.cast('ward'); await run(3)
  const named = (n: string) => thrown.filter(t => t.name === n)
  for (const [n, many] of [['arcane_motes', 2], ['arcane_core', 1], ['arcane_burst', 1], ['arcane_impact', 1], ['frost_mist', 1], ['frost_motes', 2], ['frost_core', 1], ['frost_burst', 1], ['frost_ring', 1], ['ward_motes', 2], ['ward_core', 1], ['ward_burst', 1], ['ward_up', 1], ['ward', 1]] as const) expect([n, named(n).length]).toEqual([n, many])
  expect(named('arcane_core')[0].at[1]).toBeGreaterThan(0.6)
  page.close()
})
