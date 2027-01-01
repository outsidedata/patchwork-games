// demo_world3d's bake, `yarn bake demo_world3d` (core's `scripts/bake.ts`): every file main's catalogue names
// but the definitions, written beside this file. Each place's files and its pictures are made by the library's
// pro-ng in one build (`pro-ng/build.mjs`: the textures, the cut, the pack and the ways), run on core's Blender, and
// copied in. Each place is world3d's (`plugins/world3d/world3d.sim.ts`): the bake writes the scene's
// `world.world3d.place` and an entry of its catalogue for each of world3d's parts, `<place>.<part>`, every one
// `preload`ed, in place of the entries of an earlier bake. The light lab's files, in `lightlab/`:
//   lightlab.art.<n>.glb, one for each room, `n` its area's number: the light lab is baked in pieces (its root's
//                 `w3d_pieces`, plugins/world3d/README.md, A place in pieces)
//                 the library's stronghold solver `lightlab` built into a pro-ng scene, each building cut into
//                 one solid in Blender (`pro-ng/procedural.py`): the solids, each face in the material its building's
//                 `material` names for its side, the roofs' coverings, the timber and the kit, each vertex its
//                 material's number and what its look reads, and on its node `pro-ng` the course table's rows and
//                 how its attributes make the shader's inputs,
//                 compressed by `pro-ng/pack.mjs`, drawn by world3d through supershader3d. A kit thing
//                 that moves skins the mesh `kit`: its joints and weights, the skin's bones
//                 under the node `kit bones`, an animation `<thing> <clip>` for each clip of bones, morph targets for
//                 each clip of poses
//   lightlab.art.clips.json
//                 each moving kit thing's clips as its kind wrote them (about, how, start, loop, seconds, and the
//                 glTF animation or the poses it plays), which procedural.py writes beside the glb and world3d
//                 plays (its `clip`)
//   lightlab.art.effects.json
//                 the particle3d effects that burn in the town, `{ spawns: [{ effect, at, dir }] }`, which world3d
//                 emits; `effects.json` lists the file, so particle3d holds its effects
//   lightlab.art.looks.json, looks/<file>.webp, looks/lightlab.art.pictures.ktx2
//                 the town's one shader, supershader3d's file, and the pictures it reads, which pack.mjs writes
//                 beside the glb (`pro-ng/look_bake.mjs`) from the library's looks and `pro-ng/materials.json`: every
//                 material the town draws, its settings then moved out of uniforms into supershader3d's settings
//                 table and its pictures made one KTX2 array, its `stack`, by supershader3d's `bakeLooks`
//                 (`plugins/supershader3d/supershader3d.bake.ts`). The stack alone is listed in main's catalogue
//                 (`main.scene.json`), as `lightlab.art_pictures`, by its `listStack`, the entries of an earlier bake's
//                 pictures and stack taken out first; supershader3d binds it and never asks for the pictures one by one.
//   lightlab.art.shapes3d.json
//                 what a walker stands on and bumps into, shapes3d's shapes file, which procedural.py writes beside the
//                 glb (`pro-ng/shapes.py`): `kinds`, every kind's shape, and `shapes`, each one's `kind`, `pos` and `yaw`
//   lightlab.art.nav.json
//                 the town's ways, nav3d's graph of shapes, from its files' metadata (`pro-ng/town_nav.py`, no Blender)
//   lightlab.art.crowd.json
//                 the place's people, which town_nav.py writes beside the nav graph: `verbs` (`{id, type}`),
//                 `activities` (`{id, verbs}`), `landmarks` (`{<whole name>: {at, yaw, activities}}`) and `people`
//                 (`{person, chains, activities?}`); the bake adds each verb's `clips` and each person's `model` from
//                 demo_world3d.verbs.json, the names player.rig.json gives the clips and the bodies
//   lightlab.art.cast.json, lightlab.art.cast.rig.json, lightlab/<body>.glb
//                 who the solver casts its people as, the rig file world3d's bake makes of the bodies used, on
//                 player.rig.json's clips, and each body baked (plugins/world3d/README.md, The cast)
//   lightlab.art.pictures.json, lightlab.art.decals.json
//                 the posters the sun room hangs on its back wall, each named by a word (`foo`, `bar`), as decal3d's
//                 marks and looks; demo_world3d.decals.json maps each word to its picture in decals/, which the catalogue
//                 names `picture-<word>`
//   lightlab.art.terrain3d_layers.json
//                 terrain3d's painted layer that flattens the ground under the whole town to 0, one flatten stroke,
//                 which procedural.py writes beside the glb; for a place laid on the land (`at`, below), what its
//                 solver cut into the land instead: its streets benched, its pads flattened, its ways painted
//   <place>.refusals.json
//                 a stronghold place's refusals, `[{ path, reason }]`: everything its run refused, each with the path
//                 of names from the top solver down to the one that said it (stronghold's build.mjs)
//   lightlab.art.hollows.json
//                 the boxes lod3d draws no grass, trees or stones in: one round each building standing at elevation 0,
//                 which procedural.py writes beside the glb, handed to lod3d by world3d (`world3d.lod3d.ts`)
//   lightlab.art.lod3d.json, lod3d/<item>.glb, lod3d/<item>.item.json
//                 the trees and shrubs round the lab: the solver's own LOD3D settings (`lightlab.lod3d.json`), copied, and
//                 the kit items they name, built; world3d lays them under the scene
//   lightlab.field.json
//                 terrain3d's field, written by hand but for its `layers`, which the bake sets to the place's layer
//   ground/grass-color-2048.webp, ground/grass-normal-2048.webp
//                 the ground's grass, cut by core's bake from `cc0-textures.json` before this file runs
// Change the town, a material or a look in the library and bake again.
//   castle_walker.glb, castle_woman.glb
//                 the people: the player, castle_walker, drawn by anim, and every person,
//                 castle_woman, drawn by crowd3d, each with every clip of `player.rig.json` (idle, walk, run,
//                 jump, the torch stance's tcidle, tcwalk, tcrun, tcjump, and every clip the crowd files' verbs play)
//                 baked onto it by anim's bake (`bakeRig`, `plugins/anim/anim.bake.ts`, which runs
//                 `plugins/anim/anim.bake.ts`). crowd3d plays idle, walk and run; anim plays by the table
//                 the export measures on castle_walker, the rig's first body, which `bakeRig` writes back into the rig.
//                 The crowd files' verbs and people are checked against the rig by anim's `playable` and `drawable`.
// The rig's clips are read from ~/troupe-collection, its bodies from the paths its `bodies` give.
//   items/<item>.glb, items/<item>.item.json
//                 the light lab's animals and bugs, each a kit item of the library's pro-ng, every item of
//                 `demo_world3d.items.json` (the brown bear, `animals/rigged/brown_bear`, and each bug in each state it
//                 is drawn in, `kit/bugs/`), by the bake's `items` tool, before the light lab is baked: the scene
//                 `main.scene.json` names each as `<item>-glb` and `<item>-item` in its catalogue and in
//                 `world.item3d.items`, an earlier bake's taken out first, and the light lab's one looks file draws their
//                 materials after its own (its place's `materials`).
//   items/<item>.table.json
//                 for each item of `demo_world3d.measure.json`, anim's `table` for every clip of it, measured off its
//                 glb by animal3d's bake (`plugins/animal3d/animal3d.bake.ts`), which the item's anim kind names as its
//                 `measured`, `<item>-table` in the scene's catalogue
//   demo_world3d.animals.json, demo_world3d.bugs.json
//                 the game's animals table (each animal verb's clips, each animal's item) and bugs table (each bug's
//                 bugs of the sheet `bugs.json`), which world3d's bake lays on the light lab's animals and bugs files.
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'
import { measured, type Measure } from '#plugins/animal3d/animal3d.bake.ts'
import { bakePlaces, type Place } from '#plugins/world3d/world3d.bake.ts'

const here = import.meta.dirname
// the rig anim bakes the people's bodies from and plays by, and the bake of it is anim's (`plugins/anim/anim.bake.ts`)
const rig = path.join(here, 'player.rig.json')
// The places baked, each made into a scene of the game: a scene of the library's pro-ng/scenes (`pro`, without its
// `.json`) built by pro-ng's build, or a stronghold solver's run (`stronghold`, the solver's key) built by stronghold's
// (`stronghold/build.mjs`: the run, compiled into a pro-ng scene, then pro-ng's steps); its files written into
// `folder` (under this one), its pictures into `folder/looks/`, listed in the catalogue of the game's scene file
// `scene`, and its flatten laid into the field `field` (under this folder). A stronghold place with `at` is laid on
// the land of its field: its solver is handed the field, its own earlier layers taken out, and the point [x, z] on it
// its (0, 0) stands at (its asks' `ground`, the library's stronghold/src/lib/util/ground.mjs, which makes the land
// with core's own terrain3d, `PATCHWORK_CORE`), and the layer it hands back, what it cut into the land, is the place's
// painted layer in place of one flatten under the whole place. A stronghold place's `overrides` (under this folder) is
// its override strings, `{ "<key chain>": value }`, handed to its solver in its asks: each one either resolves on
// what the solvers placed or is refused in the run, by its key chain. World3d's `bakePlaces` (`plugins/world3d/world3d.bake.ts`) bakes them, each
// by its `bakePlace`, with the game's `GAME`: this folder, its url, the verbs table and the rig.
// `yarn bake demo_world3d <scene>` bakes that scene's place alone (its scene file's name: `main`), and not the bodies; `yarn bake demo_world3d` bakes every place and the bodies.
// `lightlab.bake.ts` beside this file bakes the light lab alone, run by hand, with nothing else of the game's bake.
export const PLACES: Place[] = [
  { stronghold: 'lightlab', folder: 'lightlab', scene: 'main.scene.json', field: 'lightlab/lightlab.field.json', overrides: 'lightlab/lightlab.overrides.json' },
]
export const GAME = {
  assets: here, url: '/games/demo_world3d/assets/', verbs: path.join(here, 'demo_world3d.verbs.json'), rig,
  animals: path.join(here, 'demo_world3d.animals.json'), bugs: path.join(here, 'demo_world3d.bugs.json'),
  decals: path.join(here, 'demo_world3d.decals.json'),
}
// the scene whose place draws the items, and the folder they are written into (under this one)
const ITEMS = { scene: 'main.scene.json', folder: 'items', sheet: 'demo_world3d.items.json', measure: 'demo_world3d.measure.json' }

// The items built and named in their scene, and its place handed their materials (the header's items).
export async function bakeItems(tools: Tools) {
  const built = await tools.items({ sheet: path.join(here, ITEMS.sheet), out: path.join(here, ITEMS.folder) })
  const url = `${GAME.url}${ITEMS.folder}/`
  const sceneFile = path.join(here, '..', ITEMS.scene)
  const scene = JSON.parse(fs.readFileSync(sceneFile, 'utf8'))
  const assets: Record<string, { url: string }> = scene.world.loader.assets
  for (const [asset, a] of Object.entries(assets)) if (a.url.startsWith(url)) delete assets[asset]
  scene.world.item3d = { ...scene.world.item3d, items: {} }
  for (const item of Object.keys(built.items)) {
    assets[`${item}-glb`] = { type: 'binary', url: `${url}${item}.glb`, preload: true } as never
    assets[`${item}-item`] = { type: 'json', url: `${url}${item}.item.json`, preload: true } as never
    scene.world.item3d.items[item] = { glb: `${item}-glb`, file: `${item}-item` }
  }
  const measure: Record<string, Measure> = JSON.parse(fs.readFileSync(path.join(here, ITEMS.measure), 'utf8'))
  for (const [item, m] of Object.entries(measure)) {
    const side = built.items[item]
    if (!side) throw new Error(`demo_world3d's bake: ${ITEMS.measure} names the item ${item}, which ${ITEMS.sheet} has not`)
    const table = await measured(item, path.join(here, ITEMS.folder, `${item}.glb`), side.clips.things[0].clips, m)
    fs.writeFileSync(path.join(here, ITEMS.folder, `${item}.table.json`), JSON.stringify({ table }, null, 1) + '\n')
    assets[`${item}-table`] = { type: 'json', url: `${url}${item}.table.json`, preload: true } as never
    console.log(`${item}: ${Object.keys(table).length} clips measured`)
  }
  fs.writeFileSync(sceneFile, JSON.stringify(scene, null, 2) + '\n')
  for (const place of PLACES) if (place.scene === ITEMS.scene) place.materials = built.materials
  console.log(`${ITEMS.scene}: ${Object.keys(built.items).length} items`)
}
const chosen = process.argv[3]

export default async (tools: Tools) => {
  if (chosen === undefined || `${chosen}.scene.json` === ITEMS.scene) await bakeItems(tools)
  await bakePlaces(tools, GAME, PLACES, chosen)
  await bakeRig(tools, { rig, into: here, merge: true })
}
