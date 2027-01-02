// demo_physics2d's bake, `yarn bake demo_physics2d`: every sheet of `demo_physics2d.items.json` drawn by the bake's `items` tool (`scripts/items.ts`) into `sheets/`: the jeep from
// above and from the side, its wheel, the dudes, the grounds, the pictures crates and barrels are faced with, and the desert's plants.
// `yarn bake demo_physics2d <name> …` draws only those whose names begin so.
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ items, scratch }: Tools) => {
  const names = process.argv.slice(3)
  const file = path.join(here, 'demo_physics2d.items.json')
  const whole = JSON.parse(fs.readFileSync(file, 'utf8')) as { items: Record<string, unknown> }
  const only = names.length ? Object.fromEntries(Object.entries(whole.items).filter(([name]) => names.some(a => name.startsWith(a)))) : whole.items
  const sheet = scratch('only.items.json')
  fs.mkdirSync(path.dirname(sheet), { recursive: true })
  fs.writeFileSync(sheet, JSON.stringify({ items: only }))
  const { sheets } = await items({ sheet, out: path.join(here, 'sheets') })
  console.log(`demo_physics2d: ${Object.keys(sheets).length} sheets`)
}
