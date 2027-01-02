// A hoop of the course: a ring standing in the air across the way it is flown, its farther half behind whoever flies through it and its nearer half before them, and dots down to the ground under it. The next to fly through is
// in its definition's `next` colour.
import type * as PIXI from 'pixi.js'
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

const SIDES = 40
let halves: PIXI.Graphics[] = []
let dots: PIXI.Graphics

export function setup(_row: Row, plugins: Plugins) {
  const { Graphics } = plugins.render2d.PIXI as typeof PIXI
  halves = [new Graphics(), new Graphics()]
  dots = new Graphics()
}

export function tick({ kind, data: { pos, yaw, n, under } }: Row, plugins: Plugins) {
  const { render2d, wire } = plugins, { radius, thick, colours, high, near } = def(wire, kind), next = wire.rows.find((r: Row) => r.kind === 'course')!.data.next === n
  const layer = render2d.layer(pos[2] >= high ? 'air' : 'things')
  for (const g of [dots, ...halves]) if (g.parent !== layer) layer.addChild(g)
  const across = [Math.sin(yaw), Math.cos(yaw)], at = (k: number) => { const a = (k / SIDES) * 2 * Math.PI; return [pos[0] + across[0] * Math.cos(a) * radius, pos[1] + across[1] * Math.cos(a) * radius, pos[2] + Math.sin(a) * radius] }
  const colour = next ? colours.next : colours.rest, size = next ? thick + 1 : thick, middle = render2d.depth(pos)
  halves.forEach((g, i) => {
    g.clear()
    for (let k = 0; k < SIDES * 4; k++) {
      const p = at(k / 4)
      if ((render2d.depth(p) > middle) !== (i === 1)) continue
      const [x, y] = render2d.place(p)
      g.rect(Math.round(x - size / 2), Math.round(y - size / 2), size, size)
    }
    g.fill({ color: colour, alpha: next ? 1 : 0.7 })
    g.zIndex = middle + near * pos[2] + (i ? radius : -radius) * render2d.metre * 0.5
  })
  dots.clear()
  for (let h = under; h < pos[2] - radius; h += 2) { const [x, y] = render2d.place([pos[0], pos[1], h]); dots.rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2) }
  dots.fill({ color: colour, alpha: 0.35 })
  dots.zIndex = -1e6
}

export function remove() { for (const g of [dots, ...halves]) if (!g.destroyed) g.destroy() }
