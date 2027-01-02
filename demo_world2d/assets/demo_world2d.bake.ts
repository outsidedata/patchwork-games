// demo_world2d's bake, `yarn bake demo_world2d`: the library's solver `lightlab` built as a 3D place into `lab3d/` by world3d's bake, as the scene
// lab3d, and that place shot into the 2D one lab draws, in `lab/`, by world2d's (`plugins/world2d/world2d.bake.ts`),
// as `demo_world2d.shoot.json` says. The people, the plants and the ground
// are the sheets of `demo_world2d.items.json`, in `sheets/`. `yarn bake demo_world2d sheets` makes those alone, and `yarn bake demo_world2d lab` shoots the
// place again from the 3D one as it was last built.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakePlaces } from '#plugins/world3d/world3d.bake.ts'
import { bakePlace2d, type Settings } from '#plugins/world2d/world2d.bake.ts'
import settings from './demo_world2d.shoot.json' with { type: 'json' }

const here = import.meta.dirname
const GAME = { assets: here, url: '/games/demo_world2d/assets/', verbs: path.join(here, 'demo_world2d.cast.json'), decals: path.join(here, 'demo_world2d.decals.json') }

export default async (tools: Tools) => {
  const only = process.argv[3]
  if (!only || only === 'sheets') {
    const { sheets } = await tools.items({ sheet: path.join(here, 'demo_world2d.items.json'), out: path.join(here, 'sheets') })
    console.log(`demo_world2d: ${Object.keys(sheets).length} sheets`)
  }
  if (!only) await bakePlaces(tools, GAME, [{ stronghold: 'lightlab', folder: 'lab3d', scene: 'assets/lab3d/lab3d.scene.json', field: 'lab3d/lab3d.field.json', overrides: 'lab3d/lab3d.overrides.json' }])
  if (!only || only === 'lab') await bakePlace2d({ game: here, url: GAME.url, manager: '/games/demo_world2d/assets/lab3d/bake', scene: 'lab3d', to: 'lab.scene.json', from: 'lab3d', name: 'lightlab.art', into: 'lab', settings: settings as Settings })
}
