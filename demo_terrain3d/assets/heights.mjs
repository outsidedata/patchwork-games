// Draws the `heights` scene's pictures into `assets/heights/`, which the game reads as they are: four
// heightmaps, grey 8-bit PNGs whose middle grey (128) moves the ground nothing, white raises it and black
// lowers it by the heightmap's `scale` (`assets/heights.json`), the painted map of one of them, the hill,
// and the checker the ground is drawn with. Each heightmap reaches the middle grey at its edges, so it
// fades into the ground round it. The painted map is as many pixels as the hill's heightmap and drawn from
// the same shape: each colour is one of its `colours` in `assets/heights.json`, and its alpha how strongly
// it is painted.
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
// A PNG of `w` × `h` pixels, `channels` 1 (grey), 3 (RGB) or 4 (RGB and alpha), each pixel
// `at(i, j)` a number or its channels.
function png(name, w, h, channels, at) {
  const raw = Buffer.alloc(h * (1 + w * channels))
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const v = at(i, j), o = j * (1 + w * channels) + 1 + i * channels
    if (channels === 1) raw[o] = Math.round(Math.min(255, Math.max(0, v)))
    else for (let c = 0; c < channels; c++) raw[o + c] = v[c]
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(w, 0)
  head.writeUInt32BE(h, 4)
  head[8] = 8
  head[9] = { 1: 0, 3: 2, 4: 6 }[channels]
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

// The hill: a dome with a trail cut into its front in switchbacks, and a mud flat at the trail's foot. A
// point is `r`, 0 at the hill's top and 1 at its foot, and `a`, radians round it from the front, the way
// the start looks at it from.
const HILL = 256, FRONT = [0.4, -0.917], BACK = 0.22, WIDE = 0.7
const round = (u, v) => {
  const f = u * FRONT[0] + v * FRONT[1] + BACK, across = v * FRONT[0] - u * FRONT[1]
  return { r: Math.hypot(f, across) / WIDE, a: Math.atan2(across, f) }
}
const dome = r => smooth(1 - r)
// The trail's middle: `LEGS` legs climbing from r 0.93 to 0.25, each sweeping across the front and turning back.
const LEGS = 5, SWEEP = 0.95, HALF = 0.026
const trail = Array.from({ length: 1201 }, (_, n) => {
  const t = (n / 1200) * LEGS, leg = Math.min(LEGS - 1, Math.floor(t)), way = leg % 2 ? -1 : 1
  const r = 0.93 - (0.68 * t) / LEGS, a = way * SWEEP * (2 * (t - leg) - 1)
  const f = Math.cos(a) * r * WIDE - BACK, across = Math.sin(a) * r * WIDE
  return { r, u: f * FRONT[0] - across * FRONT[1], v: f * FRONT[1] + across * FRONT[0] }
})
const nearest = (u, v) => trail.reduce((best, p) => {
  const d = Math.hypot(p.u - u, p.v - v)
  return d < best.d ? { d, r: p.r } : best
}, { d: Infinity, r: 0 })
// Level across the trail, and back to the dome over as much again either side of it.
png('hill.png', HILL, HILL, 1, (i, j) => grey((u, v) => {
  const { r } = round(u, v), near = nearest(u, v), cut = smooth(2 - near.d / HALF)
  return dome(r) * (1 - cut) + dome(near.r) * cut
})(i, j, HILL))

const TRAIL = [107, 74, 43], MEADOW = [79, 138, 58], ROCK = [122, 124, 132], SNOW = [240, 244, 250], MUD = [150, 96, 52]
png('hill-paint.png', HILL, HILL, 4, (i, j) => {
  const u = ((i + 0.5) / HILL) * 2 - 1, v = ((j + 0.5) / HILL) * 2 - 1
  const { r, a } = round(u, v), edge = r + 0.03 * Math.sin(5 * a + 1) + 0.02 * Math.sin(11 * a)
  if (nearest(u, v).d < HALF) return [...TRAIL, 255]
  if (edge < 0.22) return [...SNOW, 255]
  if (edge < 0.45) return [...ROCK, 255]
  if (edge < 0.95) return [...MEADOW, 255]
  // solid in its middle, fading to nothing at its edge
  const flat = 1 - Math.hypot(u - 0.74 * FRONT[0], v - 0.74 * FRONT[1]) / 0.24
  return [...MUD, Math.round(255 * smooth(flat / 0.7))]
})
