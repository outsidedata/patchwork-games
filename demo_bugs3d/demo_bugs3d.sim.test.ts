// demo_bugs3d: the manager booted as its page boots it and main loaded; a seat joins. The bugs fly about their homes,
// and in time land on the crate, the table, the stumps and the board, perched on the face shapes3d hands them; the seat
// walks its eye up to a perched bug and the bug takes off.
import { expect, test } from 'vitest'
import { boot, type Row, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { shapes, words } from '#plugins/shapes3d/shapes3d.sim.ts'
import { sim } from './demo_bugs3d.sim.ts'
import file from './demo_bugs3d.scene.json' with { type: 'json' }
import sheet from './assets/bugs.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('bugs land on the shapes, and one flies off when the seat comes near', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')! as any
  const heard: Down[] = []
  const seat = connection(manager(truth), d => heard.push(d))
  truth.step(DT)
  let seq = 0
  const send = (action: string, ...args: number[]) => {
    const last = heard[heard.length - 1]
    const me = last.packet.rows.find(r => r.kind === 'player')!
    seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id: me.id, action, args } })
  }
  const bugs = (): Row[] => room.rows.filter((r: Row) => r.kind === 'bug')
  const w = { world: room.world, all: (k: string) => room.rows.filter((r: Row) => r.kind === k) } as any

  // within 30 seconds some bugs are perched, each on top of a shape
  let perched: Row[] = []
  for (let i = 0; i < 30 * 60 && perched.length < 3; i++) {
    truth.step(DT)
    perched = bugs().filter(b => b.data.state === 'perch')
  }
  expect(perched.length).toBeGreaterThanOrEqual(3)
  for (const b of perched) {
    const [x, y, z] = b.data.pos
    const on = shapes(w).some(s => {
      const top = words[s.word].top(s.shape[s.word], x, z)
      return top !== undefined && Math.abs(top - y) < 1e-6
    })
    expect(on).toBe(true)
  }

  // the seat walks its eye to the first perched bug, and before it is there the bug is flying
  const target = perched[0]
  const eye = () => room.rows.find((r: Row) => r.kind === 'player')!
  let flew = false
  for (let i = 0; i < 10 * 60 && !flew; i++) {
    const { pos, look } = eye().data
    const dx = target.data.pos[0] - pos[0], dz = target.data.pos[2] - pos[2]
    const s = Math.sin(look.yaw), c = Math.cos(look.yaw)
    // ahead is (sin yaw, cos yaw) across the ground, right (−cos yaw, sin yaw)
    const ahead = dx * s + dz * c, right = -dx * c + dz * s, most = Math.max(Math.abs(ahead), Math.abs(right), 1e-9)
    send('move', right / most, ahead / most)
    truth.step(DT)
    flew = target.data.state !== 'perch'
  }
  expect(flew).toBe(true)
  // it took fright, not its time up: it went with time left to rest, the eye within its scare reach
  expect(target.data.rest).toBeGreaterThan(0)
  const reach = sheet.bugs[target.data.bug as keyof typeof sheet.bugs].scare.reach
  const at = eye().data.pos
  expect(Math.hypot(at[0] - target.data.pos[0], at[1] - target.data.pos[1], at[2] - target.data.pos[2])).toBeLessThanOrEqual(reach)
})
