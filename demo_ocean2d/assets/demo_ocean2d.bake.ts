// demo_ocean2d's bake, `yarn bake demo_ocean2d` (core's `scripts/bake.ts`): every sheet of `demo_ocean2d.items.json` drawn by the
// bake's `items` tool (`scripts/items.ts`) into sheets/: the boats, what floats about them and what stands on the shore, of the
// library's pro-ng, the isometric ones with their depth (`<sheet>.deep.png`), by which ocean2d stands them in the waves; the
// sailor playing clips of the troupe collection, with its moves (`<sheet>.moves.json`); and the materials of the land. The scenes' catalogues name them.
// `yarn bake demo_ocean2d <name> …` draws only those whose names begin so.
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ items, scratch }: Tools) => {
  const names = process.argv.slice(3)
  const file = path.join(here, 'demo_ocean2d.items.json')
  const whole = JSON.parse(fs.readFileSync(file, 'utf8')) as { items: Record<string, unknown> }
  const only = names.length ? Object.fromEntries(Object.entries(whole.items).filter(([name]) => names.some(a => name.startsWith(a)))) : whole.items
  const sheet = scratch('only.items.json')
  fs.mkdirSync(path.dirname(sheet), { recursive: true })
  fs.writeFileSync(sheet, JSON.stringify({ items: only }))
  const { sheets } = await items({ sheet, out: path.join(here, 'sheets') })
  console.log(`demo_ocean2d: ${Object.keys(sheets).length} sheets`)
}
