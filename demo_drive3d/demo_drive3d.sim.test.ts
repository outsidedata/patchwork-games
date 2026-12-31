// demo_drive3d, booted as its page boots it: a driver on the throttle, the brake and the steering alone takes the car once round the track.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { rotate } from '#plugins/drive3d/drive3d.sim.ts'
import { dot, road, sub, type V } from '#plugins/drive3d/drive3d.track.ts'
import { sim } from './demo_drive3d.sim.ts'
import file from './demo_drive3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('driven by its throttle, its brake and its steering, the car goes once round the track, on the road all the way', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')!
  let last!: Down, seq = 0
  const seat = connection(manager(truth), d => { last = d })
  truth.step(DT)
  const me = room.rows.find(r => r.kind === 'player')!, { cuts } = road(room.world, me.data.track)
  const send = (action: string, v: number) =>
    seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id: me.id, action, args: [v] } })
  const cut = (i: number) => cuts[i % cuts.length]

  // It looks a little way down the road, turns toward what it sees there, and slows for a bend.
  let reached = 0
  for (let i = 0; i < 90 / DT && reached < cuts.length; i++) {
    const pos = me.data.pos as V, off = (n: number) => Math.hypot(...sub(cut(n).at, pos))
    while (off(reached + 1) < off(reached)) reached++
    const speed = Math.hypot(...(me.data.vel as V))
    const to = sub(cut(reached + 6 + Math.round(speed / 3)).at, pos)
    const ahead = dot(to, rotate(me.data.rot, [1, 0, 0])), left = -dot(to, rotate(me.data.rot, [0, 0, 1]))
    const bend = Math.max(...[5, 10, 15, 20, 25, 30].map(n => 1 - dot(cut(reached + n).ahead, cut(reached + n - 5).ahead)))
    send('steer', Math.max(-1, Math.min(1, 2 * Math.atan2(left, ahead))))
    const pedal = ((bend > 0.1 ? 6 : 18) - speed) / 4
    send('throttle', Math.max(0, Math.min(1, pedal)))
    send('brake', Math.max(0, Math.min(1, -pedal)))
    truth.step(DT)
    expect(me.data.pos[1]).toBeGreaterThan(-1)
  }
  expect(reached).toBeGreaterThanOrEqual(cuts.length)
})
