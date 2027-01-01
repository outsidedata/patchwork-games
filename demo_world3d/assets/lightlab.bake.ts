// The light lab's bake alone, run by hand from core's root:
//   node --experimental-strip-types games/demo_world3d/assets/lightlab.bake.ts
// It builds the library's stronghold solver `lightlab` and writes the place `lightlab.art` into `assets/lightlab/`,
// builds its animals' and bugs' items first (`bakeItems`), names it in `main.scene.json`'s catalogue and lays its flatten into `assets/lightlab/lightlab.field.json`, by the
// same steps as the game's whole bake (`demo_world3d.bake.ts`, world3d's `bakePlaces`), with none of its other places, no cc0
// maps and no bodies but its cast's. The tools are core's bake's (`scripts/bake.ts`), found from the shell and `.env` as `yarn bake`
// finds them.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { tools } from '#scripts/bake.ts'
import { section } from '#scripts/section.ts'
import { bakePlaces } from '#plugins/world3d/world3d.bake.ts'
import { GAME, PLACES, bakeItems } from './demo_world3d.bake.ts'

const root = path.join(import.meta.dirname, '..', '..', '..')
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'bake-lightlab-'))
try {
  // the whole run a section (`scripts/section.ts`), its done line the bake's time
  const t = tools(root, process.env, work)
  await section('bake lightlab', async () => {
    await bakeItems(t)
    await bakePlaces(t, GAME, PLACES, 'main')
  })
} finally {
  fs.rmSync(work, { recursive: true, force: true })
}
