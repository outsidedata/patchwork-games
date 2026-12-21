// The smith's shop, played (`assets/room/vendor.json`).
import { expect, test } from 'vitest'
import { play } from './room.play.ts'
import vendor from './assets/room/vendor.json' with { type: 'json' }
import items from './assets/room/inventory.json' with { type: 'json' }

const list = vendor.vendors.smith.room
const price = (item: string) => (items.items as Record<string, any>)[item].fragments.price
const at = (item: string) => list.findIndex(s => s.item === item)

test('bought, sold, and bought back, the gold right each time', async () => {
  const p = await play('fighter')
  p.talk('smith', 'smithShop')
  let gold = p.count('gold'), bars = p.count('ironBar')
  p.press('buy', at('ironBar'), 2)
  expect(p.count('ironBar')).toBe(bars + 2)
  expect(p.count('gold')).toBe(gold -= 2 * price('ironBar').buy)
  const rings = p.count('graveRing')
  p.press('sell', p.item('graveRing'))
  expect(p.count('graveRing')).toBe(0)
  expect(p.count('gold')).toBe(gold += rings * price('graveRing').sell)
  p.press('buyBack', 0)
  expect(p.count('graveRing')).toBe(rings)
  expect(p.count('gold')).toBe(gold - rings * price('graveRing').sell)
})

test('the last one sold, there are no more until the stock comes back', async () => {
  const p = await play('fighter')
  const swords = list[at('rustySword')]
  p.talk('smith', 'smithShop')
  const had = p.count('rustySword')
  p.press('buy', at('rustySword'), swords.max)
  expect(p.count('rustySword')).toBe(had + swords.max)
  p.press('buy', at('rustySword'), 1)
  expect(p.count('rustySword')).toBe(had + swords.max)
  for (let i = 0; i < swords.max; i++) p.press('sell', p.me().data.inventory.entries.filter((e: any) => e.instance.definition === 'rustySword').at(-1).instance.id)
  p.pass(swords.restock)
  p.press('buy', at('rustySword'), 1)
  expect(p.count('rustySword')).toBe(had + 1)
})

test('without the gold nothing is sold, and away from the shop nothing is', async () => {
  const p = await play('fighter')
  p.talk('smith', 'smithShop')
  const gold = p.count('gold'), bars = p.count('ironBar')
  p.press('buy', at('ironBar'), Math.floor(gold / price('ironBar').buy) + 1)
  expect(p.count('ironBar')).toBe(bars)
  expect(p.count('gold')).toBe(gold)
  p.press('leave')
  p.bye()
  p.press('buy', at('ironBar'), 1)
  expect(p.count('ironBar')).toBe(bars)
})
