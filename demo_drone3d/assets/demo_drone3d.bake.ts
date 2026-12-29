// demo_drone3d's bake, `yarn bake demo_drone3d` (core's `scripts/bake.ts`), after the ground's maps:
//   items/<drone>.glb, items/<drone>.item.json   every drone of `demo_drone3d.items.json`, kit items of the library's
//                          pro-ng (`pro-ng/kit/modern/fpv/`), by the bake's `items` tool
//   items/<drone>.flight.json   its flight profile, as its kit item hands it, every number with its source
//   main.looks.json, looks/     the materials the drones are drawn in, by the `looks` tool
//   ../main.scene.json     each drone in the catalogue, in `world.item3d.items` and, its profile less its sources, in
//                          `world.drone3d.drones`
// `yarn bake demo_drone3d cinema` makes the scene `cinema`'s drone instead, and nothing of the race's:
//   items/cinema_drone.*   the drone of `cinema.items.json`, the library's `pro-ng/kit/modern/cinema_drone/`
//   cinema.looks.json, looks/   the materials it is drawn in
// `yarn bake demo_drone3d bunker` makes the scene `bunker`'s place, and nothing of the others'. It is run after
// `yarn bake demo_drone3d`, whose drones it draws:
//   bunker/                the library's stronghold solver `fpv_tracks/bunker` on the solver's own land, by world3d's
//                          `bakePlaces` (`plugins/world3d/world3d.bake.ts`). Its looks file holds the materials of the
//                          drones, the goggles and the radio too
//   items/goggles.*, items/radio.*   what the pilot wears and holds, the items of `bunker.items.json`: the library's
//                          `pro-ng/kit/armor/fpv/head/goggles`, fitted to the X Bot, and `pro-ng/kit/modern/fpv/radio_9x`
//   pilot.glb, pilot.rig.baked.json   the pilot: Mixamo's X Bot with the clip of `pilot.rig.json`, by anim's `bakeRig`
//                          (`plugins/anim/anim.bake.ts`), and that clip's measures. The rig file is never written, since the
//                          bake would take out the pose it names
//   ../bunker.scene.json   the place's files in the catalogue, `main.scene.json`'s drones, their numbers and their items,
//                          `plane.scene.json`'s planes, and the goggles and the radio
// A drone's numbers are changed in its `<drone>.flight.json` in the library, and baked again.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Material, Tools } from '#scripts/bake.ts'
import { bakeRig } from '#plugins/anim/anim.bake.ts'
import { bakePlaces } from '#plugins/world3d/world3d.bake.ts'

const here = import.meta.dirname
const URL = '/games/demo_drone3d/assets/'
const read = (file: string) => JSON.parse(fs.readFileSync(path.join(here, file), 'utf8'))

async function bunker(tools: Tools) {
  const file = path.join(here, '..', 'bunker.scene.json')
  const scene = read('../bunker.scene.json'), main = read('../main.scene.json').world
  const { loadMaterials } = await import(pathToFileURL(path.join(tools.library, 'pro-ng', 'materials.mjs')).href) as { loadMaterials: () => Record<string, Material> }
  const built = await tools.items({ sheet: path.join(here, 'bunker.items.json'), out: path.join(here, 'items') })
  const sheets = loadMaterials(), { materials } = built
  scene.world.drone3d.drones = main.drone3d.drones
  scene.world.drone3d.planes = read('../plane.scene.json').world.drone3d.planes
  scene.world.item3d.items = main.item3d.items
  for (const [drone, { glb, file: sidecar }] of Object.entries(main.item3d.items as Record<string, { glb: string; file: string }>)) {
    for (const asset of [glb, sidecar]) scene.world.loader.assets[asset] = main.loader.assets[asset]
    for (const material of read(`items/${drone}.item.json`).materials) materials[material] = sheets[material]
  }
  for (const item of Object.keys(built.items)) {
    scene.world.loader.assets[`${item}-glb`] = { type: 'binary', url: `${URL}items/${item}.glb`, preload: true }
    scene.world.loader.assets[`${item}-item`] = { type: 'json', url: `${URL}items/${item}.item.json`, preload: true }
    scene.world.item3d.items[item] = { glb: `${item}-glb`, file: `${item}-item` }
  }
  fs.writeFileSync(file, JSON.stringify(scene, null, 2) + '\n')
  await bakeRig(tools, { rig: path.join(here, 'pilot.rig.json'), into: here, merge: false, baked: path.join(here, 'pilot.rig.baked.json') })
  await bakePlaces(tools, { assets: here, url: URL }, [{ stronghold: 'fpv_tracks/bunker', folder: 'bunker', scene: 'bunker.scene.json', materials }])
}

export default async (tools: Tools) => {
  const { items, looks } = tools
  if (process.argv[3] === 'bunker') return bunker(tools)
  if (process.argv[3] === 'cinema') {
    const { materials } = await items({ sheet: path.join(here, 'cinema.items.json'), out: path.join(here, 'items') })
    await looks({ materials, out: path.join(here, 'cinema.looks.json'), pictures: path.join(here, 'looks') })
    return
  }
  const built = await items({ sheet: path.join(here, 'demo_drone3d.items.json'), out: path.join(here, 'items') })
  const made = await looks({ materials: built.materials, out: path.join(here, 'main.looks.json'), pictures: path.join(here, 'looks') })
  const file = path.join(here, '..', 'main.scene.json')
  const scene = JSON.parse(fs.readFileSync(file, 'utf8'))
  const { loader: { assets }, drone3d } = scene.world
  assets.looks = { type: 'json', url: `${URL}main.looks.json`, preload: true }
  if (made.stack) assets[made.stack.asset] = { type: 'texture', url: `${URL}looks/${made.stack.file}`, preload: true }
  scene.world.item3d = { items: {} }
  drone3d.drones = {}
  for (const drone of Object.keys(built.items)) {
    assets[`${drone}-glb`] = { type: 'binary', url: `${URL}items/${drone}.glb`, preload: true }
    assets[`${drone}-item`] = { type: 'json', url: `${URL}items/${drone}.item.json`, preload: true }
    scene.world.item3d.items[drone] = { glb: `${drone}-glb`, file: `${drone}-item` }
    const { sources, ...profile } = JSON.parse(fs.readFileSync(path.join(here, 'items', `${drone}.flight.json`), 'utf8'))
    drone3d.drones[drone] = profile
  }
  fs.writeFileSync(file, JSON.stringify(scene, null, 2) + '\n')
  console.log('wrote', Object.keys(built.items).join(', '), `${made.materials.length} materials`)
}
