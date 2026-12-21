# Draws the brawler's ability icons beside this script, 128 pixels square in the style of the others:
#   python3 games/demo_rpgroom/assets/icons/brawler.icons.py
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


SKIN, EDGE = (236, 182, 132, 255), (74, 34, 16, 255)

# fists: a closed fist, its four knuckles and the thumb across them
im, d = ground((132, 58, 30), (40, 14, 8))
box(d, (44, 84, 86, 116), 6, (176, 40, 36, 255), EDGE)
for i in range(4):
    box(d, (28 + i * 18, 26, 47 + i * 18, 70), 9, SKIN, EDGE)
box(d, (28, 54, 100, 92), 12, SKIN, EDGE)
box(d, (24, 56, 74, 76), 10, SKIN, EDGE)
save(im, 'fists')


def leg(d, hip, knee, foot, toe):
    line(d, [hip, knee, foot], EDGE, 25)
    line(d, [foot, toe], EDGE, 19)
    line(d, [hip, knee, foot], (70, 96, 150, 255), 19)
    line(d, [foot, toe], SKIN, 13)


# kicks: a leg swung round, the arc it cuts behind it
im, d = ground((116, 80, 22), (34, 20, 6))
for r, a in ((50, 120), (42, 190)):
    d.arc([(64 - r) * S, (66 - r) * S, (64 + r) * S, (66 + r) * S], 150, 330, fill=(255, 214, 120, a), width=6 * S)
leg(d, (30, 100), (56, 74), (94, 50), (100, 34))
save(im, 'kicks')

# mmaKick: a leg driven straight in, and the burst where it lands
im, d = ground((120, 26, 40), (36, 6, 14))
poly(d, [(98, 26), (102, 48), (122, 44), (108, 62), (122, 80), (102, 78), (98, 100), (88, 80), (70, 92), (78, 64), (70, 36), (88, 46)], (255, 206, 84, 255), (150, 70, 10, 255), 2)
leg(d, (18, 84), (48, 70), (84, 64), (90, 46))
save(im, 'mmaKick')

# taunt: an open hand beckoning, two marks of its waving
im, d = ground((52, 74, 120), (12, 18, 36))
for i in range(4):
    top = (34, 26, 28, 38)[i]
    box(d, (36 + i * 15, top, 52 + i * 15, 76), 8, SKIN, EDGE)
box(d, (36, 62, 97, 106), 14, SKIN, EDGE)
box(d, (20, 60, 46, 78), 9, SKIN, EDGE)
for r in (0, 9):
    d.arc([(84 + r) * S, (18 - r) * S, (108 + r) * S, (46 + r) * S], -60, 60, fill=(150, 196, 255, 255), width=4 * S)
save(im, 'taunt')
