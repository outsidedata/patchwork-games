// Writes demo_postprocess3d's looks beside this file, `sunset.cube`, `cave.cube` and `mono.cube`:
// `node games/demo_postprocess3d/assets/looks.mjs`.
//
// A look is a function from a colour of the screen, red, green and blue from 0 to 1, to the colour shown in
// its place. Each is written as a `.cube` table of SIZE steps a side, red counting first, as colour tools
// save one.
import { writeFileSync } from 'node:fs'
import path from 'node:path'

const SIZE = 17

const light = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b
// `c` with its colour made `k` times as strong
const vivid = (c, k) => c.map(v => light(c) + (v - light(c)) * k)

const looks = {
  // a low sun: the light parts orange, the dark ones a dusky purple
  sunset: c => vivid(c, 1.15).map((v, i) => v * [1.14, 0.93, 0.66][i] + [0.08, 0.01, 0.1][i] * (1 - light(c))),
  // no sun: most of the colour gone, what is left blue, and darker
  cave: c => vivid(c, 0.45).map((v, i) => Math.max(v, 0) ** 1.25 * [0.52, 0.86, 1.2][i] + [0, 0.02, 0.07][i] * (1 - light(c))),
  // the light alone, its darks darker and its lights lighter
  mono: c => { const l = light(c), v = l + (l * l * (3 - 2 * l) - l) * 0.6; return [v, v, v] },
}

for (const [name, look] of Object.entries(looks)) {
  const lines = [`TITLE "${name}"`, `LUT_3D_SIZE ${SIZE}`]
  for (let b = 0; b < SIZE; b++) for (let g = 0; g < SIZE; g++) for (let r = 0; r < SIZE; r++) {
    lines.push(look([r, g, b].map(v => v / (SIZE - 1))).map(v => Math.min(1, Math.max(0, v)).toFixed(6)).join(' '))
  }
  const out = path.join(import.meta.dirname, `${name}.cube`)
  writeFileSync(out, lines.join('\n') + '\n')
  console.log('wrote', out)
}
