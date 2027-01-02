// The seat's body, a plain upright pill, the line it looks along up to what it meets, and its shadow seen from above. Its
// keys: the arrows or W A S D, Space to jump, Tab for the other scene.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import type { Binds } from '#plugins/player/player.plugin.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { modeOf } from '#plugins/render2d/render2d.sim.ts'

let body: PIXI.Graphics | undefined, sight: PIXI.Graphics, shadow: PIXI.Graphics

export function setup(row: Row, plugins: Plugins) {
  if (!row.data.mine) return
  const flat = modeOf(plugins.wire.scene.world!) === 'side'
  plugins.player.bind({
    press: { ' ': ['jump'], Pad0: ['jump'], Tab: ['go'], Pad8: ['go'] },
    stick: [{
      keys: [['a', 'ArrowLeft', 'PadStickLeft'], ['d', 'ArrowRight', 'PadStickRight'], ['w', 'ArrowUp', 'PadStickUp'], ['s', 'ArrowDown', 'PadStickDown']],
      send: (x, y) => ['move', ...(flat ? [x, y] : plugins.render2d.along([x, y]))] as [string, number, number],
    }],
  } satisfies Binds)
}

export function tick(row: Row, plugins: Plugins) {
  const { render2d } = plugins, { Graphics } = render2d.PIXI as typeof PIXI
  const d = row.data, { look, eye, sight: far, [render2d.mode]: is } = def(plugins.wire, row.kind)
  const flat = render2d.mode === 'side', wide = flat ? is.size.width : is.size.radius * 2
  const unit = Math.hypot(...(render2d.ground()[0] as [number, number])), up = -render2d.place([0, 0, 1])[1]
  const layer = render2d.layer(flat ? 'bodies' : 'things')
  if (!body) {
    const w = wide * unit, h = is.size.height * (flat ? unit : up)
    body = layer.addChild(new Graphics().roundRect(-w / 2, -h, w, h, w / 2).fill(look.body).stroke({ color: look.edge, width: 1, alignment: 1 })) as PIXI.Graphics
    sight = layer.addChild(new Graphics()) as PIXI.Graphics
    shadow = render2d.layer('zones').addChild(new Graphics().ellipse(0, 0, w / 2, w / 4).fill({ color: look.dark, alpha: flat ? 0 : 0.35 })) as PIXI.Graphics
  }
  const [x, y] = render2d.place(d.pos), near = plugins.wire.scene.world!.shapes2d.near ?? 0
  body.position.set(x, y)
  body.zIndex = render2d.depth(d.pos) + near * (d.pos[2] ?? 0)
  shadow.position.set(...(render2d.place([d.pos[0], d.pos[1], 0]) as [number, number]))
  const from = flat ? [d.pos[0], d.pos[1] - eye] : [d.pos[0], d.pos[1], d.pos[2] + eye]
  const t = d.seen?.t ?? far, to = [from[0] + d.way[0] * t, from[1] + d.way[1] * t, ...from.slice(2)]
  const a = render2d.place(from), b = render2d.place(to)
  sight.clear().moveTo(a[0], a[1]).lineTo(b[0], b[1]).stroke({ color: look.sight, width: 1, alpha: 0.7 })
  if (d.seen) sight.circle(b[0], b[1], 2.5).fill(look.sight)
  sight.zIndex = body.zIndex + 1
  if (d.mine) render2d.look(flat ? [d.pos[0], Math.min(d.pos[1] - 2, 7.6)] : d.pos)
}

export function remove(plugins: Plugins) {
  for (const g of [body, sight, shadow]) g?.destroy()
  body = undefined
  plugins.player.unbind()
}
