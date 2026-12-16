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
//   <animal>.verbs.json   every verb the animal has a clip for, each measured (`measured`, animal3d's `table` row):
//                         the pace of a verb is its `forward` over its `dur`. The clips are named by the library's verbs,
//                         the same on every animal, so no animal's own clip name is written anywhere
//   items/<animal>.table.json
//                         the same measured verbs as `{ table }`, the measured table animal3d's `animal_item` body plays
//                         the main scene's animals by (the definition's `measure`), `<animal>-table` in the catalogue,
//                         as demo_world3d's bake writes its items' tables
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import * as THREE from 'three'
import { measured, type Measure } from '#plugins/animal3d/animal3d.bake.ts'
import { unpack } from '#plugins/supershader3d/supershader3d.glb.ts'
import { bakePlaces, type Place } from '#plugins/world3d/world3d.bake.ts'

const here = import.meta.dirname
const root = path.join(here, '..', '..', '..')
const URL = '/games/demo_animal3d/assets/'
const SCENE = path.join(here, '..', 'main.scene.json')

// Every animal's measured verbs, on the bones `demo_animal3d.measure.json` names for it.
// The bones animal3d's measure needs for an animal `demo_animal3d.measure.json` has none for, read off its glb at rest:
// `front` its head, `back` its pelvis or hips, `feet` the lowest bone in each corner round the hips (left or right,
// ahead or behind) within the lowest 15% of its height, `planted` 2% of its height. Written into the file, where it
// stays as it is from then on and can be changed by hand.
const NOT_A_FOOT = /^(bones|rootnode_0|rl_boneroot|n_all|locator|reference|root|rootmotion)$|tail|jaw|tongue|ear|wing|fin|belly|xtra|flipper|twist|nub|end$/i
async function bonesOf(animal: string): Promise<Measure> {
  const u = await unpack(new Uint8Array(fs.readFileSync(path.join(here, 'items', `${animal}.glb`))))
  const bones = u.skin?.bones
  if (!bones) throw new Error(`demo_animal3d's bake: the item ${animal} has no skin`)
  const world: THREE.Matrix4[] = []
  for (const b of bones) {
    const local = new THREE.Matrix4().compose(new THREE.Vector3(...b.translation), new THREE.Quaternion(...b.rotation), new THREE.Vector3(...b.scale))
    world.push(b.parent < 0 ? local : world[b.parent].clone().multiply(local))
  }
  const at = world.map(w => new THREE.Vector3().setFromMatrixPosition(w))
  const names = bones.map(b => b.name.replace(/^\S+ /, ''))
  const body = names.map((_, i) => i).filter(i => !NOT_A_FOOT.test(names[i]))
  const low = Math.min(...body.map(i => at[i].y)), tall = Math.max(...body.map(i => at[i].y)) - low
  const named = (re: RegExp) => names.findIndex(n => re.test(n) && !/twist|end|nub|null|target|ik|pole|roll|nose|neck/i.test(n))
  const front = named(/head/i), back = named(/pelvis|hips?$/i)
  if (front < 0 || back < 0) throw new Error(`demo_animal3d's bake: ${animal} has no bone named head, pelvis or hips; name its front and back in demo_animal3d.measure.json. Its bones: ${names.join(', ')}`)
  const ahead = new THREE.Vector3(at[front].x - at[back].x, 0, at[front].z - at[back].z).normalize()
  const left = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), ahead)
  const corner: Record<string, number> = {}
  for (const i of body.filter(i => at[i].y < low + 0.15 * tall)) {
    const d = at[i].clone().sub(at[back])
    if (Math.abs(d.dot(left)) < 0.02 * tall) continue
    const k = (d.dot(left) > 0 ? 'L' : 'R') + (d.dot(ahead) > 0.15 * tall ? 'F' : 'B')
    if (corner[k] === undefined || at[i].y < at[corner[k]].y - 1e-4) corner[k] = i
  }
  return { front: names[front], back: names[back], feet: Object.keys(corner).sort().map(k => names[corner[k]]), planted: +(0.02 * tall).toFixed(3), rows: 240 }
}

export async function tables(clipsOf: Record<string, Record<string, { animation?: string; loop?: boolean }>>) {
  const read = (file: string) => JSON.parse(fs.readFileSync(path.join(here, file), 'utf8'))
  const measures: Record<string, Measure> = read('demo_animal3d.measure.json')
  for (const animal of Object.keys(clipsOf)) if (!measures[animal]) {
    measures[animal] = await bonesOf(animal)
    console.log(`${animal}: bones picked into demo_animal3d.measure.json`, JSON.stringify(measures[animal]))
  }
  fs.writeFileSync(path.join(here, 'demo_animal3d.measure.json'), JSON.stringify(Object.fromEntries(Object.entries(measures).sort()), null, 1) + '\n')
  for (const [animal, clips] of Object.entries(clipsOf)) {
    const table = await measured(animal, path.join(here, 'items', `${animal}.glb`), clips, measures[animal])
    fs.writeFileSync(path.join(here, `${animal}.verbs.json`), JSON.stringify(table) + '\n')
    fs.writeFileSync(path.join(here, 'items', `${animal}.table.json`), JSON.stringify({ table }) + '\n')
    console.log(`${animal}: ${Object.keys(table).length} verbs measured`)
  }
}

// The places baked, each a stronghold solver of the library's (`stronghold/solvers/animals/<solver>`) made into a scene
// of the game by world3d's `bakePlaces`, as demo_world3d's light lab is: its files written into `folder`, listed in the
// catalogue of `scene`, its flatten laid into `field` (a copy of the floor's `flat.json`). Each place's animals are
// drawn as the items of its own sheet (`<folder>/<folder>.items.json`, built into `items/`), named in its scene's
// catalogue and `world.item3d.items`, their materials handed to the place so its one looks file holds them. Each
// animal's body and its clips for each verb of the solver are `demo_animal3d.animals.json`.
// `yarn bake demo_animal3d <scene>` bakes that scene's place alone (`deer`, `wolves`, `hunt`); `yarn bake demo_animal3d` bakes
// the animals of main and movement, then every place.
export const PLACES: Place[] = [
  { stronghold: 'animals/deer', folder: 'deer', scene: 'deer.scene.json', field: 'deer/deer.field.json' },
  { stronghold: 'animals/wolves', folder: 'wolves', scene: 'wolves.scene.json', field: 'wolves/wolves.field.json' },
  { stronghold: 'animals/hunt', folder: 'hunt', scene: 'hunt.scene.json', field: 'hunt/hunt.field.json' },
  { stronghold: 'animals/tigers', folder: 'tigers', scene: 'tigers.scene.json', field: 'tigers/tigers.field.json' },
  { stronghold: 'animals/pride', folder: 'pride', scene: 'pride.scene.json', field: 'pride/pride.field.json' },
  { stronghold: 'animals/chase', folder: 'chase', scene: 'chase.scene.json', field: 'chase/chase.field.json' },
  { stronghold: 'animals/mountain', folder: 'mountain', scene: 'mountain.scene.json', field: 'mountain/mountain.field.json' },
  { stronghold: 'animals/bears', folder: 'bears', scene: 'bears.scene.json', field: 'bears/bears.field.json' },
  { stronghold: 'animals/farmyard', folder: 'farmyard', scene: 'farmyard.scene.json', field: 'farmyard/farmyard.field.json' },
  { stronghold: 'animals/mounts', folder: 'mounts', scene: 'mounts.scene.json', field: 'mounts/mounts.field.json' },
  { stronghold: 'animals/cub', folder: 'cub', scene: 'cub.scene.json', field: 'cub/cub.field.json' },
  { stronghold: 'animals/scavengers', folder: 'scavengers', scene: 'scavengers.scene.json', field: 'scavengers/scavengers.field.json' },
  { stronghold: 'animals/small', folder: 'small', scene: 'small.scene.json', field: 'small/small.field.json' },
  { stronghold: 'animals/giants', folder: 'giants', scene: 'giants.scene.json', field: 'giants/giants.field.json' },
  { stronghold: 'animals/reeds', folder: 'reeds', scene: 'reeds.scene.json', field: 'reeds/reeds.field.json' },
  { stronghold: 'animals/canopy', folder: 'canopy', scene: 'canopy.scene.json', field: 'canopy/canopy.field.json' },
  { stronghold: 'animals/nest', folder: 'nest', scene: 'nest.scene.json', field: 'nest/nest.field.json' },
  { stronghold: 'animals/trail', folder: 'trail', scene: 'trail.scene.json', field: 'trail/trail.field.json' },
  { stronghold: 'animals/waterhole', folder: 'waterhole', scene: 'waterhole.scene.json', field: 'waterhole/waterhole.field.json' },
  { stronghold: 'animals/underwater', folder: 'underwater', scene: 'underwater.scene.json', field: 'underwater/underwater.field.json' },
  { stronghold: 'animals/stampede', folder: 'stampede', scene: 'stampede.scene.json', field: 'stampede/stampede.field.json' },
  { stronghold: 'animals/barn', folder: 'barn', scene: 'barn.scene.json', field: 'barn/barn.field.json' },
  { stronghold: 'animals/shore', folder: 'shore', scene: 'shore.scene.json', field: 'shore/shore.field.json' },
  { stronghold: 'animals/treetops', folder: 'treetops', scene: 'treetops.scene.json', field: 'treetops/treetops.field.json' },
  { stronghold: 'animals/oasis', folder: 'oasis', scene: 'oasis.scene.json', field: 'oasis/oasis.field.json' },
  { stronghold: 'animals/ledge', folder: 'ledge', scene: 'ledge.scene.json', field: 'ledge/ledge.field.json' },
  { stronghold: 'animals/burrow', folder: 'burrow', scene: 'burrow.scene.json', field: 'burrow/burrow.field.json' },
  { stronghold: 'animals/tundra', folder: 'tundra', scene: 'tundra.scene.json', field: 'tundra/tundra.field.json' },
  { stronghold: 'animals/henhouse', folder: 'henhouse', scene: 'henhouse.scene.json', field: 'henhouse/henhouse.field.json' },
  { stronghold: 'animals/carcass', folder: 'carcass', scene: 'carcass.scene.json', field: 'carcass/carcass.field.json' },
  { stronghold: 'animals/river', folder: 'river', scene: 'river.scene.json', field: 'river/river.field.json' },
  { stronghold: 'animals/savanna', folder: 'savanna', scene: 'savanna.scene.json', field: 'savanna/savanna.field.json' },
  { stronghold: 'animals/ford', folder: 'ford', scene: 'ford.scene.json', field: 'ford/ford.field.json' },
]
export const GAME = { assets: here, url: URL, animals: path.join(here, 'demo_animal3d.animals.json') }

// a place's items, built and named in its scene, and the place handed their materials
async function placeItems(tools: Tools, place: Place) {
  const built = await tools.items({ sheet: path.join(here, place.folder, `${place.folder}.items.json`), out: path.join(here, 'items') })
  const sceneFile = path.join(here, '..', place.scene)
  const scene = JSON.parse(fs.readFileSync(sceneFile, 'utf8'))
  const assets: Record<string, { url: string }> = scene.world.loader.assets
  for (const [asset, a] of Object.entries(assets)) if (a.url.startsWith(`${URL}items/`)) delete assets[asset]
  scene.world.item3d = { ...scene.world.item3d, items: {} }
  for (const item of Object.keys(built.items)) {
    assets[`${item}-glb`] = { type: 'binary', url: `${URL}items/${item}.glb`, preload: true } as never
    assets[`${item}-item`] = { type: 'json', url: `${URL}items/${item}.item.json`, preload: true } as never
    assets[`${item}-table`] = { type: 'json', url: `${URL}items/${item}.table.json`, preload: true } as never
    scene.world.item3d.items[item] = { glb: `${item}-glb`, file: `${item}-item` }
  }
  fs.writeFileSync(sceneFile, JSON.stringify(scene, null, 2) + '\n')
  place.materials = built.materials
}

const chosen = process.argv[3]

export default async (tools: Tools) => {
  if (chosen === undefined) await animals(tools)
  for (const place of PLACES) if (chosen === undefined || `${chosen}.scene.json` === place.scene) await placeItems(tools, place)
  await bakePlaces(tools, GAME, PLACES, chosen)
}

// the animals of main and movement
async function animals({ items, looks }: Tools) {
  execFileSync(process.execPath, [path.join(here, 'checker.mjs')], { stdio: 'inherit' })

  const built = await items({ sheet: path.join(here, 'demo_animal3d.items.json'), out: path.join(here, 'items') })
  fs.rmSync(path.join(here, 'looks'), { recursive: true, force: true })
  const made = await looks({ materials: built.materials, out: path.join(here, 'main.looks.json'), pictures: path.join(here, 'looks') })
  console.log('wrote', path.relative(root, path.join(here, 'main.looks.json')), `${made.materials.length} materials`)

  await tables(Object.fromEntries(Object.entries(built.items).map(([item, side]) => [item, side.clips.things[0].clips])))

  const scene = JSON.parse(fs.readFileSync(SCENE, 'utf8'))
  const assets: Record<string, { url: string }> = scene.world.loader.assets
  for (const [asset, a] of Object.entries(assets)) if (a.url.startsWith(`${URL}items/`) || a.url.startsWith(`${URL}looks/`)) delete assets[asset]
  scene.world.item3d = { ...scene.world.item3d, items: {} }
  for (const item of Object.keys(built.items)) {
    assets[`${item}-glb`] = { type: 'binary', url: `${URL}items/${item}.glb`, preload: true } as never
    assets[`${item}-item`] = { type: 'json', url: `${URL}items/${item}.item.json`, preload: true } as never
    scene.world.item3d.items[item] = { glb: `${item}-glb`, file: `${item}-item` }
    assets[`${item}-table`] = { type: 'json', url: `${URL}items/${item}.table.json`, preload: true } as never
  }
  if (made.stack) assets[made.stack.asset] = { type: 'texture', url: `${URL}looks/${made.stack.file}`, preload: true } as never
  fs.writeFileSync(SCENE, JSON.stringify(scene, null, 2) + '\n')
  console.log('wrote', path.relative(root, SCENE), `${Object.keys(built.items).length} items`)
}
