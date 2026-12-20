// demo_imprint3d's bake, `yarn bake demo_imprint3d` (core's `scripts/bake.ts`): every built file the scene's
// catalogue names, written where the catalogue reads it. The ground's maps are cut from `cc0-textures.json`
// before this runs.
//   xbot.glb   Mixamo's X Bot (the library's `characters/xbot/xbot.fbx`) with every clip of `xbot.rig.json`
//              baked onto it by anim's bake (`bakeRig`, `plugins/anim/anim.bake.ts`), which packs it with gltfpack;
//              the rig's measured `table` and `ends` are then written back into `xbot.rig.json` by
//              `bakeRig`
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'

const here = import.meta.dirname


export default async (tools: Tools) => {
  await bakeRig(tools, { rig: path.join(here, 'xbot.rig.json'), into: here, merge: true })
}
