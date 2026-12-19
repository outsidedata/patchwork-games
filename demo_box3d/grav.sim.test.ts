// grav, the gravity gun's room, played as a seat plays it: the seat goes there from main with `go`,
// takes hold of a crate, carries it as it turns, throws it, punts a ball, and a safe refuses the grab.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { sim } from './demo_box3d.sim.ts'
import file from './demo_box3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

async function enter() {
  const truth = boot(file as Scene, sim)
  const rooms = await load(truth, import.meta.url)
  const heard: Down[] = []
  const seat = connection(manager(truth), d => heard.push(d))
  truth.step(DT)
  let seq = 0
  const send = (action: string, ...args: number[]) => {
    const last = heard[heard.length - 1]
    const me = last.packet.rows.find(r => r.kind === 'player')!
    seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id: me.id, action, args } })
  }
  const run = (steps: number) => { for (let i = 0; i < steps; i++) truth.step(DT) }
  send('go')
  run(3)
  expect(heard[heard.length - 1].scene).toBe('grav')
  const room = rooms.get('grav')!
  const eye = () => room.rows.find(r => r.kind === 'player')!.data
  const row = (id: number) => room.rows.find(r => r.id === id)!
  // Turns the eye to look straight at a point.
  const face = (at: number[]) => {
    const e = eye(), dx = at[0] - e.pos[0], dy = at[1] - e.pos[1], dz = at[2] - e.pos[2]
    const yaw = Math.atan2(dx, dz), pitch = -Math.atan2(dy, Math.hypot(dx, dz))
    send('look', yaw - e.look.yaw, pitch - e.look.pitch)
    run(2)
  }
  return { send, run, eye, row, face, room }
}

test('the gun takes hold of a crate, carries it as the eye turns, and throws it', async () => {
  const { send, run, eye, row, face, room } = await enter()
  run(60)
  const crate = room.rows.filter(r => r.kind === 'crate').sort((a, b) => b.data.pos[2] - a.data.pos[2]).find(r => r.data.pos[1] < 1)!
  const was = [...crate.data.pos]
  // walk up to it
  face(was)
  send('stick', 0, -1)
  for (let i = 0; i < 300 && Math.hypot(eye().pos[0] - was[0], eye().pos[2] - was[2]) > 4; i++) run(1)
  send('stick', 0, 0)
  face(crate.data.pos)
  send('grab')
  run(60)
  const got = row(eye().holding)
  expect(got.kind).toBe('crate')
  const held = () => {
    const e = eye(), y = e.look.yaw, p = e.look.pitch, c = Math.cos(p)
    const at = [e.pos[0] + Math.sin(y) * c * 2.2, e.pos[1] - Math.sin(p) * 2.2, e.pos[2] + Math.cos(y) * c * 2.2]
    return Math.hypot(...at.map((v, i) => v - got.data.pos[i]))
  }
  expect(held()).toBeLessThan(0.3)
  // a half turn, and it follows
  for (let i = 0; i < 30; i++) { send('look', Math.PI / 30, 0); run(1) }
  run(30)
  expect(eye().holding).toBe(got.id)
  expect(held()).toBeLessThan(0.3)
  send('punt')
  run(1)
  expect(eye().holding).toBe(-1)
  expect(Math.hypot(...got.data.vel)).toBeGreaterThan(15)
})

test('a punt shoves a ball it is aimed at, and a safe refuses the grab', async () => {
  const { send, run, eye, face, room } = await enter()
  run(60)
  const ball = room.rows.find(r => r.kind === 'ball')!
  face(ball.data.pos)
  send('punt')
  run(10)
  expect(Math.hypot(...ball.data.vel)).toBeGreaterThan(1)
  const safe = room.rows.find(r => r.kind === 'safe')!
  face(safe.data.pos)
  send('stick', 0, -1)
  for (let i = 0; i < 400 && Math.hypot(eye().pos[0] - safe.data.pos[0], eye().pos[2] - safe.data.pos[2]) > 4; i++) { face(safe.data.pos); run(1) }
  send('stick', 0, 0)
  face(safe.data.pos)
  send('grab')
  run(2)
  expect(eye().holding).toBe(-1)
  expect(eye().flash.what).toBe('refused')
})
