// grav, the gravity gun's room, played as a seat plays it: the seat goes there from main with `go`,
// drags a crate in, carries it as it turns, drops it, launches it, blasts a ball, and can't pull a safe.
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
  // Turns the eye to look straight at a point.
  const face = (at: number[]) => {
    const e = eye(), dx = at[0] - e.pos[0], dy = at[1] - e.pos[1], dz = at[2] - e.pos[2]
    const yaw = Math.atan2(dx, dz), pitch = -Math.atan2(dy, Math.hypot(dx, dz))
    send('look', yaw - e.look.yaw, pitch - e.look.pitch)
    run(2)
  }
  return { send, run, eye, face, room }
}

// A crate from the top of the pile, across the room, the eye turned to it.
async function atCrate() {
  const it = await enter()
  it.run(60)
  const crate = it.room.rows.find(r => r.kind === 'crate' && r.data.pos[1] > 1.8 && r.data.pos[2] < -5)!
  it.face(crate.data.pos)
  return { ...it, crate }
}

test('a far crate is dragged in, caught, carried round and dropped', async () => {
  const { send, run, eye, crate } = await atCrate()
  const far = () => Math.hypot(...crate.data.pos.map((v: number, i: number) => v - eye().pos[i]))
  const start = far()
  send('pull', 1)
  run(10)
  expect(eye().gun.mode).toBe('pull')
  expect(far()).toBeLessThan(start)
  run(150)
  send('pull', 0)
  send('look', 0, -eye().look.pitch)
  run(40)
  expect(eye().gun.mode).toBe('hold')
  const side = () => 2 * Math.atan2(crate.data.rot[1], crate.data.rot[3]) - eye().look.yaw
  const was = side()
  for (let i = 0; i < 30; i++) { send('look', Math.PI / 30, 0); run(1) }
  run(60)
  expect(eye().gun.mode).toBe('hold')
  expect(far()).toBeCloseTo(eye().gun.out, 1)
  expect(Math.cos(side() - was)).toBeGreaterThan(0.99)
  const y = crate.data.pos[1]
  send('pull', 1)
  run(30)
  expect(eye().gun.mode).toBe('idle')
  expect(crate.data.pos[1]).toBeLessThan(y - 0.5)
})

test('letting go of the button stops the pull', async () => {
  const { send, run, eye, crate } = await atCrate()
  send('pull', 1)
  run(12)
  send('pull', 0)
  run(2)
  expect(eye().gun.mode).toBe('idle')
  expect(crate.data.gravityScale).toBe(1)
})

test('a caught crate is launched where the gun points', async () => {
  const { send, run, eye, crate } = await atCrate()
  send('pull', 1)
  run(160)
  send('look', -eye().look.yaw, -eye().look.pitch)
  run(40)
  send('launch')
  run(2)
  expect(eye().gun.mode).toBe('idle')
  expect(crate.data.vel[2]).toBeGreaterThan(25)
})

test('a ball is blasted away, and a safe is too heavy to pull', async () => {
  const { send, run, eye, face, room } = await enter()
  run(60)
  const ball = room.rows.find(r => r.kind === 'ball')!
  face(ball.data.pos)
  send('launch')
  run(2)
  expect(Math.hypot(...ball.data.vel)).toBeGreaterThan(5)
  face(room.rows.find(r => r.kind === 'safe')!.data.pos)
  send('pull', 1)
  run(5)
  expect(eye().gun.mode).toBe('idle')
  expect(eye().gun.aim).toBe('heavy')
})
