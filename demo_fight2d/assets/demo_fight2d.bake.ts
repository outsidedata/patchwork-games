// demo_fight2d's bake, `yarn bake demo_fight2d` (core's `scripts/bake.ts`): every sheet of `demo_fight2d.items.json` drawn by
// the bake's `items` tool (`scripts/items.ts`) into sheets/: the people playing clips of the troupe collection, with their moves
// (`<sheet>.moves.json`), what they hold, and the materials, plants and things of the library's pro-ng. The scenes' catalogues name them.
// Change the sheet, a kind, a clip or a look in the library and bake again.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ items }: Tools) => {
  const { sheets } = await items({ sheet: path.join(here, 'demo_fight2d.items.json'), out: path.join(here, 'sheets') })
  console.log(`demo_fight2d: ${Object.keys(sheets).length} sheets`)
}
