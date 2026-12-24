// demo_drone3d, booted as its page boots it. A pilot flies the whole circuit by the two sticks alone, through
// every gate in order and the first again. A drone flown into the ground crashes and is put back. And a
// gamepad on the page moves the sticks an FPV radio's would, with no drone drawn on it.
import { expect, test, vi } from 'vitest'
import * as THREE from 'three'
import { boot, type Row, type Scene } from '#engine/engine.ts'
import { accept, connection, link, load, manager, view, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { ratesOf, type Drone, type Rate } from '#plugins/drone3d/drone3d.sim.ts'
import { sim } from './demo_drone3d.sim.ts'
import file from './demo_drone3d.scene.json' with { type: 'json' }
import defs from './assets/demo_drone3d.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

async function seated() {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')!
  let last!: Down
  const seat = connection(manager(truth), d => { last = d })
  truth.step(DT)
  const me = room.rows.find(r => r.kind === 'player')!
  let seq = 0
  const send = (action: 'left' | 'right', x: number, y: number) =>
    seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id: me.id, action, args: [x, y] } })
  return { truth, room, me, send }
}

// The stick that asks for `rate` °/s.
const stickFor = (r: Rate, rate: number) => {
  let lo = -1, hi = 1
  for (let i = 0; i < 20; i++) { const mid = (lo + hi) / 2; if (ratesOf(r, mid) < rate) lo = mid; else hi = mid }
  return (lo + hi) / 2
}

// A pilot: wants a speed toward a point, tips the drone so its thrust gives that, and asks the sticks for the turn there.
function pilot(k: Drone, gravity: number, me: Row, to: THREE.Vector3, speed: number) {
  const { pos, rot, vel } = me.data
  const way = to.clone().sub(new THREE.Vector3(...pos)).setLength(speed)
  const push = way.clone().sub(new THREE.Vector3(...vel)).multiplyScalar(2).add(new THREE.Vector3(0, gravity, 0))
  const up = push.clone().normalize()
  const back = way.clone().setY(0).negate().projectOnPlane(up).normalize()
  const want = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(back), up, back))
  const turn = new THREE.Quaternion(...rot).invert().multiply(want)
  const ask = [turn.x, turn.y, turn.z].map(v => (v * 2 * Math.sign(turn.w || 1) * 8 * 180) / Math.PI)
  const p = Math.log((k.mass * gravity) / k.thrust) / Math.log(0.5)
  const throttle = 2 * Math.pow(Math.min(1, (push.length() * k.mass) / k.thrust), 1 / p) - 1
  return { left: [stickFor(k.rates.yaw, -ask[1]), -throttle], right: [stickFor(k.rates.roll, -ask[2]), stickFor(k.rates.pitch, ask[0])] } as const
}

test('the whole circuit is flown by the two sticks, through every gate in order and on into the next round', async () => {
  const { truth, room, me, send } = await seated()
  const { gravity, kinds } = room.world.drone3d
  const gates = room.rows.filter(r => r.kind === 'gate')
  const flown: number[] = []
  let lined = false
  for (let i = 0; i < 150 / DT && flown.length <= gates.length; i++) {
    const { pos, yaw, order } = gates.find(g => g.data.order === me.data.next)!.data
    const along = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw)), middle = new THREE.Vector3(...pos)
    // Lined up in front of the gate first, then through it.
    const before = middle.clone().addScaledVector(along, -10)
    if (before.distanceTo(new THREE.Vector3(...me.data.pos)) < 1.5) lined = true
    const far = before.distanceTo(new THREE.Vector3(...me.data.pos))
    const { left, right } = lined
      ? pilot(kinds.player, gravity, me, middle.clone().addScaledVector(along, 3), 8)
      : pilot(kinds.player, gravity, me, before, Math.min(12, 1.5 * far))
    send('left', left[0], left[1])
    send('right', right[0], right[1])
    truth.step(DT)
    expect(me.data.crashed).toBe(false)
    if (me.data.next !== order) { flown.push(order); lined = false }
  }
  expect(flown).toEqual([...gates.keys(), 0])
}, 10000)

test('flown into the ground it crashes, and is put back in the air where it started', async () => {
  const { truth, me, send } = await seated()
  const start = [...me.data.pos]
  // Tipped past nose down, then all its thrust.
  send('right', 0, -1)
  for (let t = 0; t < 0.25; t += DT) truth.step(DT)
  send('right', 0, 0)
  send('left', 0, -1)
  for (let t = 0; t < 5 && !me.data.crashed; t += DT) truth.step(DT)
  expect(me.data.crashed).toBe(true)
  send('left', 0, 0)
  for (let t = 0; t < defs.player.down + DT; t += DT) truth.step(DT)
  expect(me.data.crashed).toBe(false)
  me.data.pos.forEach((v: number, i: number) => expect(v).toBeCloseTo(start[i], 6))
})

test('on the page a gamepad\'s left stick is throttle and yaw, its right pitch and roll, and no drone is drawn', async () => {
  vi.stubGlobal('addEventListener', () => {})
  vi.stubGlobal('removeEventListener', () => {})
  const pad = { connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] }
  vi.stubGlobal('navigator', { getGamepads: () => [pad] })
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')!
  const page = view(link(loopback(accept(manager(truth)))), file as Scene, import.meta.url, () => {})
  const frame = async () => { page.input(); truth.step(DT); await page.frame() }
  for (let i = 0; i < 5; i++) await frame()
  const me = room.rows.find(r => r.kind === 'player')!
  // The browser's sticks: right and toward the player are positive. The worn 3% on each is inside the dead zone.
  pad.axes = [0.5, -1, 0.03, -0.5]
  await frame()
  expect(me.data.throttle).toBe(1)
  expect(me.data.yaw).toBeCloseTo((0.5 - 0.05) / 0.95, 2)
  expect(me.data.pitch).toBeCloseTo((0.5 - 0.05) / 0.95, 2)
  expect(me.data.roll).toBeCloseTo(0, 12)
  pad.axes = [0, 0, 1, 0]
  await frame()
  expect([me.data.throttle, me.data.yaw, me.data.pitch, me.data.roll].map(v => v + 0)).toEqual([0, 0, 0, 1])
  // The picture is taken from the drone, and nothing in the scene stands where it is.
  const { scene, camera } = page.client!.plugins.render3d
  expect(camera.position.distanceTo(new THREE.Vector3(...me.data.pos))).toBeLessThan(1e-9)
  page.close()
  vi.unstubAllGlobals()
}, 10000)
