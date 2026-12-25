// demo_drone3d's four drones with realistic modeling, measured against published ones of their classes.
import { expect, test } from 'vitest'
import type { Row } from '#engine/engine.ts'
import { built } from '#plugins/drone3d/drone3d.build.ts'
import { fly } from '#plugins/drone3d/drone3d.sim.ts'
import main from './main.scene.json' with { type: 'json' }

const DT = main.prefabs.engine.dt

// With realistic modeling, in still air: the fastest it goes level, and the minutes a battery lasts at just under half of that, to 80 %
// used.
function measured(name: string) {
  const world = structuredClone({ drone3d: { gravity: 9.81, modeling: 'realistic', drones: main.world.drone3d.drones } }) as Record<string, any>
  world.drone3d.drones[name].build.tune.angle.limit = 88
  const flown = (mode: string, throttle: number) => ({ id: 1, kind: 'player', data: { ...structuredClone(main.prefabs.player), drone: name, mode, throttle, pos: [0, 100, 0] } }) as unknown as Row
  const speed = ({ data: { vel } }: Row) => Math.hypot(vel[0], vel[2]) * 3.6
  const fast = flown('angle', 1)
  let tip = 0.6, top = 0
  for (let i = 0; i < 10 / DT; i++) {
    // Tipped until all its thrust just holds its height.
    tip = Math.max(0.2, Math.min(1, tip + (fast.data.vel[1] * 0.08 + (fast.data.pos[1] - 100) * 0.008) * DT))
    fast.data.pitch = tip
    fly(fast, { world } as never, DT)
    if (i > 8 / DT) top += (speed(fast) * DT) / 2
  }
  const along = flown('altitude', 0)
  let half = 0
  for (let i = 0; i < 15 / DT; i++) {
    along.data.pitch = Math.max(0, Math.min(0.9, along.data.pitch + (0.45 * top - speed(along)) * 0.0004))
    fly(along, { world } as never, DT)
    if (i === 600) half = along.data.flight.used
  }
  const amps = ((along.data.flight.used - half) / 5) * 3600
  return { top, minutes: (0.8 * built(world, name).battery.capacity * 60) / amps }
}

// Published for each class: research.md of the feature, Whole drones. Racers carry small batteries: a 1000 mAh is two minutes' racing.
test.each([
  ['racer_5inch_4s', 150, 200, 3, 6], ['racer_5inch_6s', 150, 210, 2, 6], ['toothpick_3inch', 130, 150, 4, 7], ['whoop_75', 80, 90, 3, 6],
])('%s flies as fast and as long as published ones of its class', (name, slowest, fastest, shortest, longest) => {
  const { top, minutes } = measured(name)
  expect(top).toBeGreaterThan(slowest)
  expect(top).toBeLessThan(fastest)
  expect(minutes).toBeGreaterThan(shortest)
  expect(minutes).toBeLessThan(longest)
})
