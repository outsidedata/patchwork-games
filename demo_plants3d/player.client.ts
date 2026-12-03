// The seat's `player` row on the page. The row is the seat in every scene of the game, and what it is there is the
// scene's own: the scene's `world.hand` names it, and this hands the row to that look, a copy of its own for each row:
//   bench    the eye circling the plants and the hand that tends them, in main, tend, needs and the bench scenes
//            (`bench.look.ts`)
//   keeper   the person walking the conservatory and the shop, and its HUD (`keeper.look.ts`)
//   carer    the plant worked on in the care scene: the eye round it, the jobs the bag allows, Done (`carer.look.ts`)
// A scene naming no hand, or one of none of these, throws.
import type { Row } from '#engine/engine.ts'
import type { Plugins } from '#engine/browser.ts'
import { bench } from './bench.look.ts'
import { keeper } from './keeper.look.ts'
import { carer } from './carer.look.ts'

export type Look = { setup(row: Row, plugins: Plugins): void; tick(row: Row, plugins: Plugins): void; remove(plugins: Plugins): void }
const HANDS: Record<string, () => Look> = { bench, keeper, carer }

let look: Look | undefined

export function setup(row: Row, plugins: Plugins) {
  const hand = plugins.wire.scene.world?.hand
  const make = HANDS[hand]
  if (!make) throw new Error(`demo_plants3d: the scene's world.hand is ${hand}, which is none of ${Object.keys(HANDS).join(', ')}`)
  look = make()
  look.setup(row, plugins)
}

export function tick(row: Row, plugins: Plugins) {
  look!.tick(row, plugins)
}

export function remove(plugins: Plugins) {
  look?.remove(plugins)
}
