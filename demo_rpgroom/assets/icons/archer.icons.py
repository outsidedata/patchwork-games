# Draws the archer's ability icons beside this script, 128 pixels square in the style of the others:
#   python3 games/demo_rpgroom/assets/icons/archer.icons.py
import math
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
S = 4  # drawn this many times as big, then brought down
N = 128


def ground(inner, outer):
    im = Image.new('RGBA', (N * S, N * S), outer + (255,))
    d = ImageDraw.Draw(im)
    for i in range(48):
        k = i / 47
        c = tuple(int(outer[j] + (inner[j] - outer[j]) * k) for j in range(3))
        m = (5 + i * 0.9) * S
        d.rounded_rectangle([m, m, N * S - m, N * S - m], radius=6 * S, fill=c + (255,))
    return im, d


def poly(d, pts, fill, edge=None, width=3):
    p = [(x * S, y * S) for x, y in pts]
    d.polygon(p, fill=fill)
    if edge:
        d.line(p + [p[0], p[1]], fill=edge, width=width * S, joint='curve')


def box(d, b, r, fill, edge, width=3):
    d.rounded_rectangle([v * S for v in b], radius=r * S, fill=fill, outline=edge, width=width * S)


def line(d, pts, fill, width):
    d.line([(x * S, y * S) for x, y in pts], fill=fill, width=width * S, joint='curve')
    for x, y in (pts[0], pts[-1]):
        d.ellipse([(x - width / 2) * S, (y - width / 2) * S, (x + width / 2) * S, (y + width / 2) * S], fill=fill)


def save(im, name):
    im.resize((N, N), Image.LANCZOS).save(os.path.join(HERE, name + '.png'))


WOOD, EDGE, STEEL, VANE = (206, 176, 128, 255), (14, 14, 18, 255), (198, 204, 214, 255), (214, 72, 52, 255)


def arrow(d, x, y, long, head=14, wide=5):
    # an arrow pointing right: its shaft, its point and its vanes
    line(d, [(x, y), (x + long, y)], WOOD, wide)
    poly(d, [(x + long - 2, y - head * 0.6), (x + long + head, y), (x + long - 2, y + head * 0.6)], STEEL, EDGE, 2)
    for s in (-1, 1):
        poly(d, [(x, y), (x + 18, y), (x + 10, y + 9 * s), (x - 6, y + 9 * s)], VANE, EDGE, 2)


def bow(d, x, back):
    # a bow, its belly to the right, its string drawn `back`
    d.arc([(x - 46) * S, 16 * S, (x + 22) * S, 112 * S], -72, 72, fill=(92, 60, 34, 255), width=7 * S)
    line(d, [(x, 19), (x - back, 64), (x, 109)], (236, 236, 226, 255), 2)


# arrow: one in flight
im, d = ground((66, 104, 62), (14, 26, 14))
arrow(d, 26, 64, 66)
save(im, 'arrow')

# fullDraw: the bow drawn right back, the arrow on it
im, d = ground((108, 92, 40), (30, 22, 8))
bow(d, 76, 44)
arrow(d, 34, 64, 62, 12, 4)
save(im, 'fullDraw')

# broadhead: a wide point, close to
im, d = ground((116, 46, 40), (32, 10, 10))
line(d, [(14, 64), (66, 64)], WOOD, 9)
poly(d, [(60, 30), (114, 64), (60, 98), (72, 64)], STEEL, EDGE)
line(d, [(74, 64), (106, 64)], (120, 126, 138, 255), 3)
save(im, 'broadhead')
