// demo_smash2d's page, played in node in each of its scenes: an error in any look or plugin of the page fails it. The seat drives the jeep or the crane, and an explosion it sets off is on smash2d's ledger. The
// buildings are broken on a GPU, which node has not got.
import { expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_smash2d.sim.ts'
import file from './demo_smash2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none. Nor has it pictures: each is a blank one.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
// a shader is made with no canvas to draw on
;(globalThis as any).document ??= { createElement: () => ({ getContext: () => null }) }
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 2048, height: 4096 }) })) as never)

async function open(scene: string) {
  const top = structuredClone(file) as unknown as Scene
  top.prefabs.scenemanager.entry = scene
  const truth = boot(top, sim), room = (await load(truth, import.meta.url)).get(scene)!
  const page = view(link(loopback(accept(manager(truth)))), top, import.meta.url, () => {})
  const run = async (seconds: number) => { for (let i = 0; i < Math.round(seconds * 60); i++) { page.input(); truth.step(file.prefabs.engine.dt); await page.frame() } }
  await run(0.3)
  return { run, room, page, me: room.rows.find(r => r.kind === 'player')!.data, plugins: page.client!.plugins }
}

test.each(['street', 'street_topdown', 'site'])('%s', async scene => {
  const { run, me, room, plugins } = await open(scene), was = [...me.pos]
  plugins.player.throttle(1)
  plugins.player.steer(-0.3)
  await run(1.5)
  expect(Math.hypot(me.pos[0] - was[0], me.pos[1] - was[1])).toBeGreaterThan(1)
  plugins.player.blast(1, 2)
  await run(0.1)
  expect(room.rows.find(r => r.kind === 'smash2d')!.data.live.map((b: { at: number[] }) => b.at.slice(0, 2))).toEqual([[1, 2]])
  const ball = room.rows.find(r => r.kind === 'ball')?.data
  if (ball) expect(Math.hypot(ball.pos[0] - me.pos[0], ball.pos[1] - me.pos[1])).toBeLessThanOrEqual(me.rope + 0.2)
})
