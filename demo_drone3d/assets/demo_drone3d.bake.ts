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
// A drone's numbers are changed in its `<drone>.flight.json` in the library, and baked again.
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname
const URL = '/games/demo_drone3d/assets/'

export default async ({ items, looks }: Tools) => {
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
