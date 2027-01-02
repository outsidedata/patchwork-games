// demo_drive2d's bake, `yarn bake demo_drive2d`:
//   sheets    every sheet of `demo_drive2d.items.json` drawn by the bake's `items` tool (`scripts/items.ts`) into sheets/: the cars, each its body, its front
//             wheels and its lamps (the library's `sprites/car`), and the materials and plants of the lands
//   town      the library's solver `lowpoly/small_town` built as a 3D place into `town3d/` by world3d's bake, and that place shot into the 2D one town draws,
//             in `town/`, by world2d's (`plugins/world2d/world2d.bake.ts`), as `demo_drive2d.shoot.json` says
//   shoot     that place shot again, from the 3D one as it was last built
// A word after the game's name makes that one alone: `yarn bake demo_drive2d sheets`.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakePlaces } from '#plugins/world3d/world3d.bake.ts'
import { bakePlace2d, type Settings } from '#plugins/world2d/world2d.bake.ts'
import settings from './demo_drive2d.shoot.json' with { type: 'json' }

const here = import.meta.dirname
const GAME = { assets: here, url: '/games/demo_drive2d/assets/' }

export default async (tools: Tools) => {
  const only = process.argv[3]
  if (!only || only === 'sheets') {
    const { sheets } = await tools.items({ sheet: path.join(here, 'demo_drive2d.items.json'), out: path.join(here, 'sheets') })
    console.log(`demo_drive2d: ${Object.keys(sheets).length} sheets`)
  }
  if (!only || only === 'town') await bakePlaces(tools, GAME, [{ stronghold: 'lowpoly/small_town', folder: 'town3d', scene: 'assets/town3d/town3d.scene.json', field: 'town3d/town3d.field.json' }])
  if (!only || only === 'town' || only === 'shoot') await bakePlace2d({ game: here, url: GAME.url, manager: '/games/demo_drive2d/assets/town3d/bake', scene: 'town3d', to: 'town.scene.json', from: 'town3d', name: 'small_town.art', into: 'town', settings: settings as Settings })
}
