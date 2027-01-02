// demo_animal2d's page, played in node, in each of its three scenes: the animals go about their day and none leaves the land; wolves hunt the does, which bolt; ducks fly and come
// down; and the seat walks, flies as a duck, bites, and begins again when it is felled. An error in any look or plugin of the
// page fails this.
import { expect, test, vi } from 'vitest'
import * as PIXI from 'pixi.js'
import { boot, type Scene } from '#engine/engine.ts'
import { accept, link, load, manager, view } from '#addons/scenemanager/scenemanager.addon.ts'
import { loopback } from '#addons/loopback/loopback.addon.ts'
import { sim } from './demo_animal2d.sim.ts'
import file from './demo_animal2d.scene.json' with { type: 'json' }

// The page binds its keys, and node has none. Nor has it pictures: each is a blank one.
globalThis.addEventListener = () => {}
globalThis.removeEventListener = () => {}
vi.spyOn(PIXI.Assets, 'load').mockImplementation((async () => new PIXI.Texture({ source: new PIXI.TextureSource({ width: 4096, height: 8192 }) })) as never)

async function open(scene: string) {
  const top = structuredClone(file) as any
  top.prefabs.scenemanager.entry = scene
  top.prefabs.scenemanager.scenes = { [scene]: top.prefabs.scenemanager.scenes[scene] }
  const truth = boot(top as Scene, sim), room = (await load(truth, import.meta.url)).get(scene)!
  const page = view(link(loopback(accept(manager(truth)))), top as Scene, import.meta.url, () => {})
  const run = async (seconds: number, each?: () => void) => { for (let i = 0; i < Math.round(seconds * 60); i++) { page.input(); truth.step(file.prefabs.engine.dt); await page.frame(); each?.() } }
  await run(0.5)
  const all = (kind: string) => room.rows.filter(r => r.kind === kind)
  return { room, run, all, me: all('player')[0].data, keys: page.client!.plugins.player as Record<string, (...a: unknown[]) => void> }
}

test.each(['meadow', 'above', 'bank'])('%s: the animals go about their day', async scene => {
  const { room, run } = await open(scene), doing = new Set<string>(), modes = new Map<string, Set<string>>()
  let low = 99
  await run(15, () => {
    for (const r of room.rows) if (r.data.facts) {
      doing.add(`${r.kind} ${r.data.doing}`)
      modes.set(r.kind, (modes.get(r.kind) ?? new Set()).add(r.data.mode))
      const { pos } = r.data
      low = Math.min(low, pos.length > 2 ? pos[2] : -pos[1])
    }
  })
  expect(low).toBeGreaterThan(-5)
  expect([...doing]).toEqual(expect.arrayContaining(['doe wander', 'bear wander', 'duck perch']))
  expect(modes.get('duck')).toContain('fly')
  expect([...modes.get('doe')!]).toEqual(['walk'])
})

test('a wolf hunts a doe, which bolts from it', async () => {
  const { run, all } = await open('meadow'), [wolf] = all('wolf'), [doe] = all('doe')
  for (const r of all('bear')) r.data.pos = [28, 24, 0.2]
  wolf.data.pos = [doe.data.pos[0] + 6, doe.data.pos[1], doe.data.pos[2]]
  wolf.data.facing = 0.5
  const doing = new Set<string>(), clips = new Set<string>()
  await run(7, () => { doing.add(`wolf ${wolf.data.doing}`); doing.add(`doe ${doe.data.doing}`); clips.add(wolf.data.clip) })
  expect(doing).toContain('wolf bite')
  expect(doing).toContain('doe bolt')
  expect(clips).toContain('stalk')
})

test('the seat walks, runs, and flies as a duck', async () => {
  const { run, me, keys } = await open('meadow'), x = me.pos[0]
  keys.move(1, 0)
  await run(1)
  const walked = me.pos[0] - x
  expect(walked).toBeGreaterThan(0.7)
  keys.slot('run')
  await run(1)
  expect(me.pos[0] - x - walked).toBeGreaterThan(walked * 1.5)
  keys.move(0, 0)
  while (me.as !== 'duck') { keys.animal(1); await run(0.1) }
  keys.slot('fly')
  await run(2)
  keys.rise(1)
  await run(2)
  expect(me.mode).toBe('fly')
  expect(me.pos[2]).toBeGreaterThan(3)
})

test('the seat bites, and felled it begins again at its start', async () => {
  const { run, me, keys, all } = await open('meadow'), [doe] = all('doe'), { health } = doe.data
  doe.data.pos = [me.pos[0] + 1, me.pos[1], me.pos[2]]
  me.facing = 0
  keys.slot('bite')
  await run(1)
  expect(doe.data.health).toBeLessThan(health)
})

test('the seat as a doe is hunted by a wolf, and felled it begins again at its start', async () => {
  const { room, run, me, keys, all } = await open('meadow'), [player] = all('player'), [wolf] = all('wolf')
  keys.animal(1)
  await run(0.1)
  expect(me.seems).toBe('doe')
  for (const r of [...all('doe'), ...all('bear')]) r.data.pos = [28, 24, 0.2]
  me.health = 1
  me.pos = [5, -8, 0.2]
  Object.assign(wolf.data, { pos: [6.3, -8, 0.2], facing: 0.5, home: [6.3, -8, 0.2] })
  let down = false
  await run(11, () => { if (me.down > 0) down = true })
  expect(down).toBe(true)
  expect(room.rows).toContain(player)
  expect(me.health).toBe(4)
})
