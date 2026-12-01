// The game's art: the HDRI its scene is lit by, a Poly Haven panorama (CC0) cut to nothing, written as
// it comes, `assets/hdri/<name>.hdr`, which the catalogue names as a `.hdr` texture entry.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ hdri }: Tools) => {
  await hdri('kloofendal_48d_partly_cloudy', '2k', path.join(here, 'hdri', 'kloofendal_48d_partly_cloudy.hdr'))
}
