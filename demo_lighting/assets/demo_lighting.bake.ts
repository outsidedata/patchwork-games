// demo_lighting's bake, `yarn bake demo_lighting` (core's `scripts/bake.ts`): the one place of the game, the library's
// stronghold solver `lightlab`, built by stronghold's build and pro-ng's steps on core's Blender and written into
// `assets/lightlab/` as world3d's place `lightlab.art` (`plugins/world3d/world3d.bake.ts`, `bakePlaces`), its light
// maps with it (the overrides file's `w3d_world.lightmap`); the scene's lines that follow from the place are written
// into `lightlab.scene.json`. Before it, the light lab's animals and bugs, each a kit item of the library's pro-ng
// (`demo_lighting.items.json`), into `assets/items/`, and each animal's clips measured (`demo_lighting.measure.json`,
// animal3d's bake). After it, the people's bodies, castle_walker (the player, drawn by anim) and castle_woman, with
// every clip of `player.rig.json`, by anim's `bakeRig`. `demo_lighting.animals.json` and `demo_lighting.bugs.json` are
// the game's animals and bugs tables, which world3d's bake lays on the place's animals and bugs files, and
// `demo_lighting.decals.json` maps each picture the sun room hangs (`foo`, `bar`) to its file in `decals/`.
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'
import { measured, type Measure } from '#plugins/animal3d/animal3d.bake.ts'
import { bakePlaces, type Place } from '#plugins/world3d/world3d.bake.ts'

const here = import.meta.dirname
// the rig anim bakes the people's bodies from and plays by, and the bake of it is anim's (`plugins/anim/anim.bake.ts`)
const rig = path.join(here, 'player.rig.json')
// The place baked: the light lab, its overrides the player's start and the light maps.
export const PLACES: Place[] = [
  { stronghold: 'lightlab', folder: 'lightlab', scene: 'lightlab.scene.json', field: 'lightlab/lightlab.field.json', overrides: 'lightlab/lightlab.overrides.json' },
]
export const GAME = {
  assets: here, url: '/games/demo_lighting/assets/', verbs: path.join(here, 'demo_lighting.verbs.json'), rig,
  animals: path.join(here, 'demo_lighting.animals.json'), bugs: path.join(here, 'demo_lighting.bugs.json'),
  decals: path.join(here, 'demo_lighting.decals.json'),
}
// the scene whose place draws the items, and the folder they are written into (under this one)
const ITEMS = { scene: 'lightlab.scene.json', folder: 'items', sheet: 'demo_lighting.items.json', measure: 'demo_lighting.measure.json' }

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
    if (!side) throw new Error(`demo_lighting's bake: ${ITEMS.measure} names the item ${item}, which ${ITEMS.sheet} has not`)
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
