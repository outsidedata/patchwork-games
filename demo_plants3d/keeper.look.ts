// The keeper's look (`player.client.ts`, the hand `keeper`): the person walking the conservatory and the shop. For the
// seat's own row: the definition's `keys`, the stick (left, right, forward, back), `slow` held, `jump`, `use` (E); the
// mouse dragged with `drag` held turns the camera (`look`, pixels times `walking.sens`), the wheel moves it in and out
// (`zoom`); chasecamera3d follows the row. The HUD, the panel `hud` of the scene's `world.ui`: the money, the day and
// its season, what E would act on (`keeper.sim.ts`'s `target`) and, in the shop, its price and the cart with its total.
import type { Row, W } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import type { Look } from './player.client.ts'
import { priceOf, target } from './keeper.sim.ts'
import { season } from './house.sim.ts'

// The page's rows as a rule reads a truth's, for the sums a rule and the page share.
export const truthOf = (plugins: Plugins): W => {
  const wire = plugins.wire
  return {
    world: wire.scene.world ?? {},
    all: (kind: string) => wire.rows.filter(r => r.kind === kind),
    get: (id: number) => wire.rows.find(r => r.id === id),
    find: (kind: string, pred: (r: Row) => boolean = () => true) => wire.rows.find(r => r.kind === kind && pred(r)),
  } as unknown as W
}

export function keeper(): Look {
  let ours = false
  return {
    setup(row, plugins) {
      ours = row.data.mine === true
      if (!ours) return
      const k = def(plugins.wire, row.kind)
      plugins.player.bind({
        stick: [{ keys: k.keys.stick, send: (x, y) => ['stick', x, y] }],
        hold: [{ keys: [k.keys.slow], send: v => ['slow', v > 0 ? 1 : 0] }],
        press: { [k.keys.jump]: ['jump'], [k.keys.use]: ['use'] },
        drag: { key: k.keys.drag, send: (dx, dy) => ['look', -dx * k.walking.sens, dy * k.walking.sens] },
        wheel: dy => ['zoom', dy],
      } satisfies Binds)
      plugins.chasecamera3d.follow(row.id)
    },
    tick(row, plugins) {
      if (!ours || !row.data.stood) return
      const { ui } = plugins
      const w = truthOf(plugins)
      const line = (key: string, style: string, y: number, text: string) => {
        const t = ui.show('hud', key, () => new ui.PIXI.Text({ text: '', style: ui.style(style) })) as InstanceType<typeof ui.PIXI.Text>
        t.position.set(0, y)
        t.text = text
      }
      const house = w.find('house')
      const day: number = house ? house.data.day : row.data.day
      line('money', 'heading', 0, `${row.data.money} coins`)
      line('day', 'body', 26, `Day ${day}, ${season(w, day)}`)
      const t = target(row, w)
      const shop = !house
      let says = ''
      if (t.plant) says = shop ? `E: ${t.plant.data.plant}, ${t.plant.data.price} coins` : `E: work on the ${t.plant.data.plant}`
      else if (t.point && t.act === 'cart') says = `E: ${t.point.data.product.replaceAll('_', ' ')}, ${priceOf(w, t.point.data.product)} coins`
      else if (t.point && t.act === 'pay') says = 'E: pay'
      else if (t.point && t.act === 'ring') says = 'E: ring the day bell'
      else if (t.point && t.act === 'shop') says = 'E: go to the plant shop'
      line('says', 'body', 48, says)
      if (!shop) return
      const cart: { thing: string; price: number }[] = row.data.cart
      const total = cart.reduce((s, c) => s + c.price, 0)
      line('cart', 'body', 76, `Cart: ${cart.length ? cart.map(c => c.thing.replaceAll('_', ' ')).join(', ') : 'empty'}`)
      line('total', 'body', 98, `Total ${total} coins`)
    },
    remove(plugins) {
      if (ours) plugins.player.unbind()
    },
  }
}
