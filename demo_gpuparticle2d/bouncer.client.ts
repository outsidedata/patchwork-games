// The bouncer is drawn by shapes2d. The frame its row counts a bounce more than this page has seen, it asks gpuparticle2d in this page for its `dust`
// where it landed, coming to rest on the floor; the rule never hears of it.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { def } from '#plugins/loader/loader.sim.ts'

let seen = 0

export function setup(row: Row) {
  seen = row.data.bounces
}

export function tick(row: Row, plugins: Plugins) {
  const k = def(plugins.wire, row.kind)
  if (row.data.bounces <= seen) return
  seen = row.data.bounces
  plugins.gpuparticle2d.emit(k.dust, k.at, { floor: 0 })
}

export function remove() {}
