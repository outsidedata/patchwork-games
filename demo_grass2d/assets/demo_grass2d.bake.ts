// demo_grass2d's bake, `yarn bake demo_grass2d` (core's `scripts/bake.ts`): every sheet of `demo_grass2d.items.json` drawn by
// the bake's `items` tool (`scripts/items.ts`) into sheets/: the hero playing clips of the troupe collection, with its moves
// (`<sheet>.moves.json`), the car, and the materials and plants of the library's pro-ng. The scenes' catalogues name them.
// Change the sheet, a kind, a clip or a look in the library and bake again.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ items }: Tools) => {
  const { sheets } = await items({ sheet: path.join(here, 'demo_grass2d.items.json'), out: path.join(here, 'sheets') })
  console.log(`demo_grass2d: ${Object.keys(sheets).length} sheets`)
}
