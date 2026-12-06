// demo_plants3d's bake, `yarn bake demo_plants3d` (core's `scripts/bake.ts`); `yarn bake demo_plants3d <scene>` bakes
// that scene's place alone (`conservatory`, `shop`) and nothing else.
//   conservatory/conservatory.art.*, shop/plant_shop.art.*
//                        the two places, the library's stronghold solvers `conservatory` and `plant_shop`, each built
//                        by world3d's `bakePlace` (`plugins/world3d/world3d.bake.ts`) and named in its scene's
//                        catalogue and `world.world3d.place`. Neither has people, so the game has no verbs table.
//   castle_walker.glb    the body the player walks as in both places, with the clips of `player.rig.json`, baked by
//                        anim's `bakeRig` (`plugins/anim/anim.bake.ts`), which writes the table it measured back into
//                        the rig
// For each scene the manager names whose `world` has `plants3d`, the pages plants3d draws that scene's cards from,
// packed by the bake's `plants` tool from the plant sheet `plants.json`, for every plant in the sheet, at
// `world.plants3d.bake`'s page size and gutter, into `plants/` as `<scene>.atlas.json` and `<scene>.pages.ktx2`, which
// the scene's catalogue names. And for each such scene whose `world` has `item3d`, the items it draws:
//   items/<item>.glb, items/<item>.item.json
//                        every item of `demo_plants3d.items.json`, kit items of the library's pro-ng, by the bake's
//                        `items` tool (`scripts/items.ts`), each written into the scene's catalogue as
//                        `<item>-glb` and `<item>-item` and into `world.item3d.items`
//   <scene>.looks.json, looks/
//                        a scene with no place: its one looks file and its pictures, by the bake's `looks` tool, every
//                        material the items are drawn in; its pictures' stack in the scene's catalogue, the entries
//                        of an earlier bake taken out first
//   <folder>/<place>.looks.json, <folder>/looks/
//                        a scene with a place: the place's own looks file made again by the `looks` tool with the
//                        place's materials first, in the order its vertices count them, each as the library's
//                        pro-ng/materials table holds it, and then every material of the items the place has not got,
//                        so the scene's one looks file draws both; its stack in the scene's catalogue. A place baked
//                        alone (`yarn bake demo_plants3d <scene>`) has its own looks file only, until the whole bake
// Change the items sheet, a kind, a material or a look in the library and bake again.
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'
import { pathToFileURL } from 'node:url'
import { bakePlace, type Place } from '#plugins/world3d/world3d.bake.ts'
import { listStack } from '#plugins/supershader3d/supershader3d.bake.ts'

const here = import.meta.dirname
const read = (file: string) => JSON.parse(fs.readFileSync(path.join(here, '..', file), 'utf8'))
const rig = path.join(here, 'player.rig.json')
const game = { assets: here, url: '/games/demo_plants3d/assets/' }
export const PLACES: Place[] = [
  { stronghold: 'conservatory', folder: 'conservatory', scene: 'conservatory.scene.json', field: 'conservatory/conservatory.field.json', overrides: 'conservatory/conservatory.overrides.json' },
  { stronghold: 'plant_shop', folder: 'shop', scene: 'shop.scene.json', field: 'shop/shop.field.json', overrides: 'shop/shop.overrides.json' },
]
const chosen = process.argv[3]
const placed = chosen ? PLACES.filter(place => place.scene === `${chosen}.scene.json`) : PLACES
if (chosen && !placed.length) throw new Error(`demo_plants3d's bake: no place is baked for the scene ${chosen}; the scenes with places are ${PLACES.map(place => place.scene.replace('.scene.json', '')).join(', ')}`)

export default async (tools: Tools) => {
  for (const place of placed) await bakePlace(place, tools, game)
  if (chosen) return
  await bakeRig(tools, { rig, into: here, merge: true })
  const { plants, items, looks, library } = tools
  const scenes = read('demo_plants3d.scene.json').prefabs.scenemanager.scenes as Record<string, { file: string }>
  for (const [name, { file }] of Object.entries(scenes)) {
    const scene = read(file)
    if (!scene.world?.plants3d) continue
    const all = Object.keys(read('assets/plants.json').plants)
    const atlas = await plants({ sheet: path.join(here, 'plants.json'), plants: all, ...scene.world.plants3d.bake, out: path.join(here, 'plants'), name })
    console.log(`${name}: ${all.length} plants on ${atlas.pages} pages of ${atlas.page}`)
    if (!scene.world.item3d) continue

    const built = await items({ sheet: path.join(here, 'demo_plants3d.items.json'), out: path.join(here, 'items') })
    // the scene's catalogue and world.item3d.items, the entries of an earlier bake taken out first
    const url = game.url
    const assets: Record<string, Record<string, unknown>> = scene.world.loader.assets
    for (const [asset, a] of Object.entries(assets)) if (String(a.url).startsWith(`${url}items/`) || String(a.url).startsWith(`${url}looks/${name}/`)) delete assets[asset]
    scene.world.item3d.items = {}
    for (const item of Object.keys(built.items)) {
      assets[`${item}-glb`] = { type: 'binary', url: `${url}items/${item}.glb`, preload: true }
      assets[`${item}-item`] = { type: 'json', url: `${url}items/${item}.item.json`, preload: true }
      scene.world.item3d.items[item] = { glb: `${item}-glb`, file: `${item}-item` }
    }
    if (scene.world.world3d) {
      // the place's looks file, with the items' materials after its own
      const place = PLACES.find(p => p.scene === file)!
      const name: string = scene.world.world3d.place
      const into = path.join(here, place.folder)
      const own: string[] = JSON.parse(fs.readFileSync(path.join(into, `${name}.looks.json`), 'utf8')).materials.map((m: { name: string }) => m.name)
      const { loadMaterials } = await import(pathToFileURL(path.join(library, 'pro-ng', 'materials.mjs')).href) as { loadMaterials: () => Record<string, any> }
      const table = loadMaterials()
      const materials: Record<string, any> = {}
      for (const m of own) {
        const it = table[m]
        if (!it) throw new Error(`demo_plants3d's bake: ${name} is drawn in the material ${m}, which no sheet of the library's pro-ng/materials holds`)
        materials[m] = { look: it.look, settings: it.settings, colour: it.colour }
      }
      for (const [m, it] of Object.entries(built.materials)) materials[m] ??= it
      const made = await looks({ materials, out: path.join(into, `${name}.looks.json`), pictures: path.join(into, 'looks') })
      listStack(assets as Record<string, { url: string }>, `${url}${place.folder}/looks/`, made)
      console.log(`${name}: ${own.length} materials of its own and ${Object.keys(materials).length - own.length} of its items`)
    } else {
      const pictures = path.join(here, 'looks', name)
      fs.rmSync(pictures, { recursive: true, force: true })
      const made = await looks({ materials: built.materials, out: path.join(here, `${name}.looks.json`), pictures })
      assets[`${name}_looks`] = { type: 'json', url: `${url}${name}.looks.json`, preload: true }
      scene.world.supershader3d.looks = `${name}_looks`
      if (made.stack) assets[made.stack.asset] = { type: 'texture', url: `${url}looks/${name}/${made.stack.file}`, preload: true }
      console.log(`${name}: ${Object.keys(built.items).length} items, ${made.materials.length} materials`)
    }
    fs.writeFileSync(path.join(here, '..', file), JSON.stringify(scene, null, 2) + '\n')
  }
}
