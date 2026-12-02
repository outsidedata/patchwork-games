// demo_plants3d's bake, `yarn bake demo_plants3d` (core's `scripts/bake.ts`): for each scene the manager names whose
// `world` has `plants3d`, the pages plants3d draws that scene's cards from, packed by the bake's `plants` tool from the
// plant sheet `plants.json`, for every plant in the sheet, at `world.plants3d.bake`'s page size and gutter, into
// `plants/` as `<scene>.atlas.json` and `<scene>.pages.ktx2`, which the scene's catalogue names. And for each such
// scene whose `world` has `item3d`, the badges plants3d hangs over its plants (`world.plants3d.badges`):
//   items/<item>.glb, items/<item>.item.json
//                        every item of `demo_plants3d.items.json`, kit items of the library's pro-ng, by the bake's
//                        `items` tool (`scripts/items.ts`), each written into the scene's catalogue as
//                        `<item>-glb` and `<item>-item` and into `world.item3d.items`
//   <scene>.looks.json, looks/
//                        the scene's one looks file and its pictures, by the bake's `looks` tool: every material
//                        the items are drawn in; its pictures' stack in the scene's catalogue, the entries of an
//                        earlier bake taken out first
// Change the items sheet, a kind, a material or a look in the library and bake again.
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname
const read = (file: string) => JSON.parse(fs.readFileSync(path.join(here, '..', file), 'utf8'))

export default async ({ plants, items, looks }: Tools) => {
  const scenes = read('demo_plants3d.scene.json').prefabs.scenemanager.scenes as Record<string, { file: string }>
  for (const [name, { file }] of Object.entries(scenes)) {
    const scene = read(file)
    if (!scene.world?.plants3d) continue
    const all = Object.keys(read('assets/plants.json').plants)
    const atlas = await plants({ sheet: path.join(here, 'plants.json'), plants: all, ...scene.world.plants3d.bake, out: path.join(here, 'plants'), name })
    console.log(`${name}: ${all.length} plants on ${atlas.pages} pages of ${atlas.page}`)
    if (!scene.world.item3d) continue

    const built = await items({ sheet: path.join(here, 'demo_plants3d.items.json'), out: path.join(here, 'items') })
    const pictures = path.join(here, 'looks', name)
    fs.rmSync(pictures, { recursive: true, force: true })
    const made = await looks({ materials: built.materials, out: path.join(here, `${name}.looks.json`), pictures })
    console.log(`${name}: ${Object.keys(built.items).length} badges, ${made.materials.length} materials`)
    // the scene's catalogue and world.item3d.items, the entries of an earlier bake taken out first
    const url = '/games/demo_plants3d/assets/'
    const assets: Record<string, Record<string, unknown>> = scene.world.loader.assets
    for (const [asset, a] of Object.entries(assets)) if (String(a.url).startsWith(`${url}items/`) || String(a.url).startsWith(`${url}looks/${name}/`)) delete assets[asset]
    scene.world.item3d.items = {}
    for (const item of Object.keys(built.items)) {
      assets[`${item}-glb`] = { type: 'binary', url: `${url}items/${item}.glb`, preload: true }
      assets[`${item}-item`] = { type: 'json', url: `${url}items/${item}.item.json`, preload: true }
      scene.world.item3d.items[item] = { glb: `${item}-glb`, file: `${item}-item` }
    }
    assets[`${name}_looks`] = { type: 'json', url: `${url}${name}.looks.json`, preload: true }
    scene.world.supershader3d.looks = `${name}_looks`
    if (made.stack) assets[made.stack.asset] = { type: 'texture', url: `${url}looks/${name}/${made.stack.file}`, preload: true }
    fs.writeFileSync(path.join(here, '..', file), JSON.stringify(scene, null, 2) + '\n')
  }
}
