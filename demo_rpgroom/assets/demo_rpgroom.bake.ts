// demo_rpgroom's bake, `yarn bake demo_rpgroom` (core's `scripts/bake.ts`): the arena's two enemy bodies, the
// gunfighter's gun and the archer's bow and arrow. Everything else the game draws is copied from demo_rpg3d, whose own bake makes it.
//   arena/zombie.glb, arena/barrow_king.glb
//                 the bodies `arena/zombie.rig.json` names, each with every clip of that rig baked onto it by anim's
//                 export: the room's zombie clips, and demo_fight3d's falls and gettings up, for a knockdown. The
//                 table it measures is written back into the rig.
//   arena/items/<item>.glb, arena/items/<item>.item.json
//                 every item of `arena/items.json`, kit items of the library's pro-ng, by the bake's `items` tool
//                 (`scripts/items.ts`): the Glock 17, the spent 9 mm case its port throws and its magazine, and
//                 the compound bow
//   pistol.glb, bow.glb
//                 what the gunfighter and the archer hold on the class screen, demo_motion3d's, copied
//   arrow.glb     the archer's arrow, demo_archer3d's, made by its `props.mjs` and copied
//   arena/arena.looks.json, arena/looks/
//                 the arena's looks file and its pictures, by the bake's `looks` tool: every material the items are
//                 drawn in; its pictures' stack listed in the arena's catalogue (`arena.scene.json`), the entries of
//                 an earlier bake taken out first
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'

const here = import.meta.dirname
const root = path.join(here, '..', '..', '..')
const arena = path.join(here, 'arena')
const SCENE = 'arena.scene.json'

export default async (tools: Tools) => {
  const { items, looks } = tools
  await bakeRig(tools, { rig: path.join(arena, 'zombie.rig.json'), into: arena, merge: true })

  fs.copyFileSync(path.join(here, '..', '..', 'demo_motion3d', 'assets', 'pistol.glb'), path.join(here, 'pistol.glb'))
  console.log('wrote', path.relative(root, path.join(here, 'pistol.glb')))
  fs.copyFileSync(path.join(here, '..', '..', 'demo_motion3d', 'assets', 'bow.glb'), path.join(here, 'bow.glb'))
  console.log('wrote', path.relative(root, path.join(here, 'bow.glb')))

  console.log(execFileSync(process.execPath, [path.join(root, 'games', 'demo_archer3d', 'assets', 'props.mjs')]).toString())
  fs.copyFileSync(path.join(here, '..', '..', 'demo_archer3d', 'assets', 'arrow.glb'), path.join(here, 'arrow.glb'))
  console.log('wrote', path.relative(root, path.join(here, 'arrow.glb')))

  // the items, then the arena's looks file of their materials
  const built = await items({ sheet: path.join(arena, 'items.json'), out: path.join(arena, 'items') })
  for (const name of Object.keys(built.items)) console.log('wrote', path.relative(root, path.join(arena, 'items', `${name}.glb`)))
  fs.rmSync(path.join(arena, 'looks'), { recursive: true, force: true })
  const made = await looks({ materials: built.materials, out: path.join(arena, 'arena.looks.json'), pictures: path.join(arena, 'looks') })
  console.log('wrote', path.relative(root, path.join(arena, 'arena.looks.json')), `${made.materials.length} materials`)

  // the pictures' stack in the arena's catalogue, the entries of an earlier bake taken out first
  const url = '/games/demo_rpgroom/assets/arena/looks/'
  const sceneFile = path.join(here, '..', SCENE)
  const scene = JSON.parse(fs.readFileSync(sceneFile, 'utf8'))
  const assets: Record<string, { url: string }> = scene.world.loader.assets
  for (const [asset, a] of Object.entries(assets)) if (a.url.startsWith(url)) delete assets[asset]
  if (made.stack) assets[made.stack.asset] = { type: 'texture', url: `${url}${made.stack.file}`, preload: true } as { url: string }
  fs.writeFileSync(sceneFile, JSON.stringify(scene, null, 2) + '\n')
  console.log('wrote', path.relative(root, sceneFile), `its catalogue's ${made.stack ? 1 : 0} stack of ${made.pictures.length} pictures`)
}
