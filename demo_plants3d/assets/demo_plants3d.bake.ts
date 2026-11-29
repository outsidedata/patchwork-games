// demo_plants3d's bake, `yarn bake demo_plants3d` (core's `scripts/bake.ts`): the pages plants3d draws every plant's
// cards from, made by the bake's `plants` tool from the plant sheet `plants.json`, for the plants main places
// (`../main.actors.json`), at `world.plants3d.bake`'s page size and gutter, into `plants/` as `main.atlas.json` and
// `main.pages.ktx2`, which main's catalogue names. Every picture is the library's, made already by the kit kinds the
// sheet was copied from (`sheet.mjs`), so nothing is generated.
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ plants }: Tools) => {
  const scene = JSON.parse(fs.readFileSync(path.join(here, '..', 'main.scene.json'), 'utf8'))
  const actors = JSON.parse(fs.readFileSync(path.join(here, '..', scene.actorsFile), 'utf8')) as { is: string; plant?: string }[]
  const kinds: string[] = scene.world.plants3d.kinds
  const placed = [...new Set(actors.filter(a => kinds.includes(a.is)).map(a => a.plant!))]
  const atlas = await plants({ sheet: path.join(here, 'plants.json'), plants: placed, ...scene.world.plants3d.bake, out: path.join(here, 'plants'), name: 'main' })
  console.log(`plants: ${placed.length} plants on ${atlas.pages} pages of ${atlas.page}`)
}
