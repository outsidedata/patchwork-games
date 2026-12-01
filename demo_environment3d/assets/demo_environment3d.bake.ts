// The game's art: the HDRI its scene is lit by, Poly Haven's kloofendal_48d_partly_cloudy (CC0) at 2k.
import path from 'node:path'
import type { Tools } from '#scripts/bake.ts'

const here = import.meta.dirname

export default async ({ hdri }: Tools) => {
  await hdri('kloofendal_48d_partly_cloudy', '2k', path.join(here, 'hdri', 'kloofendal_48d_partly_cloudy.hdr'))
}
