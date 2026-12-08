// demo_bugs3d's bake, `yarn bake demo_bugs3d` (core's `scripts/bake.ts`): every bug the game draws is a kit item of the
// library's pro-ng (`kit/bugs/`), one item for each species in each state it is drawn in, as the bug sheet names them
// (`bugs.json`, each hero bug's and each swarm species' `items`):
//   items/<item>.glb, items/<item>.item.json
//                        every item of `demo_bugs3d.items.json`, by the bake's `items` tool (`scripts/items.ts`)
//   bugs.looks.json, looks/
//                        the one looks file of every scene and its pictures (the wings' pictures among them), by the
//                        bake's `looks` tool: every material the items are drawn in
// and into each scene the manager names whose `world` has `item3d`: each item as `<item>-glb` and `<item>-item` in its
// catalogue and in `world.item3d.items`, the looks file as `bugs_looks` and in `world.supershader3d.looks`, and the
// pictures' stack, the entries of an earlier bake taken out first. Change the sheet, a kind, a material or a look in
// the library and bake again.
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakePlace, type Place } from '#plugins/world3d/world3d.bake.ts'

const here = import.meta.dirname
const read = (file: string) => JSON.parse(fs.readFileSync(path.join(here, '..', file), 'utf8'))

const game = { assets: here, url: '/games/demo_bugs3d/assets/' }

export default async (tools: Tools) => {
  const { items, looks } = tools
  const sheet = path.join(here, 'demo_bugs3d.items.json')
  const built = await items({ sheet, out: path.join(here, 'items') })
  const pictures = path.join(here, 'looks')
  fs.rmSync(pictures, { recursive: true, force: true })
  const made = await looks({ materials: built.materials, out: path.join(here, 'bugs.looks.json'), pictures, picture: JSON.parse(fs.readFileSync(sheet, 'utf8')).picture })
  console.log(`${Object.keys(built.items).length} bugs, ${made.materials.length} materials`)
  const url = '/games/demo_bugs3d/assets/'
  const scenes = read('demo_bugs3d.scene.json').prefabs.scenemanager.scenes as Record<string, { file: string }>
  for (const [name, { file }] of Object.entries(scenes)) {
    const scene = read(file)
    if (!scene.world?.item3d) continue
    const assets: Record<string, Record<string, unknown>> = scene.world.loader.assets
    for (const [asset, a] of Object.entries(assets)) if (String(a.url).startsWith(`${url}items/`) || String(a.url).startsWith(`${url}looks/`) || asset === 'bugs_looks') delete assets[asset]
    scene.world.item3d.items = {}
    for (const item of Object.keys(built.items)) {
      assets[`${item}-glb`] = { type: 'binary', url: `${url}items/${item}.glb`, preload: true }
      assets[`${item}-item`] = { type: 'json', url: `${url}items/${item}.item.json`, preload: true }
      scene.world.item3d.items[item] = { glb: `${item}-glb`, file: `${item}-item` }
    }
    if (!scene.world.world3d) {
      assets.bugs_looks = { type: 'json', url: `${url}bugs.looks.json`, preload: true }
      scene.world.supershader3d.looks = 'bugs_looks'
      if (made.stack) assets[made.stack.asset] = { type: 'texture', url: `${url}looks/${made.stack.file}`, preload: true }
    }
    fs.writeFileSync(path.join(here, '..', file), JSON.stringify(scene, null, 2) + '\n')
    console.log(`${name}: ${Object.keys(built.items).length} items`)
  }
  // the conservatory, which main, ants and bees stand in, its looks file holding the items' materials after its own
  const place: Place = { stronghold: 'conservatory', folder: 'conservatory', scene: 'main.scene.json', scenes: ['ants.scene.json', 'bees.scene.json'], materials: built.materials }
  await bakePlace(place, tools, game)
}
