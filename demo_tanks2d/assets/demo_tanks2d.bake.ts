// demo_tanks2d's bake, `yarn bake demo_tanks2d`: every sheet of `demo_tanks2d.items.json` drawn by the bake's `items` tool (`scripts/items.ts`) into sheets/: the tanks, each its hull, its tracks as they run, its turret and its
// gun, with their faces and their depths (the library's `sprites/tank`); the ground; and the trees, the buildings and what is fought over. Each but the ground is there twice, once for the isometric camera and once, its name
// ending `_t`, for the one from above.
// Names after the game's make those alone: `yarn bake demo_tanks2d sherman barn_t`.
import fs from 'node:fs'
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async (tools: Tools) => {
  const sheet = path.join(here, 'demo_tanks2d.items.json'), only = process.argv.slice(3), all = JSON.parse(fs.readFileSync(sheet, 'utf8')).items as Record<string, object>
  for (const name of only) if (!all[name]) throw new Error(`demo_tanks2d.items.json has no ${name}`)
  let from = sheet
  if (only.length) fs.writeFileSync((from = tools.scratch('some.items.json')), JSON.stringify({ items: Object.fromEntries(only.map(n => [n, all[n]])) }))
  const { sheets } = await tools.items({ sheet: from, out: path.join(here, 'sheets') })
  console.log(`demo_tanks2d: ${Object.keys(sheets).length} sheets`)
}
