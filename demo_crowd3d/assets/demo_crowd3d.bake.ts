// demo_crowd3d's bake, `yarn bake demo_crowd3d` (core's `scripts/bake.ts`): every body of
// `crowd.rig.json`, a Mixamo character of the library, with every clip of the rig baked onto it by
// anim's bake (`bakeRig`, `plugins/anim/anim.bake.ts`), packed by gltfpack and written as `<body>.glb` beside
// this file, where the scene's catalogue reads it. The export measures the rig's table too; crowd3d
// reads none of it, so it is written to the bake's scratch folder and dropped.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'

const here = import.meta.dirname

export default async (tools: Tools) => {
  await bakeRig(tools, { rig: path.join(here, 'crowd.rig.json'), into: here, merge: false })
}
