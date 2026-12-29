# /// script
# dependencies = ["pillow", "numpy", "scipy"]
# ///
# Makes the pictures of the four role-playing designs, each to rpg/<design>/<name>.webp. Run from the repo's root:
#   uv run games/demo_gameui/assets/rpgart.py                       every one
#   uv run games/demo_gameui/assets/rpgart.py hearthguard/hero ...  the ones named, or every one of a design named
# `rpgart.json` beside this holds the prompt and the seed of every picture. Each is drawn by the library's
# pro-ng/generated/make.mjs (PATCHWORK_LIBRARY, else ~/patchwork-library) on its ComfyUI server, which keeps what it
# draws in the library's cache and draws nothing twice; then it is cut here:
#   'whole'  the picture, scaled to `size` across
#   'tile'   the middle of it, turned over beside and under itself, so it repeats with no seam, `size` across
#   'figure' the figure on it, cut to its edges and scaled to `size` high
#   'sheet'  `grid` across and down of separate things, each cut out by its own outline, stood in the middle of a
#            square `size` across, and written as rpg/<design>/<name of it>.webp, by `names`, along each row
import json
import os
import subprocess
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps
from scipy import ndimage

HERE = Path(__file__).parent
LIBRARY = Path(os.environ.get('PATCHWORK_LIBRARY', Path.home() / 'patchwork-library'))
CACHE = Path(os.environ.get('PATCHWORK_CACHE', Path.home() / 'patchwork-cache')) / 'generated'
OUT = HERE / 'rpg'
ART = json.loads((HERE / 'rpgart.json').read_text())


def draw(name, a):
    ask = {'file': f'rpg_ui/{name}', 'prompt': a['prompt'], 'negative': a.get('negative', ''), 'seed': a['seed'], 'megapixels': a['megapixels'], 'aspect': a['aspect'], 'clean_edge': a.get('clean_edge')}
    subprocess.run(['node', str(LIBRARY / 'pro-ng/generated/make.mjs'), json.dumps(ask)], check=True, stdout=subprocess.DEVNULL)
    return Image.open(CACHE / f'rpg_ui/{name}.png').convert('RGBA')


def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, quality=88, method=4)


# The things on a sheet, in reading order: every patch of picture goes to the cell its middle is in.
def things(img, across, down):
    a = np.asarray(img)[..., 3] > 40
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=3))
    middles = ndimage.center_of_mass(a, lab, np.arange(1, n + 1))
    cell = np.full(n + 1, -1)
    for i, (y, x) in enumerate(middles, 1):
        cell[i] = min(down - 1, int(y / img.height * down)) * across + min(across - 1, int(x / img.width * across))
    owner = cell[lab]
    for i in range(across * down):
        mine = np.asarray(img).copy()
        mine[..., 3] = np.where(owner == i, mine[..., 3], 0)
        cut = Image.fromarray(mine)
        yield cut.crop(cut.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox())


# A whole picture with no see-through edge: the generator softens it, so its raggedest side is taken in, one
# row or column at a time, until all four are solid, and any point still see-through takes the colour of the nearest solid one.
def solid(img):
    a = np.asarray(img)[..., 3] > 250
    left, top, right, bottom = 0, 0, img.width, img.height
    while True:
        sides = [a[top:bottom, left].mean(), a[top, left:right].mean(), a[top:bottom, right - 1].mean(), a[bottom - 1, left:right].mean()]
        if min(sides) >= 0.98:
            break
        worst = sides.index(min(sides))
        left, top, right, bottom = left + (worst == 0), top + (worst == 1), right - (worst == 2), bottom - (worst == 3)
    img = img.crop((left, top, right, bottom))
    near = ndimage.distance_transform_edt(np.asarray(img)[..., 3] <= 250, return_distances=False, return_indices=True)
    return Image.fromarray(np.asarray(img)[..., :3][near[0], near[1]])


def cut(name, a, img):
    design = name.split('/')[0]
    if a['cut'] == 'whole':
        save(solid(img).resize((a['size'], round(img.height * a['size'] / img.width)), Image.LANCZOS), OUT / f'{name}.webp')
    elif a['cut'] == 'tile':
        img = solid(img)
        w, h = img.size
        img = img.crop((w // 8, h // 8, w - w // 8, h - h // 8)).resize((a['size'] // 2, a['size'] // 2), Image.LANCZOS)
        tile = Image.new('RGB', (a['size'], a['size']))
        half = a['size'] // 2
        for x, y, turned in ((0, 0, img), (half, 0, ImageOps.mirror(img)), (0, half, ImageOps.flip(img)), (half, half, ImageOps.flip(ImageOps.mirror(img)))):
            tile.paste(turned, (x, y))
        save(tile, OUT / f'{name}.webp')
    elif a['cut'] == 'figure':
        fig = img.crop(img.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
        save(fig.resize((round(fig.width * a['size'] / fig.height), a['size']), Image.LANCZOS), OUT / f'{name}.webp')
    else:
        for thing, called in zip(things(img, *a['grid']), a['names']):
            if called is None:
                continue
            k = (a['size'] - 8) / max(thing.size)
            thing = thing.resize((max(1, round(thing.width * k)), max(1, round(thing.height * k))), Image.LANCZOS)
            box = Image.new('RGBA', (a['size'], a['size']))
            box.paste(thing, ((a['size'] - thing.width) // 2, (a['size'] - thing.height) // 2))
            save(box, OUT / design / f'{called}.webp')


if __name__ == '__main__':
    asked = sys.argv[1:]
    for name, a in ART.items():
        if asked and not any(name == q or name.startswith(f'{q}/') for q in asked):
            continue
        cut(name, a, draw(name, a))
        print(f'wrote {name}', flush=True)
