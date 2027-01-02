// A shot, a short line the way it flies: its look's `long` by `thick` pixels.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let line: PIXI.Graphics | undefined

export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const { render2d } = plugins, { Graphics } = render2d.PIXI as typeof PIXI, d = row.data, flat = d.pos.length === 2
  const { colour, long, thick } = def(plugins.wire, row.kind)[d.look]
  if (!line) {
    line = render2d.layer(flat ? 'bodies' : 'things').addChild(new Graphics().rect(-long / 2, -thick / 2, long, thick).fill(colour)) as PIXI.Graphics
    const [ax, ay] = render2d.place([0, 0]), [bx, by] = render2d.place(d.way)
    line.rotation = Math.atan2(by - ay, bx - ax)
  }
  const [x, y] = render2d.place(d.pos)
  line.position.set(x, y)
  line.zIndex = render2d.depth(d.pos) + (plugins.wire.scene.world!.shapes2d.near ?? 0) * (d.pos[2] ?? 0)
}

export function remove() {
  line?.destroy()
  line = undefined
}
