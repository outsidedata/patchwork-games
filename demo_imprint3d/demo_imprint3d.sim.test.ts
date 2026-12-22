// demo_imprint3d: the manager booted as its page boots it and main loaded; a seat joins and takes the hatch its
// start names, the hatch settles on the land, the pedal drives it off, and the wanderers walk, each standing on the
// firm ground under the soft; one the hatch runs into falls, lies and gets up.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { firmAt, heightAt, softAt } from '#plugins/terrain3d/terrain3d.sim.ts'
import { sim } from './demo_imprint3d.sim.ts'
import file from './demo_imprint3d.scene.json' with { type: 'json' }
import land from './assets/land.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('a seat takes the hatch, it settles on the land, the pedal drives it, and the wanderers walk', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')!
  const heard: Down[] = []
  const seat = connection(manager(truth), d => heard.push(d))
  const walkers = () => room.rows.filter(r => r.kind === 'wanderer').map(r => r.data.pos as number[])
  const stood = walkers()
  for (let i = 0; i < 120; i++) truth.step(DT)
  const chassis = () => room.rows.find(r => r.kind === 'car')!
  const me = room.rows.find(r => r.kind === 'player')!
  expect(me.data.held).toEqual({ kind: 'box3dvehicle', id: room.rows.find(r => r.kind === 'box3dvehicle')!.id })
  const [x, y, z] = chassis().data.pos
  expect(y - heightAt(room, x, z)).toBeGreaterThan(0)
  expect(y - heightAt(room, x, z)).toBeLessThan(1.5)

  const last = heard[heard.length - 1]
  seat.take({ scene: last.scene, seat: last.seat, msg: { seq: 1, n: last.packet.n, id: me.id, action: 'pedal', args: [1] } })
  for (let i = 0; i < 180; i++) truth.step(DT)
  const [x2, , z2] = chassis().data.pos
  expect(Math.hypot(x2 - x, z2 - z)).toBeGreaterThan(5)
  walkers().forEach((p, k) => expect(Math.hypot(p[0] - stood[k][0], p[2] - stood[k][2])).toBeGreaterThan(1))
})

test('one wanderer stands in the snow, one in the sand and one in the mud, each as deep as that ground is', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')!
  connection(manager(truth), () => {})
  truth.step(DT)
  const stood = room.rows.filter(r => r.kind === 'wanderer').map(r => r.data.pos as number[])
  const depths = land.ground.layers.flatMap(l => (l.soft ? [l.soft.depth] : []))
  expect(stood).toHaveLength(depths.length)
  stood.forEach(([x, y, z], k) => {
    expect(softAt(room, x, z).depth).toBeCloseTo(depths[k], 3)
    expect(Math.abs(firmAt(room, x, z) - y)).toBeLessThan(0.02)
  })
})

test('a body the hatch runs into falls limp, lies, and gets up again; a seat cannot knock one down', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')!
  const seat = connection(manager(truth), d => { last = d })
  let last!: Down
  for (let i = 0; i < 60; i++) truth.step(DT)
  const body = room.rows.find(r => r.kind === 'wanderer')!
  seat.take({ scene: last.scene, seat: last.seat, msg: { seq: 1, n: last.packet.n, id: body.id, action: 'hit', args: [1] } })
  truth.step(DT)
  expect(body.data.limp).toBe(false)
  const [x, , z] = body.data.pos, parts = room.rows.filter(r => r.kind === 'car' || r.kind === 'wheel')
  const from = parts.find(r => r.kind === 'car')!.data.pos as number[]
  for (const r of parts) {
    const p = r.data.pos as number[]
    r.data.pos = [p[0] - from[0] + x - 4, p[1] - heightAt(room, from[0], from[2]) + heightAt(room, x - 4, z), p[2] - from[2] + z]
    r.data.vel = [9, 0, 0]
  }
  for (let i = 0; i < 60 && !body.data.limp; i++) truth.step(DT)
  expect(body.data.limp).toBe(true)
  for (let i = 0; i < 60 * 8.5; i++) truth.step(DT)
  expect(body.data.limp).toBe(false)
})

test('the ground under the car is there from the first step, and its neighbours come one a step', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')!
  connection(manager(truth), () => {})
  const held = () => room.rows.find(r => r.kind === 'box3d')!.data.ground as number[][], counts: number[] = []
  for (let i = 0; i < 30; i++) { truth.step(DT); counts.push(held()?.length ?? 0) }
  counts.slice(1).forEach((n, i) => expect(n - counts[i]).toBeLessThanOrEqual(1))
  expect(counts.at(-1)).toBe(9)
})
