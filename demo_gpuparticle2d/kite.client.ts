// The kite: a disc of its `size`, in the world's steps, and `colour` at the row's `pos`, on the render2d layer its `layer` names. Its
// trail is gpuparticle2d's, following the entry its rule moves.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let disc: any

export function setup() {}

export function tick(row: Row, plugins: Plugins) {
  const { PIXI, layer, metre, place } = plugins.render2d
  if (!disc) {
    const k = def(plugins.wire, row.kind)
    disc = layer(k.layer).addChild(new PIXI.Graphics().circle(0, 0, k.size * metre).fill(k.colour))
  }
  disc.position.set(...place(row.data.pos))
}

export function remove() {
  disc?.destroy()
  disc = undefined
}
