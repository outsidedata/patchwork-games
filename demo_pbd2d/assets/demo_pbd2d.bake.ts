// demo_pbd2d's bake, `yarn bake demo_pbd2d` (core's `scripts/bake.ts`): every sheet of `demo_pbd2d.items.json` drawn by
// the bake's `items` tool (`scripts/items.ts`) into sheets/: the jeep and the grounds, and the planks the crates are faced with. The scenes' catalogues name them.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ items }: Tools) => {
  const { sheets } = await items({ sheet: path.join(here, 'demo_pbd2d.items.json'), out: path.join(here, 'sheets') })
  console.log(`demo_pbd2d: ${Object.keys(sheets).length} sheets`)
}
