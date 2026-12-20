// demo_pose's bake, `yarn bake demo_pose` (core's `scripts/bake.ts`): every body of `pose.rig.json`, a
// Mixamo character of the library, with every clip of the rig baked onto it by anim's export
// (`bakeRig`, `plugins/anim/anim.bake.ts`), packed by gltfpack and written as `<body>.glb` beside this file,
// where the scene's catalogue reads it. The export reads each clip's `.poses.json` beside its FBX and
// writes the poses they name beside its table; they are written here as `poses.json`, `{ poses }`,
// which crowd3d reads (`world.crowd3d.poses`). crowd3d reads nothing else the export measures, so the
// table is written to the bake's scratch folder and dropped.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'

const here = import.meta.dirname

export default async (tools: Tools) => {
  await bakeRig(tools, { rig: path.join(here, 'pose.rig.json'), into: here, merge: false, poses: path.join(here, 'poses.json') })
}
