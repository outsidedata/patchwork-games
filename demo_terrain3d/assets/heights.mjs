// Draws the `heights` scene's pictures into `assets/heights/`, which the game reads as they are: three
// heightmaps, grey 8-bit PNGs whose middle grey (128) moves the ground nothing, white raises it and black
// lowers it by the heightmap's `scale` (`assets/heights.json`), and the checker the ground is drawn with.
// Each heightmap reaches the middle grey at its edges, so it fades into the ground round it.
//   node games/demo_terrain3d/assets/heights.mjs
import { writeFileSync, mkdirSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const OUT = new URL('./heights/', import.meta.url)
mkdirSync(OUT, { recursive: true })

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc = b => {
  let c = 0xffffffff
  for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const out = Buffer.alloc(12 + data.length)
  out.writeUInt32BE(data.length, 0)
  out.write(type, 4, 'latin1')
  data.copy(out, 8)
  out.writeUInt32BE(crc(out.subarray(4, 8 + data.length)), 8 + data.length)
  return out
}
// A PNG of `w` × `h` pixels, `channels` 1 (grey) or 3 (RGB), each pixel `at(i, j)` a number or [r, g, b].
function png(name, w, h, channels, at) {
  const raw = Buffer.alloc(h * (1 + w * channels))
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = at(i, j), o = j * (1 + w * channels) + 1 + i * channels
    if (channels === 1) raw[o] = Math.round(Math.min(255, Math.max(0, v)))
    else for (let c = 0; c < 3; c++) raw[o + c] = v[c]
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(w, 0)
  head.writeUInt32BE(h, 4)
  head[8] = 8
  head[9] = channels === 1 ? 0 : 2
  writeFileSync(new URL(name, OUT), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]))
}

const smooth = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
// Each heightmap's grey at (u, v), both -1 to 1 across the picture, as a share from -1 (black) to 1 (white).
const grey = f => (i, j, n) => 128 + 127 * f(((i + 0.5) / n) * 2 - 1, ((j + 0.5) / n) * 2 - 1)

// A broad dome, all up.
png('mound.png', 128, 128, 1, (i, j) => grey((u, v) => smooth(1 - Math.hypot(u, v)))(i, j, 128))
// A ring ridge round a pit that drops below the ground round it.
png('crater.png', 96, 96, 1, (i, j) => grey((u, v) => {
  const r = Math.hypot(u, v)
  return r > 0.95 ? 0 : 0.9 * Math.exp(-(((r - 0.6) / 0.14) ** 2)) - 0.8 * smooth(1 - r / 0.4)
})(i, j, 96))
// The letter F, raised with sharp sides, so which way up and which way round a picture lies is seen.
const F = [
  '........',
  '.######.',
  '.##.....',
  '.#####..',
  '.##.....',
  '.##.....',
  '.##.....',
  '........',
]
png('letter.png', 64, 64, 1, (i, j) => (F[j >> 3][i >> 3] === '#' ? 255 : 128))
// The checker the ground is drawn with: 8 × 8 squares.
png('checker.png', 256, 256, 3, (i, j) => (((i >> 5) + (j >> 5)) & 1 ? [235, 235, 235] : [60, 60, 70]))
