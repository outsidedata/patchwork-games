// The swarm, booted as dev.html boots it: twelve cars the game drives start behind the seat's parked car, go round it and on
// down the track, each giving way only to the cars ahead of it.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager } from '#addons/scenemanager/scenemanager.addon.ts'
import { road } from '#plugins/drive3d/drive3d.track.ts'
import { sim } from './demo_drive3d.sim.ts'
import { courseOf } from './plugins/driver/driver.sim.ts'
import file from './demo_drive3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

test('twelve drivers go round a parked car and down the track, each giving way only to the cars ahead', async () => {
  const top = structuredClone(file)
  top.prefabs.scenemanager.entry = 'swarm'
  const truth = boot(top as Scene, sim), room = (await load(truth, import.meta.url)).get('swarm')!
  connection(manager(truth), () => {})
  const cars = room.rows.filter(r => r.kind === 'cpu')
  expect(cars).toHaveLength(12)
  let touched = 0, steps = 0
  for (; steps < 9 / DT; steps++) {
    truth.step(DT)
    touched += cars.filter(c => c.data.touching.length).length
    // Nobody gives way to a car behind it.
    const n = road(room.world, 'circuit').cuts.length
    for (const c of cars) {
      const o = cars.find(x => x.id === c.data.yields)
      if (o) expect((o.data.place - c.data.place + n + n / 2) % n - n / 2).toBeGreaterThanOrEqual(-2)
    }
  }
  expect(touched / steps / cars.length).toBeLessThan(0.02)
  // Queueing round the parked car takes the last of them longer than this.
  expect(cars.filter(c => c.data.lap === 0).length).toBeGreaterThanOrEqual(6)
  for (const c of cars) expect(c.data.wheels.some((x: { surface: string | null }) => x.surface === 'road')).toBe(true)
})

test('the racing line of every track keeps to the road, and a bolder driver is planned round it faster', async () => {
  const truth = boot(file as Scene, sim), room = (await load(truth, import.meta.url)).get('swarm')!
  const [calm, , bold] = room.rows.filter(r => r.kind === 'cpu')
  for (const track of Object.keys(room.world.drive3d.tracks)) {
    const [slow, fast] = [calm, bold].map(c => courseOf({ ...c, data: { ...c.data, track } }, room))
    const { cuts } = road(room.world, track)
    slow.at.forEach((p, i) => expect(Math.min(...cuts.map(c => Math.hypot(c.at[0] - p[0], c.at[2] - p[2])))).toBeLessThan(cuts[i].edges[2]))
    const time = (c: typeof slow) => c.far.reduce((sum, f, i) => sum + f / c.speed[i], 0)
    expect(time(fast)).toBeLessThan(time(slow))
  }
})
