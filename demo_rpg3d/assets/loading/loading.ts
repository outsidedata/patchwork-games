// Draws the loading screen's two pictures with ImageMagick, from nothing but the game's own font
// (`../fonts/BarlowSemiCondensed-Bold.ttf`, the ui's `Hills Bold`), and writes them beside this file:
//   splash.webp  1280 × 720, the canvas's size (the `engine` prefab's): a dusk sky, from the skydome's
//                set zenith (#47386b) down to its set horizon (#fa7a38), over four ridges of rolling gym,
//                each nearer one darker, their crests summed from waves of a seeded roll, so it is the
//                same picture every time it is drawn
//   logo.webp    400 × 200, transparent: THE HILLS in Hills Bold, the ui's gold (#ffd100) with a black
//                edge, as the `banner` style draws its words, over a soft dark shadow
// `gym.scene.json` and `gym.scene.json` name each as a `texture` `for: "ui"` with `preload`, and the
// `loading` panel of their `world.ui` draws them.
// node --experimental-strip-types games/demo_rpg3d/assets/loading/loading.ts
import { execFile } from 'node:child_process'
import path from 'node:path'
import { resolve } from '#scripts/health.ts'

const here = import.meta.dirname
const root = path.join(here, '..', '..', '..', '..')

const WIDTH = 1280
const HEIGHT = 720
const SKY = { top: '#47386b', bottom: '#fa7a38' }
const SUN = { at: [860, 470], radius: 70, colour: '#ffd9a0', glow: '#ff9b4a' }
// far to near: the height of each ridge's middle line, how far its crests rise and fall, and its colour
const RIDGES = [
  { base: 470, swell: 40, colour: '#6a4b6e' },
  { base: 520, swell: 50, colour: '#4a3a56' },
  { base: 580, swell: 55, colour: '#2c2a3a' },
  { base: 645, swell: 45, colour: '#161722' },
]
const WAVES = 4
const SEED = 1138
const LOGO = { size: [400, 200], text: 'THE HILLS', points: 84, fill: '#ffd100', edge: '#000000', stroke: 4, shadow: 8 }

const run = (file: string, args: string[], env: Record<string, string | undefined>) => new Promise<void>((done, fail) =>
  execFile(file, args, { env, maxBuffer: 1 << 26 }, (e, stdout, stderr) => (e ? fail(new Error(`${path.basename(file)} ${args.join(' ')} failed:\n${stdout}${stderr}`)) : done())))

// a roll from 0 to 1, the same rolls every time from the same seed
const rolls = (seed: number) => {
  let s = seed >>> 0
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32)
}

const { env, magick } = resolve(root, process.env)
if (!magick) throw new Error('the loading screen is drawn by ImageMagick, and there is no magick (yarn health)')

const roll = rolls(SEED)
const ridges = RIDGES.flatMap(r => {
  const waves = Array.from({ length: WAVES }, (_, i) => ({ length: WIDTH / (1 + i + roll() * 1.5), phase: roll() * Math.PI * 2, weight: 1 / (1 + i) }))
  const total = waves.reduce((a, w) => a + w.weight, 0)
  const points: string[] = []
  for (let x = 0; x <= WIDTH; x += 8) {
    const y = r.base - r.swell * waves.reduce((a, w) => a + w.weight * Math.sin((x / w.length) * Math.PI * 2 + w.phase), 0) / total
    points.push(`${x},${y.toFixed(1)}`)
  }
  points.push(`${WIDTH},${HEIGHT}`, `0,${HEIGHT}`)
  return ['-fill', r.colour, '-draw', `polygon ${points.join(' ')}`]
})
const sun = [
  '(', '-size', `${WIDTH}x${HEIGHT}`, 'xc:none', '-fill', SUN.glow,
  '-draw', `circle ${SUN.at[0]},${SUN.at[1]} ${SUN.at[0] + SUN.radius * 2.5},${SUN.at[1]}`, '-blur', `0x${SUN.radius}`, ')', '-composite',
  '-fill', SUN.colour, '-draw', `circle ${SUN.at[0]},${SUN.at[1]} ${SUN.at[0] + SUN.radius},${SUN.at[1]}`,
]
const splash = path.join(here, 'splash.webp')
await run(magick, ['-size', `${WIDTH}x${HEIGHT}`, `gradient:${SKY.top}-${SKY.bottom}`, ...sun, ...ridges, '-quality', '85', splash], env)
console.log('wrote', path.relative(root, splash))

const logo = path.join(here, 'logo.webp')
const font = path.join(here, '..', 'fonts', 'BarlowSemiCondensed-Bold.ttf')
const words = ['-font', font, '-pointsize', String(LOGO.points), '-gravity', 'center']
const canvas = ['-size', `${LOGO.size[0]}x${LOGO.size[1]}`, 'xc:none']
await run(magick, [
  '(', ...canvas, ...words, '-fill', '#000000', '-annotate', '+0+0', LOGO.text, '-blur', `0x${LOGO.shadow}`, ')',
  '(', ...canvas, ...words, '-fill', LOGO.fill, '-stroke', LOGO.edge, '-strokewidth', String(LOGO.stroke), '-annotate', '+0+0', LOGO.text,
  '-stroke', 'none', '-annotate', '+0+0', LOGO.text, ')',
  '-composite', '-define', 'webp:lossless=true', logo,
], env)
console.log('wrote', path.relative(root, logo))
