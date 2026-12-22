# Draws the gunfighter's ability icons beside this script, 128 pixels square in the style of the others:
#   python3 games/demo_rpgroom/assets/icons/gunfighter.icons.py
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


STEEL, EDGE, BRASS, LEAD = (58, 62, 70, 255), (14, 14, 18, 255), (222, 170, 62, 255), (150, 152, 160, 255)


def pistol(d, x, y):
    # the slide, the frame under it, the grip and the trigger guard, pointing right
    box(d, (x, y, x + 62, y + 16), 3, STEEL, EDGE)
    box(d, (x + 4, y + 14, x + 44, y + 24), 3, (40, 42, 48, 255), EDGE)
    poly(d, [(x + 4, y + 22), (x + 26, y + 22), (x + 20, y + 56), (x - 4, y + 56)], (40, 42, 48, 255), EDGE)
    d.arc([(x + 22) * S, (y + 18) * S, (x + 42) * S, (y + 40) * S], 0, 180, fill=EDGE, width=3 * S)


def round_(d, x, y, long, wide, tip):
    # a cartridge pointing right: its case, and its bullet
    box(d, (x, y, x + long, y + wide), 3, BRASS, (110, 74, 14, 255))
    poly(d, [(x + long, y + 1), (x + long + tip * 0.6, y + 2), (x + long + tip, y + wide / 2), (x + long + tip * 0.6, y + wide - 2), (x + long, y + wide - 1)], LEAD, (60, 60, 66, 255), 2)


def flash(d, x, y, r, fill):
    pts = []
    for i in range(16):
        a = i * math.pi / 8
        k = r if i % 2 == 0 else r * 0.45
        pts.append((x + math.cos(a) * k, y + math.sin(a) * k))
    poly(d, pts, fill, (170, 80, 10, 255), 2)


# shot: the pistol, and the flash at its muzzle
im, d = ground((74, 84, 98), (18, 20, 26))
flash(d, 100, 46, 20, (255, 214, 92, 255))
pistol(d, 26, 38)
save(im, 'shot')

# fan: three rounds one over the other, each with the streak behind it
im, d = ground((120, 76, 24), (34, 18, 6))
for y in (26, 56, 86):
    round_(d, 26, y, 52, 16, 22)
    line(d, [(12, y + 8), (20, y + 8)], (255, 226, 150, 255), 4)
save(im, 'fan')

# heavyRound: one long round, and the burst it drives in
im, d = ground((116, 28, 30), (34, 8, 10))
flash(d, 104, 64, 22, (255, 190, 80, 255))
round_(d, 14, 50, 62, 28, 30)
save(im, 'heavyRound')

# steady: the sights lined up, a ring and its cross on the mark
im, d = ground((40, 88, 96), (8, 22, 26))
for r in (38, 22):
    d.ellipse([(64 - r) * S, (64 - r) * S, (64 + r) * S, (64 + r) * S], outline=(214, 244, 250, 255), width=5 * S)
for a, b in (((64, 14), (64, 40)), ((64, 88), (64, 114)), ((14, 64), (40, 64)), ((88, 64), (114, 64))):
    line(d, [a, b], (214, 244, 250, 255), 5)
d.ellipse([(64 - 6) * S, (64 - 6) * S, (64 + 6) * S, (64 + 6) * S], fill=(255, 92, 72, 255))
save(im, 'steady')
