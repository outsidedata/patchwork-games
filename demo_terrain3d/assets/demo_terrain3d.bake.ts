// demo_terrain3d's bake, `yarn bake demo_terrain3d` (core's `scripts/bake.ts`), run after it has cut the ground
// textures: the plants along the farmland scene's hedges, kit items of the library's low poly nature set.
//   items/<item>.glb, items/<item>.item.json
//                              every item of `demo_terrain3d.items.json`, by the bake's `items` tool
//   farmland.looks.json, looks/
//                              every material the items are drawn in, and its pictures, by the `looks` tool
//   demo_terrain3d.scene.json  the catalogue's entries for the items and the pictures, those of an earlier bake
//                              taken out first
//   farmland.scene.json        `world.item3d.items`
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname
const url = '/games/demo_terrain3d/assets/'

export default async ({ items, looks }: Tools) => {
  const built = await items({ sheet: path.join(here, 'demo_terrain3d.items.json'), out: path.join(here, 'items') })
  const names = Object.keys(built.items)
  console.log('wrote', names.length, 'items')
  fs.rmSync(path.join(here, 'looks'), { recursive: true, force: true })
  const made = await looks({ materials: built.materials, out: path.join(here, 'farmland.looks.json'), pictures: path.join(here, 'looks') })
  console.log('wrote farmland.looks.json', `${made.materials.length} materials`)

  // the catalogue, one entry a line, the plants' after the looks file's own
  const catalogue = path.join(here, '..', 'demo_terrain3d.scene.json')
  const entries: [string, object][] = names.flatMap((name): [string, object][] => [
    [`${name}-glb`, { type: 'binary', url: `${url}items/${name}.glb`, preload: true }],
    [`${name}-item`, { type: 'json', url: `${url}items/${name}.item.json`, preload: true }],
  ])
  if (made.stack) entries.push([made.stack.asset, { type: 'texture', url: `${url}looks/${made.stack.file}`, preload: true }])
  const line = ([name, a]: [string, object]) => `        "${name}": { ${Object.entries(a).map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(', ')} },`
  const lines = fs.readFileSync(catalogue, 'utf8').split('\n').filter(l => !l.includes(`"${url}items/`) && !l.includes(`"${url}looks/`))
  const at = lines.findIndex(l => l.includes(`"${url}farmland.looks.json"`))
  if (at < 0) throw new Error('demo_terrain3d.scene.json lists no farmland.looks.json for the plants to follow')
  lines.splice(at + 1, 0, ...entries.map(line))
  JSON.parse(lines.join('\n'))
  fs.writeFileSync(catalogue, lines.join('\n'))
  console.log('wrote demo_terrain3d.scene.json', `${entries.length} entries`)

  const farmland = path.join(here, '..', 'farmland.scene.json')
  const scene = JSON.parse(fs.readFileSync(farmland, 'utf8'))
  scene.world.item3d.items = Object.fromEntries(names.map(name => [name, { glb: `${name}-glb`, file: `${name}-item` }]))
  fs.writeFileSync(farmland, JSON.stringify(scene, null, 2) + '\n')
  console.log('wrote farmland.scene.json')
}
