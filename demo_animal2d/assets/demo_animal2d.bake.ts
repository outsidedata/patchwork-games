// demo_animal2d's bake, `yarn bake demo_animal2d` (core's `scripts/bake.ts`): every sheet of `demo_animal2d.items.json` drawn by the bake's `items` tool (`scripts/items.ts`) into
// sheets/: the library's rigged animals playing their verbs, with their moves (`<sheet>.moves.json`), once from 30 degrees up, for the isometric and the top-down scene, and once from
// the side; and the materials and plants of the library. The scenes' catalogues name them. `yarn bake demo_animal2d <sheet> …` draws those alone.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ items }: Tools) => {
  let sheet = path.join(here, 'demo_animal2d.items.json')
  const chosen = process.argv.slice(3)
  if (chosen.length) {
    const all = JSON.parse(fs.readFileSync(sheet, 'utf8')).items
    sheet = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'demo_animal2d-')), 'some.items.json')
    fs.writeFileSync(sheet, JSON.stringify({ items: Object.fromEntries(chosen.map(k => [k, all[k]])) }))
  }
  const { sheets } = await items({ sheet, out: path.join(here, 'sheets') })
  console.log(`demo_animal2d: ${Object.keys(sheets).length} sheets`)
}
