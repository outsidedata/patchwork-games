// demo_clothes3d's bake, `yarn bake demo_clothes3d` (core's `scripts/bake.ts`): every built file the
// scene's catalogue names, written where the catalogue reads it.
//   robed_person_bare.glb      the bare robed person (the library's
//                              `characters/robed_person/robed_person_bare.fbx`)
//   robed_person_garments.glb  the robed person's garments, rigged on the same skeleton
//                              (`characters/robed_person/robed_person_garments.fbx`)
// Both are baked in one run of anim's bake (`bakeRig`, `plugins/anim/anim.bake.ts`), every clip of
// `robed_person.rig.json` onto each, packed with gltfpack; the rig's measured `table` and the rest are
// then written back into `robed_person.rig.json` by `bakeRig`.
//   clothes.looks.json         the materials the garments are worn in, the library's pro-ng looks put
//                              together by the bake's `looks` tool, which supershader3d draws every
//                              piece of clothing in (`world.clothing3d.models` names which garment
//                              material wears which)
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'

const here = import.meta.dirname
const root = path.join(here, '..', '..', '..')


export default async (tools: Tools) => {
  const { looks } = tools
  await looks({
    materials: {
      robe: { look: 'broadcloth', colour: '#3a4f8a', settings: { bcDeep: [0.05, 0.03, 0.12], bcPale: [0.14, 0.08, 0.26] } },
      belt: { look: 'leather', colour: '#5a3218' },
    },
    out: path.join(here, 'clothes.looks.json'),
    pictures: path.join(here, 'looks'),
  })
  console.log('wrote', path.relative(root, path.join(here, 'clothes.looks.json')))
  await bakeRig(tools, { rig: path.join(here, 'robed_person.rig.json'), into: here, merge: true })
}
