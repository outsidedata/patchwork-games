// demo_spell3d's bake, `yarn bake demo_spell3d` (core's `scripts/bake.ts`): every built file the scene's catalogue names,
// written where the catalogue reads it.
//   wand.glb             the wand (`props.mjs`)
//   xbot.glb, xbot.rig.baked.json
//                        the caster's body, Mixamo's X Bot, with every clip of `xbot.rig.json` (the Pro Magic Pack's) baked
//                        onto it by anim's bake (`bakeRig`), and what it measured of them
//   xbot.motion3d.baked.json
//                        each clip's offsets, from its sidecar and `xbot.motion3d.json` (`motion3d.offsets.ts`)
// `fx/arcane_fire.json` and `fx/frost_ward.json` are the effects the spells are told with, and `checker-1024.webp`, the ground's, is
// demo_motion3d's bake's.
import { execFile } from 'node:child_process'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'

const here = import.meta.dirname
const root = path.join(here, '..', '..', '..')

const node = (args: string[]) =>
  new Promise<string>((done, fail) => execFile(process.execPath, args, (e, stdout, stderr) =>
    e ? fail(new Error(`node ${args.join(' ')} failed:\n${stdout}${stderr}`)) : done(`${stdout}${stderr}`)))

export default async (tools: Tools) => {
  // the wand
  console.log(await node([path.join(here, 'props.mjs')]))

  // the caster and its clips, then each clip's offsets
  const rig = path.join(here, 'xbot.rig.json')
  await bakeRig(tools, { rig, into: here, merge: false, baked: path.join(here, 'xbot.rig.baked.json') })
  console.log(await node(['--experimental-strip-types', path.join(root, 'plugins', 'motion3d', 'motion3d.offsets.ts'), rig, path.join(here, 'xbot.motion3d.json')]))
}
