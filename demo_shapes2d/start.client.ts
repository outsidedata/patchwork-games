// The scene's spaces, drawn where each holds a body: faint, and bright while the seat's body is in it. A space placed in
// the Tiled map has no row of its own, so this one row draws them all.
import type * as PIXI from 'pixi.js'
import type { Row, W } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'
import { possessed } from '#plugins/player/player.plugin.ts'
import { spaces } from '#plugins/shapes2d/shapes2d.sim.ts'

const drawn = new Map<number, PIXI.Graphics>()

export function setup() {}

export function tick(_row: Row, plugins: Plugins) {
  const { render2d, wire } = plugins, { Graphics } = render2d.PIXI as typeof PIXI
  const w = { world: wire.scene.world, all: (k: string) => wire.rows.filter((r: Row) => r.kind === k), find: (k: string) => wire.rows.find((r: Row) => r.kind === k) } as unknown as W
  const me = possessed(wire.rows)
  for (const s of spaces(w)) {
    const look = def(wire, s.kind)
    let g = drawn.get(s.id)
    if (!g) drawn.set(s.id, (g = render2d.layer('zones').addChild(new Graphics().poly(s.piece.points.flatMap(p => render2d.place(p))).fill(look.colour)) as PIXI.Graphics))
    g.alpha = me?.data.within.includes(s.id) ? look.on : look.off
  }
}

export function remove() {
  for (const g of drawn.values()) g.destroy()
  drawn.clear()
}
