// The demo's rules, each scene booted whole: the rocket goes up to space, the jet goes right round the planet, and both are turned on to the next
// square at each edge.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager } from '#addons/scenemanager/scenemanager.addon.ts'
import { toBall, type Ball } from '#plugins/math/ball.sim.ts'
import { ballOf, whereIs } from '#plugins/planet3d/planet3d.sim.ts'
import { heightAt } from '#plugins/terrain3d/terrain3d.sim.ts'
import { sim } from './demo_planet3d.sim.ts'
import file from './demo_planet3d.scene.json' with { type: 'json' }

async function enter(entry: string) {
  const top = structuredClone(file) as unknown as Scene
  ;(top.prefabs.scenemanager as any).entry = entry
  const truth = boot(top, sim), rooms = await load(truth, import.meta.url), room = rooms.get(entry)!
  const seat = connection(manager(truth), () => {})
  const find = (kind: string) => room.rows.find(r => r.kind === kind)!, w = { world: room.world, find } as any
  const step = (n = 1) => { for (let i = 0; i < n; i++) truth.step(1 / 60) }
  step(3)
  return { find, w, step, seat, ball: ballOf(w) as Ball }
}

test('the rocket stands on its pad, lifts off and leaves the air', async () => {
  const g = await enter('launch'), r = g.find('rocket').data
  const [lat, lon] = whereIs(g.w, r.pos[0], r.pos[2])
  expect([lat, lon].map(v => Math.round(v * 10) / 10)).toEqual([28.5, -81.4])
  expect(heightAt(g.w, r.pos[0] + 60, r.pos[2])).toBeCloseTo(9, 0)
  r.throttle = 1
  r.ignited = true
  let top = 0
  for (let s = 0; s < 240 && r.vel[1] >= 0; s++) { g.step(60); top = r.pos[1] }
  expect(top).toBeGreaterThan(30000)
})

test('the jet flown straight on goes round the planet: over four edges or more, it and its pilot, never jumping on the ball', async () => {
  const g = await enter('flight'), p = g.find('plane').data, planet = g.find('planet3d').data
  p.waits = false
  // flown on a rail: level at 2 km, 1500 m/s the way it points, so what is tested is the planet and not the flying
  let was = toBall(g.ball, p.pos[0], p.pos[2]), far = 0, most = 0
  for (let i = 0; i < 60 * 300 && far < 2 * Math.PI * g.ball.radius; i++) {
    const s = Math.hypot(p.vel[0], p.vel[2])
    p.vel = [(p.vel[0] / s) * 1500, 0, (p.vel[2] / s) * 1500]
    p.pos = [p.pos[0], 2000, p.pos[2]]
    p.throttling = 0
    g.step()
    const now = toBall(g.ball, p.pos[0], p.pos[2]), d = Math.hypot(now[0] - was[0], now[1] - was[1], now[2] - was[2]) * g.ball.radius
    most = Math.max(most, d)
    far += d
    was = now
  }
  expect(planet.hops).toBeGreaterThanOrEqual(8)
  expect(most).toBeLessThan(45)
})
