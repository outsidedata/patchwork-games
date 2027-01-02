// demo_flight2d's bake, `yarn bake demo_flight2d`: every sheet of `demo_flight2d.items.json` drawn by the bake's `items` tool (`scripts/items.ts`) into sheets/: the planes, each from all round it with its faces and its
// depths (the library's `sprites/plane`), which serve both of the game's cameras; and the ground, the trees and the buildings, each of these once for the isometric camera and once, its name ending `_t`, for the
// one from above.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async (tools: Tools) => {
  const { sheets } = await tools.items({ sheet: path.join(here, 'demo_flight2d.items.json'), out: path.join(here, 'sheets') })
  console.log(`demo_flight2d: ${Object.keys(sheets).length} sheets`)
}
