// The demo played on its page in node: every robot of the library drawn, going about by itself, and taking things with its hands.
import { expect, it } from 'vitest'
import { boot, type Row, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { machineOf } from '#plugins/mech3d/mech3d.sim.ts'
import { rootOf } from '#plugins/mech3d/words/reach.ts'
import { sim } from './demo_robots3d.sim.ts'
import file from './demo_robots3d.scene.json' with { type: 'json' }
import robots from './assets/robots.json' with { type: 'json' }

globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
const DT = file.prefabs.engine.dt, here = new URL('./', import.meta.url).href
type Def = { goes: string; pace: number[]; size: { high: number; wide: number; long: number }; hands: string[]; round: number }
const defs = robots as unknown as Record<string, Def>, names = Object.keys(defs)

const top = structuredClone(file) as unknown as Scene, truth = boot(top, sim), room = (await load(truth, here)).get('main')!
const page = view(link(loopback(accept(manager(truth)))), top, here, () => {})
const run = async (steps: number) => { for (let i = 0; i < steps; i++) { page.input(); truth.step(DT); await page.frame() } }
const rowOf = (kind: string): Row => room.rows.find(r => r.kind === kind)!
const plugins = (): any => page.client!.plugins
await run(1)
while (!names.every(n => plugins().mech3d?.joint(rowOf(n).id, n))) { await new Promise(r => setTimeout(r, 5)); await run(1) }
// where a point of a joint is drawn
const drawn = (row: Row, joint: string, at = [0, 0, 0]): number[] => { const o = plugins().mech3d.joint(row.id, joint); return o.localToWorld(o.position.clone().fromArray(at)).toArray() }

it('every robot that goes covers its ground, its feet standing where they are put', async () => {
  const going = names.filter(n => defs[n].goes !== 'stand'), far = new Map(going.map(n => [n, 0])), slid = new Map<string, number>(), under = new Map<string, number>()
  const walkers = names.filter(n => defs[n].goes === 'walk').map(n => {
    const machine = machineOf(plugins().wire, n)
    return { n, row: rowOf(n), legs: machine.limbs.filter(l => l.word === 'walk').map(l => [machine.body.names[l.chain.tip.joint], l.chain.tip.at] as const) }
  })
  const feet = () => walkers.map(w => w.legs.map(([joint, at]) => drawn(w.row, joint, at)))
  // the seat's own robot stands still: let it have one that always does
  plugins().player.choose('gun_turret')
  await run(120)
  let was = feet(), at = new Map(going.map(n => [n, [...rowOf(n).data.pos]]))
  for (let i = 0; i < 240; i++) {
    await run(1)
    const now = feet()
    walkers.forEach(({ n }, w) => {
      // the foot that moved least this step stands; how far it slid, a share of how far the robot went
      const least = Math.min(...now[w].map((f, j) => Math.hypot(f[0] - was[w][j][0], f[2] - was[w][j][2])))
      if (now[w].length > 1) slid.set(n, (slid.get(n) ?? 0) + least)
      under.set(n, Math.min(under.get(n) ?? 0, ...now[w].map(f => f[1])))
    })
    was = now
    for (const n of going) { const p = rowOf(n).data.pos, q = at.get(n)!; far.set(n, far.get(n)! + Math.hypot(p[0] - q[0], p[2] - q[2])); at.set(n, [...p]) }
  }
  const bad: string[] = []
  for (const n of going) if (far.get(n)! < defs[n].pace[0] * 240 * DT * 0.7) bad.push(`${n} went ${far.get(n)!.toFixed(2)} m`)
  for (const [n, d] of slid) if (d > 0.12 * far.get(n)!) bad.push(`${n}'s standing foot slid ${d.toFixed(3)} m of ${far.get(n)!.toFixed(2)}`)
  for (const [n, y] of under) if (y < -0.02 * defs[n].size.high) bad.push(`${n}'s foot went ${y.toFixed(3)} m under the floor`)
  expect(bad).toEqual([])
}, 300000)

it('every joint of every robot is drawn somewhere, a tool at the end of its arm going about', () => {
  const bad: string[] = []
  for (const n of names) {
    const row = rowOf(n), machine = machineOf(plugins().wire, n)
    for (const joint of machine.body.names) if (!drawn(row, joint).every(Number.isFinite)) bad.push(`${n}'s ${joint}`)
    for (const { limb } of (defs[n] as any).tools) if (row.data.limbs[limb].on !== 1) bad.push(`${n}'s ${limb} is not reaching`)
  }
  expect(bad).toEqual([])
})

it('every wheel and belt turns by the ground it covers', () => {
  const bad: string[] = []
  for (const n of names.filter(n => defs[n].goes === 'roll')) {
    const row = rowOf(n), machine = machineOf(plugins().wire, n)
    for (const l of machine.limbs.filter(l => l.word === 'roll')) {
      const o = plugins().mech3d.joint(row.id, machine.body.names[l.chain.joints.at(-1)!])
      if (Math.abs(o.quaternion.w) > 0.999999) bad.push(`${n}'s ${l.name} stands still`)
    }
    for (const l of machine.limbs.filter(l => l.word === 'track')) {
      const o = plugins().mech3d.joint(row.id, machine.body.names[l.chain.joints.at(-1)!]), at = machine.body.at[l.chain.joints.at(-1)!]
      if (Math.hypot(o.position.x - at[0], o.position.z - at[2]) === 0) bad.push(`${n}'s ${l.name} stands still`)
    }
  }
  expect(bad).toEqual([])
})

it('every robot with a hand takes a canister its size, and keeps it', async () => {
  const bad: string[] = [], handed = names.filter(n => defs[n].hands.length)
  const sizeOf = (high: number) => (high > 5 ? 5 : high > 1.9 ? 4 : high > 1.4 ? 3 : high > 1 ? 2 : 1)
  const free = new Map([1, 2, 3, 4, 5].map(k => [k, room.rows.filter(r => r.kind === `canister${k}`)]))
  // three canisters of a size, so three robots of that size at once
  while (handed.length) {
    const used = new Map<number, number>(), now = handed.filter(n => { const k = sizeOf(defs[n].size.high), i = used.get(k) ?? 0; used.set(k, i + 1); return i < 3 })
    for (const n of now) handed.splice(handed.indexOf(n), 1)
    used.clear()
    const taking = now.map(n => { const k = sizeOf(defs[n].size.high), i = used.get(k) ?? 0; used.set(k, i + 1); const row = rowOf(n); Object.assign(row.data, { driven: true, stick: [0, 0] }); return { n, row, it: free.get(k)![i], from: 0 } })
    await run(40)
    for (const t of taking) {
      // it stands where the robot's hand carries things
      const machine = machineOf(plugins().wire, t.n), hand = machine.limbs.find(l => l.name === defs[t.n].hands[0])!, arm = machine.limbs.find(l => l.name === hand.numbers.arm)!, d = t.row.data
      const [x, y, z] = hand.numbers.carry.at, c = Math.cos(d.yaw), s = Math.sin(d.yaw), root = rootOf(t.row, machine.body, arm)
      const to = [d.pos[0] + x * c + z * s, d.pos[1] + y, d.pos[2] - x * s + z * c].map((v, i) => v + (root[i] - v) * 0.1)
      t.from = to[1] - (room.world.mech3d as any).things[t.it.kind].hold[1]
      t.it.data.pos = [to[0], t.from, to[2]]
      plugins().player.choose(t.n)
      await run(2)
      // the seat has let go of the one before: it still stands
      for (const o of taking) o.row.data.driven = true
      plugins().player.take()
      await run(1)
      d.driven = true
    }
    await run(260)
    for (const t of taking) {
      const has = defs[t.n].hands.map(h => t.row.data.limbs[h]).find(s => s.thing === t.it.id)
      if (has?.doing !== 'held' || Math.hypot(...[0, 1, 2].map(i => t.it.data.pos[i] - t.row.data.pos[i])) > 2 * Math.max(...Object.values(defs[t.n].size))) bad.push(`${t.n}: ${has ? has.doing : 'never took it'}`)
    }
    for (const t of taking) { for (const h of defs[t.n].hands) t.row.data.limbs = { ...t.row.data.limbs, [h]: { doing: null, thing: null, open: 0, close: 0, hand: null, put: null } }; t.it.data.pos = [300, 0, 300]; t.row.data.driven = false }
    await run(2)
  }
  expect(bad).toEqual([])
}, 600000)
