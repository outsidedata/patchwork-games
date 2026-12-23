// demo_archer3d's bake, `yarn bake demo_archer3d` (core's `scripts/bake.ts`): every built file the scene's catalogue
// names, written where the catalogue reads it.
//   items/bow.glb, items/bow.item.json
//                        the compound bow of `demo_archer3d.items.json`, a kit item of the library's pro-ng, by the
//                        bake's `items` tool (`scripts/items.ts`), its `bow_draw` clip with it
//   main.looks.json, looks/
//                        the scene's one looks file and its pictures, by the bake's `looks` tool: every material the
//                        bow is drawn in; its pictures' stack listed in the scene's catalogue (`main.scene.json`),
//                        the entries of an earlier bake taken out first
//   arrow.glb            the arrow (`props.mjs`)
//   xbot.glb, xbot.rig.baked.json
//                        the archer's body, Mixamo's X Bot, with every clip of `xbot.rig.json` (the Pro Longbow Pack's)
//                        baked onto it by anim's bake (`bakeRig`), and what it measured of them
//   xbot.motion3d.baked.json
//                        each clip's offsets, from its sidecar and `xbot.motion3d.json` (`motion3d.offsets.ts`)
// `checker-1024.webp`, the ground's, is demo_motion3d's bake's.
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'

const here = import.meta.dirname
const root = path.join(here, '..', '..', '..')
const said = (file: string) => path.relative(root, file)

const node = (args: string[]) =>
  new Promise<string>((done, fail) => execFile(process.execPath, args, (e, stdout, stderr) =>
    e ? fail(new Error(`node ${args.join(' ')} failed:\n${stdout}${stderr}`)) : done(`${stdout}${stderr}`)))

export default async (tools: Tools) => {
  const { items, looks } = tools
  // the arrow
  console.log(await node([path.join(here, 'props.mjs')]))

  // the bow, then the scene's one looks file with its materials
  const built = await items({ sheet: path.join(here, 'demo_archer3d.items.json'), out: path.join(here, 'items') })
  for (const name of Object.keys(built.items)) console.log('wrote', said(path.join(here, 'items', `${name}.glb`)))
  fs.rmSync(path.join(here, 'looks'), { recursive: true, force: true })
  const made = await looks({ materials: built.materials, out: path.join(here, 'main.looks.json'), pictures: path.join(here, 'looks') })
  console.log('wrote', said(path.join(here, 'main.looks.json')), `${made.materials.length} materials`)
  const url = '/games/demo_archer3d/assets/looks/'
  const sceneFile = path.join(here, '..', 'main.scene.json')
  const scene = JSON.parse(fs.readFileSync(sceneFile, 'utf8'))
  const assets: Record<string, { type?: string; url: string; preload?: boolean }> = scene.world.loader.assets
  for (const [asset, a] of Object.entries(assets)) if (a.url.startsWith(url)) delete assets[asset]
  if (made.stack) assets[made.stack.asset] = { type: 'texture', url: `${url}${made.stack.file}`, preload: true }
  fs.writeFileSync(sceneFile, JSON.stringify(scene, null, 2) + '\n')

  // the archer and its clips, then each clip's offsets
  const rig = path.join(here, 'xbot.rig.json')
  await bakeRig(tools, { rig, into: here, merge: false, baked: path.join(here, 'xbot.rig.baked.json') })
  console.log(await node(['--experimental-strip-types', path.join(root, 'plugins', 'motion3d', 'motion3d.offsets.ts'), rig, path.join(here, 'xbot.motion3d.json')]))
}
