// demo_closeup3d's bake, `yarn bake demo_closeup3d` (core's `scripts/bake.ts`): stronghold's winterfell tavern, built by
// world3d's `bakePlaces` (`plugins/world3d/world3d.bake.ts`) into `tavern/` and listed in `tavern.scene.json`'s
// catalogue, as demo_world3d bakes it (`games/demo_world3d/assets/demo_world3d.bake.ts`, which says what each file is),
// and the bodies' clips by anim's `bakeRig`.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'
import { bakePlaces, type Place } from '#plugins/world3d/world3d.bake.ts'

const here = import.meta.dirname
const rig = path.join(here, 'player.rig.json')
export const PLACES: Place[] = [
  { stronghold: 'winterfell/tavern', folder: 'tavern', scene: 'tavern.scene.json', field: 'tavern/tavern.field.json', overrides: 'tavern/tavern.overrides.json' },
]
export const GAME = { assets: here, url: '/games/demo_closeup3d/assets/', verbs: path.join(here, 'demo_closeup3d.verbs.json'), rig }

export default async (tools: Tools) => {
  await bakePlaces(tools, GAME, PLACES, process.argv[3])
  await bakeRig(tools, { rig, into: here, merge: true })
}
