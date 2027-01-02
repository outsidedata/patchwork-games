// demo_bugs2d's bake, `yarn bake demo_bugs2d` (core's `scripts/bake.ts`): every sheet of `demo_bugs2d.items.json` drawn by
// the bake's `items` tool (`scripts/items.ts`) into sheets/: the hero, with its moves, the grounds, and the plants. The scenes' catalogues name them.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ items }: Tools) => {
  const { sheets } = await items({ sheet: path.join(here, 'demo_bugs2d.items.json'), out: path.join(here, 'sheets') })
  console.log(`demo_bugs2d: ${Object.keys(sheets).length} sheets`)
}
