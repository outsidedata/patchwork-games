// demo_motion2d's bake, `yarn bake demo_motion2d` (core's `scripts/bake.ts`): every sheet of `demo_motion2d.items.json`, a person playing
// clips of the troupe collection or a kit item of the library's pro-ng, drawn by the bake's `items` tool (`scripts/items.ts`)
// into sheets/: its picture, its frames (`<sheet>.sheet.json`), a person's moves (`<sheet>.moves.json`) and a sheet for
// each thing it holds (`<sheet>_<hold>`). The scenes' catalogues name them. The ground's pictures are cut from
// `cc0-textures.json` by the bake itself.
// Change the sheet, a kind, a clip or a look in the library and bake again.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ items }: Tools) => {
  const { sheets } = await items({ sheet: path.join(here, 'demo_motion2d.items.json'), out: path.join(here, 'sheets') })
  console.log(`demo_motion2d: ${Object.keys(sheets).length} sheets`)
}
