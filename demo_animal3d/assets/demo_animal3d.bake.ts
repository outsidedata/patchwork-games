// demo_animal3d's bake, `yarn bake demo_animal3d` (core's `scripts/bake.ts`): every built file the scene's catalogue
// names, written where the catalogue reads it. None of them is committed (the games repo's `.gitignore`).
//   checker.png           the floor's checkerboard, drawn by `checker.mjs`
//   items/<animal>.glb, items/<animal>.item.json
//                         every animal of `demo_animal3d.items.json`, a rigged animal of the library's pro-ng kit
//                         (`animals/rigged/<animal>`), by the bake's `items` tool, each listed in the scene's catalogue
//                         and `world.item3d.items`, an earlier bake's taken out first
//   main.looks.json, looks/
//                         the scene's one looks file and its pictures, by the `looks` tool, of every material the
//                         animals are drawn in, its pictures' stack in the scene's catalogue
//   <animal>.rig.json     each animal's rig: the one clip `demo_animal3d.animals.json` names as its idle, which its
//                         `still` role plays, the clip checked against the item's own clips
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname
const root = path.join(here, '..', '..', '..')
const URL = '/games/demo_animal3d/assets/'
const SCENE = path.join(here, '..', 'main.scene.json')

export default async ({ items, looks }: Tools) => {
  execFileSync(process.execPath, [path.join(here, 'checker.mjs')], { stdio: 'inherit' })

  const built = await items({ sheet: path.join(here, 'demo_animal3d.items.json'), out: path.join(here, 'items') })
  fs.rmSync(path.join(here, 'looks'), { recursive: true, force: true })
  const made = await looks({ materials: built.materials, out: path.join(here, 'main.looks.json'), pictures: path.join(here, 'looks') })
  console.log('wrote', path.relative(root, path.join(here, 'main.looks.json')), `${made.materials.length} materials`)

  const animals: Record<string, { idle: string }> = JSON.parse(fs.readFileSync(path.join(here, 'demo_animal3d.animals.json'), 'utf8'))
  for (const [animal, { idle }] of Object.entries(animals)) {
    const side = built.items[animal]
    if (!side) throw new Error(`demo_animal3d's bake: demo_animal3d.animals.json names ${animal}, which demo_animal3d.items.json has not`)
    const clips = side.clips.things[0].clips as Record<string, unknown>
    if (!clips[idle]) throw new Error(`demo_animal3d's bake: ${animal}'s idle ${idle} is not one of its clips: ${Object.keys(clips).join(', ')}`)
    const rig = { clips: { [idle]: { loop: true, stance: 'land' } }, roles: { still: 'idle' }, stances: { land: { idle } } }
    fs.writeFileSync(path.join(here, `${animal}.rig.json`), JSON.stringify(rig, null, 2) + '\n')
  }

  const scene = JSON.parse(fs.readFileSync(SCENE, 'utf8'))
  const assets: Record<string, { url: string }> = scene.world.loader.assets
  for (const [asset, a] of Object.entries(assets)) if (a.url.startsWith(`${URL}items/`) || a.url.startsWith(`${URL}looks/`)) delete assets[asset]
  scene.world.item3d = { ...scene.world.item3d, items: {} }
  for (const item of Object.keys(built.items)) {
    assets[`${item}-glb`] = { type: 'binary', url: `${URL}items/${item}.glb`, preload: true } as never
    assets[`${item}-item`] = { type: 'json', url: `${URL}items/${item}.item.json`, preload: true } as never
    scene.world.item3d.items[item] = { glb: `${item}-glb`, file: `${item}-item` }
  }
  if (made.stack) assets[made.stack.asset] = { type: 'texture', url: `${URL}looks/${made.stack.file}`, preload: true } as never
  fs.writeFileSync(SCENE, JSON.stringify(scene, null, 2) + '\n')
  console.log('wrote', path.relative(root, SCENE), `${Object.keys(built.items).length} items`)
}
