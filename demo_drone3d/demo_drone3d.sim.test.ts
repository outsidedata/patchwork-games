// demo_drone3d, booted as its page boots it. A pilot flies the whole circuit by the two sticks alone, through
// every gate in order and the first again, with each of the four drones, by simple modeling and by realistic. The drones fly unlike
// each other. A drone flown into the ground crashes and is put back, and so is one whose battery is empty. And a gamepad on the page
// moves the sticks an FPV radio's would, its left shoulder button turtle mode.
import { expect, test, vi } from 'vitest'
import * as THREE from 'three'
import { boot, type Row, type Scene } from '#engine/engine.ts'
import { accept, connection, link, load, manager, view, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { fly, ratesOf, type Drone, type Rate } from '#plugins/drone3d/drone3d.sim.ts'
import { built } from '#plugins/drone3d/drone3d.build.ts'
import { hovering } from '#plugins/drone3d/drone3d.controller.ts'
import { sim } from './demo_drone3d.sim.ts'
import file from './demo_drone3d.scene.json' with { type: 'json' }
import main from './main.scene.json' with { type: 'json' }
import defs from './assets/demo_drone3d.json' with { type: 'json' }

const DT = file.prefabs.engine.dt
const drones = main.world.drone3d.drones as unknown as Record<string, Drone>

async function seated(drone = main.prefabs.player.drone, modeling = main.world.drone3d.modeling) {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')!
  let last!: Down
  const seat = connection(manager(truth), d => { last = d })
  truth.step(DT)
  const me = room.rows.find(r => r.kind === 'player')!
  me.data.drone = drone
  room.world.drone3d.modeling = modeling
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
// `lift` is the power of the throttle's way that its thrust goes as. `lined` up with a gate, it goes to the point's height first.
function pilot(lift: number, lined: boolean, k: Drone, gravity: number, me: Row, to: THREE.Vector3, speed: number) {
  const { pos, rot, vel } = me.data
  const way = to.clone().sub(new THREE.Vector3(...pos)).setLength(speed)
  if (lined) way.y = 2 * (to.y - pos[1])
  const push = way.clone().sub(new THREE.Vector3(...vel)).multiplyScalar(2).add(new THREE.Vector3(0, gravity, 0))
  const up = push.clone().normalize()
  const back = way.clone().setY(0).negate().projectOnPlane(up).normalize()
  const want = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(up.clone().cross(back), up, back))
  const turn = new THREE.Quaternion(...rot).invert().multiply(want)
  const ask = [turn.x, turn.y, turn.z].map(v => (v * 2 * Math.sign(turn.w || 1) * 8 * 180) / Math.PI)
  const throttle = Math.min(1, Math.pow(push.length() / gravity, 1 / lift) - 1)
  return { left: [stickFor(k.rates.yaw, -ask[1]), -throttle], right: [stickFor(k.rates.roll, -ask[2]), stickFor(k.rates.pitch, ask[0])] } as const
}

test.each(Object.keys(drones).flatMap(drone => ['simple', 'realistic'].map(modeling => [drone, modeling])))('%s flies the whole circuit by the two sticks with %s modeling, through every gate in order and on into the next round', async (drone, modeling) => {
  const { truth, room, me, send } = await seated(drone, modeling)
  const { gravity } = room.world.drone3d, k = drones[drone]
  const lift = modeling === 'simple' ? Math.log(k.thrust / (k.mass * gravity)) / Math.log(2) : (-2 * Math.log(hovering(built(main.world, drone)))) / Math.log(2)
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
      ? pilot(lift, true, k, gravity, me, middle.clone().addScaledVector(along, 3), 8)
      : pilot(lift, false, k, gravity, me, before, Math.min(12, 1.5 * far))
    send('left', left[0], left[1])
    send('right', right[0], right[1])
    truth.step(DT)
    expect(me.data.crashed).toBe(false)
    if (me.data.next !== order) { flown.push(order); lined = false }
  }
  expect(flown).toEqual([...gates.keys(), 0])
}, 10000)

// Each drone in the open air, flat out along the level: tipped until the share of its thrust that points up holds it.
function flatOut(name: string) {
  const k = drones[name]
  const world = { drone3d: { gravity: 9.81, drones } }
  const start = (vel: number[], tip: number, thrust: number) =>
    ({ kind: 'player', data: { drone: name, pos: [0, 0, 0], rot: [-Math.sin(tip / 2), 0, 0, Math.cos(tip / 2)], vel, spin: [0, 0, 0], thrust, throttle: thrust * 2 - 1, yaw: 0, pitch: 0, roll: 0, crashed: false } }) as unknown as Row
  const me = start([0, 0, 0], Math.acos((k.mass * 9.81) / k.thrust), 1)
  const speed = () => Math.hypot(me.data.vel[0], me.data.vel[2])
  let to20 = 0
  for (let i = 0; i < 20 / DT; i++) {
    fly(me, { world } as never, DT)
    if (!to20 && speed() >= 20) to20 = i * DT
  }
  // Level with the motors cut from 15 m/s: how much of it is left a second later.
  const cut = start([0, 0, -15], 0, 0)
  for (let i = 0; i < 1 / DT; i++) fly(cut, { world } as never, DT)
  return { top: speed() * 3.6, to20, left: Math.hypot(cut.data.vel[0], cut.data.vel[2]) }
}

test('the 6S is the fastest and the soonest there, then the 4S, the 3 inch and the whoop, and the minis stop sooner', () => {
  const [four, six, three, whoop] = ['racer_5inch_4s', 'racer_5inch_6s', 'toothpick_3inch', 'whoop_75'].map(flatOut)
  expect(six.top).toBeGreaterThan(four.top)
  expect(four.top).toBeGreaterThan(three.top)
  expect(three.top).toBeGreaterThan(whoop.top)
  expect(six.to20).toBeLessThan(four.to20)
  expect(Math.max(three.left, whoop.left)).toBeLessThan(four.left)
})

test('on an empty battery it comes down, and is put back in the air whole with a full one', async () => {
  const { truth, me } = await seated()
  const start = [...me.data.pos]
  truth.step(DT)
  me.data.flight.charge = 0.001
  let empty = false
  for (let t = 0; t < 40 && !(empty && me.data.flight.charge > 0.9); t += DT) {
    truth.step(DT)
    empty ||= me.data.flight.charge <= 0
  }
  expect(empty).toBe(true)
  expect(me.data.flight.charge).toBeGreaterThan(0.99)
  me.data.pos.forEach((v: number, i: number) => expect(v).toBeCloseTo(start[i], 1))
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
  me.data.pos.forEach((v: number, i: number) => expect(v).toBeCloseTo(start[i], 1))
})

test('on the page a gamepad\'s left stick is throttle and yaw, its right pitch and roll, and its left shoulder button holds turtle mode', async () => {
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
  pad.buttons[4] = { pressed: true, value: 1 }
  await frame()
  expect(me.data.mode).toBe('turtle')
  pad.buttons[4] = { pressed: false, value: 0 }
  await frame()
  expect(me.data.mode).toBe('acro')
  page.close()
  vi.unstubAllGlobals()
}, 10000)
