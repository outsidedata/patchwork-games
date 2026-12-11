// The gym's item icons, photographed from the library's pro-ng kit: `node games/demo_rpg3d/assets/icons/icons.mjs
// [name ...]` (every icon when none is named). Each item of gym.inventory.json that has a kit item below is built and
// shot alone on nothing by the library's `yarn kitbash:view <kind> <views> --transparent` (PATCHWORK_LIBRARY, else
// ~/patchwork-library), with `set`'s keys over its defaults, from `eye` looking at `at` (the kit item's metres: x east, y north, z up). The shot is cut to
// what was drawn, turned `turn` degrees (a blade laid corner to corner), set in the middle of a square with `pad` of its
// side left round it, and written here as <item>.png, SIZE pixels a side, see-through wherever the item isn't. MAGICK
// names ImageMagick's binary where it isn't `magick`.
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';

const SIZE = 128;
const here = import.meta.dirname;
const library = process.env.PATCHWORK_LIBRARY || join(homedir(), 'patchwork-library');
const magick = process.env.MAGICK || 'magick';

// each item by its id in gym.inventory.json: the kit item photographed for it and how
const ICONS = {
  gold: { kind: 'fantasy/mmo/loot/coin_purse', eye: [0.25, -0.5, 0.4], at: [0, 0, 0.06], turn: 0, pad: 0.1 },
  boneShard: { kind: 'fantasy/mmo/loot/bone', eye: [0.15, -0.35, 0.5], at: [0, 0, 0.02], turn: -35, pad: 0.08 },
  rottenCloth: { kind: 'fantasy/mmo/crafting/cloth_bolt', eye: [0.5, -1.0, 0.8], at: [0, 0, 0.1], turn: 0, pad: 0.08 },
  ironBar: { kind: 'fantasy/mmo/crafting/iron_bar', eye: [0.25, -0.5, 0.4], at: [0, 0, 0.03], turn: 0, pad: 0.08 },
  apprenticeWand: { kind: 'fantasy/mmo/weapons/wand', eye: [0.12, -0.6, 0.18], at: [0, 0, 0.16], turn: 45, pad: 0.06 },
  barrowBlade: { kind: 'fantasy/mmo/barrow_boss/king_greatsword', eye: [0.6, -2.6, 0.75], at: [0, 0, 0.7], turn: 45, pad: 0.04 },
  ironSword: { kind: 'fantasy/mmo/weapons/sword', eye: [0.4, -1.9, 0.55], at: [0, 0, 0.48], turn: 45, pad: 0.04 },
  rustySword: { kind: 'fantasy/mmo/weapons/sword', set: { Made: 'rusty' }, eye: [0.4, -1.9, 0.55], at: [0, 0, 0.48], turn: 45, pad: 0.04 },
  graveRing: { kind: 'fantasy/mmo/loot/grave_ring', eye: [0.02, 0.07, 0.06], at: [0, 0, 0.004], turn: 0, pad: 0.1 },
  leatherJerkin: { kind: 'fantasy/mmo/crafting/leather_jerkin', eye: [0.2, 1.6, 0.55], at: [0, 0, 0.31], turn: 0, pad: 0.06 },
};

// the abilities and the effects' tags, which are no thing to photograph: each drawn as drawn/<name>.svg here, and
// written as <name>.png, SIZE pixels a side
const DRAWN = readdirSync(join(here, 'drawn')).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4));

const only = process.argv.slice(2);
for (const id of only) if (!ICONS[id] && !DRAWN.includes(id)) throw new Error(`icons: no icon for ${id}; it has ${[...Object.keys(ICONS), ...DRAWN].join(', ')}`);
for (const name of DRAWN) {
  if (only.length && !only.includes(name)) continue;
  execFileSync(magick, ['-background', 'none', join(here, 'drawn', `${name}.svg`), '-resize', `${SIZE}x${SIZE}`, join(here, `${name}.png`)], { stdio: 'inherit' });
  console.log(`icons: ${join(here, `${name}.png`)}`);
}
const work = join(tmpdir(), 'demo_rpg3d-icons');
mkdirSync(work, { recursive: true });
for (const [id, icon] of Object.entries(ICONS)) {
  if (only.length && !only.includes(id)) continue;
  const views = join(work, `${id}.views.json`);
  writeFileSync(views, JSON.stringify({ views: [{ name: 'icon', eye: icon.eye, at: icon.at, expect: `${id}'s icon` }] }));
  // `set`: the kit item's keys built over its defaults (kitbash:view's `--set`), a rusted sword say
  const sets = Object.entries(icon.set ?? {})
  execFileSync('yarn', ['--cwd', library, 'kitbash:view', icon.kind, views, '--transparent', ...sets.map(([k, v]) => `--set=${k}=${v}`)], { stdio: 'inherit' });
  const setTag = sets.map(([k, v]) => `-${k}-${String(v).replace(/[^A-Za-z0-9.]+/g, '_')}`).join('');
  const shot = join(tmpdir(), 'pro-ng-kitbash', `${icon.kind.replace(/\//g, '--')}-material-transparent${setTag}`, 'icon.png');
  const inner = Math.round(SIZE * (1 - 2 * icon.pad));
  execFileSync(magick, [shot, '-trim', '+repage', '-background', 'none', '-rotate', String(icon.turn), '-trim', '+repage',
    '-resize', `${inner}x${inner}`, '-gravity', 'center', '-extent', `${SIZE}x${SIZE}`, join(here, `${id}.png`)], { stdio: 'inherit' });
  console.log(`icons: ${join(here, `${id}.png`)}`);
}
