// demo_clouds3d's page, played in node as `index.html` plays it: the jet flies off its start and climbs when its nose is
// pulled up, `swap` stands the seat on the land under it and back in it, and a jet that hits the ground starts again.
// An error in any look or plugin of the page fails this with its file and line.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { landOf } from '#plugins/terrain3d/terrain3d.sim.ts'
import { sim } from './demo_clouds3d.sim.ts'
import file from './demo_clouds3d.scene.json' with { type: 'json' }
import field from './assets/land.json' with { type: 'json' }
import defs from './assets/demo_clouds3d.json' with { type: 'json' }

// The page binds its keys, and node has none.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}

test('the jet flies and climbs, the seat stands on the ground and goes back, and a crash starts again', async () => {
  const truth = boot(file as Scene, sim)
  const room = (await load(truth, import.meta.url)).get('main')!
  const page = view(link(loopback(accept(manager(truth)))), file as Scene, import.meta.url, () => {})
  const run = async (steps: number) => {
    for (let i = 0; i < steps; i++) {
      page.input()
      truth.step(file.prefabs.engine.dt)
      await page.frame()
    }
  }
  await run(60)
  const me = () => room.rows.find(r => r.kind === 'player')!.data
  const { player, render3d, clouds3d } = page.client!.plugins
  expect(me().pos[2]).toBeLessThan(-100)
  expect(clouds3d.clouds().clCover.value).toBe(room.world.clouds3d.cover)

  // y down, as a stick reads: down pulls the nose up
  const low = me().pos[1]
  player.stick(0, 1)
  await run(150)
  expect(me().pos[1]).toBeGreaterThan(low + 50)
  player.stick(0, 0)

  player.swap()
  await run(2)
  const [x, , z] = me().pos
  const eye = [x, landOf(field as any).height(x, z) + defs.player.walk.eye, z]
  render3d.camera.position.toArray().forEach((v: number, i: number) => expect(v).toBeCloseTo(eye[i], 3))
  player.swap()
  await run(2)
  expect(me().mode).toBe('fly')

  const jumps = me().jumps
  me().pos = [0, 120, 0]
  me().vel = [0, -150, 0]
  await run(60)
  expect(me().jumps).toBe(jumps + 1)
  expect(me().crashed).toBe(false)
  page.close()
}, 60000)
