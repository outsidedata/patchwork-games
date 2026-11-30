// demo_plants3d's bake, `yarn bake demo_plants3d` (core's `scripts/bake.ts`): for each scene the manager names whose
// `world` has `plants3d`, the pages plants3d draws that scene's cards from, packed by the bake's `plants` tool from the
// plant sheet `plants.json`, for every plant in the sheet, at `world.plants3d.bake`'s page size and gutter, into
// `plants/` as `<scene>.atlas.json` and `<scene>.pages.ktx2`, which the scene's catalogue names.
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname
const read = (file: string) => JSON.parse(fs.readFileSync(path.join(here, '..', file), 'utf8'))

export default async ({ plants }: Tools) => {
  const scenes = read('demo_plants3d.scene.json').prefabs.scenemanager.scenes as Record<string, { file: string }>
  for (const [name, { file }] of Object.entries(scenes)) {
    const scene = read(file)
    if (!scene.world?.plants3d) continue
    const all = Object.keys(read('assets/plants.json').plants)
    const atlas = await plants({ sheet: path.join(here, 'plants.json'), plants: all, ...scene.world.plants3d.bake, out: path.join(here, 'plants'), name })
    console.log(`${name}: ${all.length} plants on ${atlas.pages} pages of ${atlas.page}`)
  }
}
