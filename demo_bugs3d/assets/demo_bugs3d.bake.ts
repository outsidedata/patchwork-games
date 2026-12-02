// demo_bugs3d's bake, `yarn bake demo_bugs3d` (core's `scripts/bake.ts`): each bug's wing in the bug sheet `bugs.json`,
// the library's generated `<wing.file>.png` in the shared cache (`PATCHWORK_CACHE`, else `~/patchwork-cache`), cut to
// `wing.pixels` square and written as an sRGB KTX2 into `bugs/<wing.picture>.ktx2`, which the scene's catalogue names.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'
import type { Sheet } from '#plugins/bugs3d/bugs3d.sim.ts'

const here = import.meta.dirname
const cache = process.env.PATCHWORK_CACHE || path.join(os.homedir(), 'patchwork-cache')

export default async ({ ktx2 }: Tools) => {
  const sheet = JSON.parse(fs.readFileSync(path.join(here, 'bugs.json'), 'utf8')) as Sheet
  for (const [name, bug] of Object.entries(sheet.bugs)) {
    const png = path.join(cache, 'generated', `${bug.wing.file}.png`)
    if (!fs.existsSync(png)) throw new Error(`demo_bugs3d's bake: ${name}'s wing ${png} is not there; make it with the library's pro-ng/generated/make.mjs`)
    await ktx2([png], path.join(here, 'bugs', `${bug.wing.picture}.ktx2`), bug.wing.pixels, 'srgb')
    console.log(`${name}: bugs/${bug.wing.picture}.ktx2`)
  }
}
