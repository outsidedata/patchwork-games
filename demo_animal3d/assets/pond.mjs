// Draws the pond's heightmap, `pond.png` beside this file, from nothing: `node
// games/demo_animal3d/assets/pond.mjs`. A grey square SIDE pixels across: 128 (moves nothing) outside
// the shore, 0 (the field's heightmap `scale` down) over the bed, and a smooth slope between, so a
// body walks down the shore into the water and the picture fades into the flat floor at its edges.
// BED and SHORE are the bed's and the shore's outer radius, each a share of the picture's half
// width. Written as an 8-bit greyscale PNG by hand: one IDAT of the rows, each row's filter byte 0.
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'

const SIDE = 256
const BED = 0.45, SHORE = 0.9

const rows = Buffer.alloc(SIDE * (1 + SIDE))
for (let y = 0; y < SIDE; y++) {
  const at = y * (1 + SIDE)
  rows[at] = 0
  for (let x = 0; x < SIDE; x++) {
    const r = Math.hypot(x + 0.5 - SIDE / 2, y + 0.5 - SIDE / 2) / (SIDE / 2)
    const t = Math.min(1, Math.max(0, (r - BED) / (SHORE - BED)))
    rows[at + 1 + x] = Math.round(128 * t * t * (3 - 2 * t))
  }
}

const table = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc = buf => {
  let c = 0xffffffff
  for (const b of buf) c = table[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const head = Buffer.alloc(4)
  head.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const tail = Buffer.alloc(4)
  tail.writeUInt32BE(crc(body))
  return Buffer.concat([head, body, tail])
}

const header = Buffer.alloc(13)
header.writeUInt32BE(SIDE, 0)
header.writeUInt32BE(SIDE, 4)
header[8] = 8
header[9] = 0
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', header),
  chunk('IDAT', zlib.deflateSync(rows)),
  chunk('IEND', Buffer.alloc(0)),
])
const out = path.join(import.meta.dirname, 'pond.png')
fs.writeFileSync(out, png)
console.log('wrote', out)
