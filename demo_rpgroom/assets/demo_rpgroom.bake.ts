// demo_rpgroom's bake, `yarn bake demo_rpgroom` (core's `scripts/bake.ts`): the arena's two enemy bodies. Everything else the
// game draws is copied from demo_rpg3d, whose own bake makes it.
//   arena/zombie.glb, arena/barrow_king.glb
//                 the bodies `arena/zombie.rig.json` names, each with every clip of that rig baked onto it by anim's
//                 export: the room's zombie clips, and demo_fight3d's falls and gettings up, for a knockdown. The
//                 table it measures is written back into the rig.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'

const arena = path.join(import.meta.dirname, 'arena')

export default async (tools: Tools) => {
  await bakeRig(tools, { rig: path.join(arena, 'zombie.rig.json'), into: arena, merge: true })
}
