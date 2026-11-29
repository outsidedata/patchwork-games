// demo_plants3d's bake, `yarn bake demo_plants3d` (core's `scripts/bake.ts`): for each scene the manager names whose
// `world` has `plants3d`, the pages plants3d draws that scene's cards from, made by the bake's `plants` tool from the
// plant sheet `plants.json`, for the plants the scene places (its `actorsFile`, the rows of `world.plants3d.kinds`),
// at `world.plants3d.bake`'s page size and gutter, into `plants/` as `<scene>.atlas.json` and `<scene>.pages.ktx2`,
// which the scene's catalogue names. Every picture is the library's, made already: the kit kinds' that the sheet was
// copied from, and pokeweed's own sets, made from the prompts `sheet.mjs` writes (`pro-ng/generated/make.mjs` makes
// one again only when its settings change).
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
    const actors = read(scene.actorsFile) as { is: string; plant?: string }[]
    const kinds: string[] = scene.world.plants3d.kinds
    const placed = [...new Set(actors.filter(a => kinds.includes(a.is)).map(a => a.plant!))]
    const atlas = await plants({ sheet: path.join(here, 'plants.json'), plants: placed, ...scene.world.plants3d.bake, out: path.join(here, 'plants'), name })
    console.log(`${name}: ${placed.length} plants on ${atlas.pages} pages of ${atlas.page}`)
  }
}
