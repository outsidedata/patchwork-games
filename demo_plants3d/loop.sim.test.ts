// The game's loop through one seat, as its page sends it: it opens in the conservatory with the start's money and bag
// and the start's plant potted on the bench spot nearest where it arrives; E at the plant takes it into the care
// scene, where it cuts and waters the plant and comes home to where it stood with the plant as it left it; the day
// bell moves every plant a day, and a plant left dry for days shows it parches; E at the shop point takes it to the
// shop, where a plant and a bag of feed go into the cart and are paid for, and it is home with the plant potted on the
// next free bench spot and the feed in its bag; a cart the money does not cover is emptied and it stays in the shop.
// The seat is stood where the solvers' points are, as a body walked there would be; walking is the page's.
import { expect, test } from 'vitest'
import { boot, type Scene } from '#engine/engine.ts'
import { connection, load, manager, type Down } from '#addons/scenemanager/scenemanager.addon.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { layout, refusal } from '#plugins/plants3d/plants3d.sim.ts'
import { sim } from './demo_plants3d.sim.ts'
import { point, points } from './places.ts'
import file from './demo_plants3d.scene.json' with { type: 'json' }

const DT = file.prefabs.engine.dt

async function game() {
  const truth = boot(structuredClone(file) as Scene, sim)
  const scenes = await load(truth, import.meta.url)
  const heard: Down[] = []
  const seat = connection(manager(truth), d => heard.push(d))
  const step = (n = 1) => { for (let i = 0; i < n; i++) truth.step(DT) }
  step(2)
  const now = () => heard[heard.length - 1]
  const room = () => scenes.get(now().scene)! as any
  const w = () => { const r = room(); return { world: r.world, all: (k: string) => r.rows.filter((x: any) => x.kind === k), get: (id: number) => r.rows.find((x: any) => x.id === id), find: (k: string) => r.rows.find((x: any) => x.kind === k) } as any }
  const me = () => room().rows.find((r: any) => r.kind === 'player')
  let seq = 0
  const send = (action: string, ...args: any[]) => {
    const last = now()
    const mine = last.packet.rows.find(r => r.kind === 'player')!
    seat.take({ scene: last.scene, seat: last.seat, msg: { seq: ++seq, n: last.packet.n, id: mine.id, action, args } })
    step(2)
  }
  // the seat stood at [x, z], on the floor it stands on
  const stand = (at: number[]) => { const p = me(); p.data.pos = [at[0], p.data.pos[1], at[2]]; p.data.vel = [0, 0, 0] }
  return { now, room, w, me, send, stand, step }
}

test('the loop: a plant worked on, a day rung, a trip to the shop', async () => {
  const g = await game()
  expect(g.now().scene).toBe('conservatory')
  const k = def(g.w(), 'player')
  expect(g.me().data.money).toBe(k.start.money)
  expect(g.me().data.bag).toEqual(k.start.bag)
  // the start's plant on the bench spot nearest where the seat arrives, its root on its pot on the bench's top
  const plants = () => g.w().all('plant')
  expect(plants().length).toBe(1)
  const first = plants()[0]
  const spot = point(g.w(), first.data.spot)
  expect(spot.word).toBe('plant')
  const pot = g.w().get(first.data.pot)
  expect(pot.data.pos).toEqual(spot.at)
  expect(first.data.pos[1]).toBeCloseTo(spot.at[1] + g.w().world.shapes3d.kinds.pot.shape.cylinder.height, 6)

  // into the plant: its cut and its water come home with it, and the seat stands where it stood
  g.stand(first.data.pos)
  const stoodAt = [...g.me().data.pos]
  g.send('use')
  expect(g.now().scene).toBe('care')
  const carer = g.me()
  const here = g.w().all('plant')[0]
  expect(here.data.plant).toBe(first.data.plant)
  const jobs: { name: string }[] = k.jobs
  const cut = jobs.findIndex(j => j.name === 'cut'), water = jobs.findIndex(j => j.name === 'water'), feed = jobs.findIndex(j => j.name === 'feed')
  // the bag holds no feed: feeding is not held
  g.send('hold', feed)
  expect(carer.data.job).toBe(-1)
  g.send('hold', cut)
  // a part a cut can take
  const at = layout(g.w(), here).str.find(m => m.s !== '[' && m.s !== ']' && refusal(g.w(), here, 'cut', m.id) === undefined)!
  g.send('use', here.id, at.id)
  const tends = here.data.tends.length
  expect(tends).toBe(1)
  g.send('hold', water)
  g.send('use', here.id, -1)
  expect(here.data.got.some((x: any) => x.name === 'water')).toBe(true)
  g.send('done')
  expect(g.now().scene).toBe('conservatory')
  const back = plants()[0]
  expect(back.id).toBe(first.id)
  expect(back.data.tends.length).toBe(tends)
  expect(back.data.got.some((x: any) => x.name === 'water')).toBe(true)
  expect(g.me().data.pos[0]).toBeCloseTo(stoodAt[0], 6)
  expect(g.me().data.pos[2]).toBeCloseTo(stoodAt[2], 6)

  // the day bell, rung for days with nothing given: the plant is a day older each time, and its count of days parched
  // climbs
  const age = back.data.age
  g.stand(point(g.w(), 'day').at)
  for (let i = 0; i < 12; i++) g.send('use')
  expect(g.w().find('house').data.day).toBe(13)
  expect(back.data.age).toBe(age + 12)
  expect(layout(g.w(), back).counts.parches).toBeGreaterThan(0)

  // to the shop: a plant and a bag of feed, paid for
  g.stand(point(g.w(), 'shop').at)
  g.send('use')
  expect(g.now().scene).toBe('shop')
  const forSale = g.w().all('plant')
  expect(forSale.length).toBe(points(g.w()).filter(p => p.word === 'plant').length)
  const small = forSale[0]
  g.stand(small.data.pos)
  g.send('use')
  const feedPoint = points(g.w()).find(p => p.word === 'product' && p.data.product === 'feed_bag')!
  g.stand(feedPoint.at)
  g.send('use')
  expect(g.me().data.cart.map((c: any) => c.thing)).toEqual([small.data.plant, 'feed_bag'])
  const total = small.data.price + def(g.w(), 'stall').products.feed_bag.price
  const money = g.me().data.money
  g.stand(point(g.w(), 'checkout').at)
  g.send('use')
  expect(g.now().scene).toBe('conservatory')
  expect(g.me().data.money).toBe(money - total)
  expect(g.me().data.bag.feed_bag).toBe(1)
  const bought = plants().find((p: any) => p.id !== first.id)!
  expect(bought.data.plant).toBe(small.data.plant)
  expect(point(g.w(), bought.data.spot).word).toBe('plant')
  expect(bought.data.spot).not.toBe(first.data.spot)

  // a cart the money does not cover is emptied, and the seat stays in the shop
  g.stand(point(g.w(), 'shop').at)
  g.send('use')
  const lamp = points(g.w()).find(p => p.word === 'product' && p.data.product === 'humidifier')!
  g.stand(lamp.at)
  for (let i = 0; i < 4; i++) g.send('use')
  expect(g.me().data.cart.length).toBe(4)
  const left = g.me().data.money
  g.stand(point(g.w(), 'checkout').at)
  g.send('use')
  expect(g.now().scene).toBe('shop')
  expect(g.me().data.cart).toEqual([])
  expect(g.me().data.money).toBe(left)
}, 120_000)
