// The demo's baked art (`yarn bake demo_planet3d`, `scripts/bake.ts`), all from the library's pro-ng:
//   items/          the large rocket parts (`rocket.items.json`) and the jet (`plane.items.json`), each a packed glb and its sidecar
//   rocket.looks.json, plane.looks.json   the one shader of the launch scene and of the flight scene, of their items' materials
// The ground's textures are cut from `cc0-textures.json` before this runs. The planet's maps are drawn by `globe.py`, by hand.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ items, looks }: Tools) => {
  for (const name of ['rocket', 'plane']) {
    const built = await items({ sheet: path.join(here, `${name}.items.json`), out: path.join(here, 'items') })
    await looks({ materials: built.materials, out: path.join(here, `${name}.looks.json`), pictures: path.join(here, name) })
  }
}
