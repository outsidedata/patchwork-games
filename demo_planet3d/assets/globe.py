# Draws the two maps the demo's planet is made from: globe.png, its heights (red the high byte, green the low, LO to HI metres), and
# biomes.png, how much of each biome stands where (red desert, green jungle, blue mountains, alpha ice). Both are the whole planet, 180 west
# to 180 east and the north pole down to the south. The land is the Earth's, its heights drawn for a planet of 30 km; the biomes are painted
# here by hand, as shapes of latitude and longitude. To make another planet, paint over either one, or write another of these.
#
#   python3 globe.py <tiles>   <tiles> holds the 256 zoom-4 tiles of https://registry.opendata.aws/terrain-tiles (terrarium), as <x>-<y>.png:
#                              https://s3.amazonaws.com/elevation-tiles-prod/terrarium/4/<x>/<y>.png
import sys, os
import numpy as np
from PIL import Image, ImageDraw
LO, HI, R = -400, 1800, 30000
src, here = sys.argv[1], os.path.dirname(os.path.abspath(__file__))
M = np.zeros((4096, 4096))
for x in range(16):
    for y in range(16):
        a = np.asarray(Image.open(f'{src}/{x}-{y}.png').convert('RGB')).astype(float)
        M[y*256:y*256+256, x*256:x*256+256] = a[..., 0]*256 + a[..., 1] + a[..., 2]/256 - 32768
W, H = 4096, 2048
lat = np.radians(90 - (np.arange(H) + .5) * 180 / H); l = np.clip(lat, -np.radians(85), np.radians(85))
my = (1 - np.log(np.tan(l) + 1/np.cos(l)) / np.pi) / 2 * 4096 - .5
y0 = np.clip(np.floor(my).astype(int), 0, 4094); f = (my - y0)[:, None]
E = M[y0] * (1 - f) + M[y0 + 1] * f
deg = np.degrees(lat)
for i in range(H): # the tiles stop at 85: each pole is one height
    if abs(deg[i]) > 84.5:
        t = min(1, (abs(deg[i]) - 84.5) / 3); E[i] = E[i] * (1 - t) + (-4000 if deg[i] > 0 else 2800) * t
p = np.pad(E, 2, 'edge'); mid = np.median(np.lib.stride_tricks.sliding_window_view(p, (5, 5)), axis=(2, 3))
E = np.where((np.abs(E - mid) > 3500) | (E > 8849), mid, E)
# dry land under the sea's level (the Dead Sea, the Caspian's shore): only what the ocean reaches is sea, and the rest stands over it
wet = E < 0; sea = np.zeros_like(wet); sea[1024, 1024] = wet[1024, 1024] # the Atlantic, on the equator
assert sea.any()
while True:
    n = sea | np.roll(sea, 1, 1) | np.roll(sea, -1, 1); n[1:] |= sea[:-1]; n[:-1] |= sea[1:]; n &= wet
    for _ in range(40):
        m = n | np.roll(n, 1, 1) | np.roll(n, -1, 1); m[1:] |= n[:-1]; m[:-1] |= n[1:]; n = m & wet
    if (n == sea).all(): break
    sea = n
E = np.where(wet & ~sea, 4, E)
def blur(a, r, wrap=True):
    k = np.exp(-.5 * (np.arange(-3*r, 3*r+1) / r) ** 2); k /= k.sum(); q = 3 * r
    p = np.pad(a, ((q, q), (0, 0)), 'edge'); p = sum(p[i:i + a.shape[0]] * k[i] for i in range(2*q+1))
    p = np.pad(p, ((0, 0), (q, q)), 'wrap'); return sum(p[:, i:i + a.shape[1]] * k[i] for i in range(2*q+1))
shrink = lambda a: a.reshape(a.shape[0]//4, 4, a.shape[1]//4, 4).mean(axis=(1, 3))
e = shrink(E); w, h = 1024, 512
land = np.clip(e, 0, None)
# heights for a small planet: lifted near the shore, so the coast is no flat, and the high ground brought down
high = np.where(e > 0, 720 * (land / 6000) ** .72 + 5 * np.clip(land / 20, 0, 1), -320 * (np.clip(-e, 0, None) / 5500) ** .55)
soft = blur(high, 3); steep = np.clip(land / 2500, 0, 1)
high = np.where(e > 0, np.maximum(high * (1 - steep) + soft * steep, 3), high * .5 + soft * .5)
high = np.where((e <= 0), np.minimum(high, -2), high)
la = (90 - (np.arange(h) + .5) * 180 / h)[:, None] * np.ones((1, w))
s = np.hypot(*np.gradient(high, np.pi * R / h)) # over the ball, near enough away from the poles
mid = (np.abs(la) < 65) & (high > 0); print('land steepness, degrees: middle %.1f, top 1%% %.1f' % tuple(np.degrees(np.arctan(np.percentile(s[mid], [50, 99])))), 'highest', round(high.max()))
v = np.round((high - LO) / (HI - LO) * 65535).astype(int)
Image.fromarray(np.stack([v >> 8, v & 255, np.zeros_like(v)], -1).astype(np.uint8), 'RGB').save(f'{here}/globe.png')
def blobs(ps, r=5):
    m = Image.new('L', (w, h), 0); d = ImageDraw.Draw(m)
    for p in ps: d.polygon([((lo + 180) / 360 * w, (90 - a) / 180 * h) for a, lo in p], fill=255)
    return blur(np.asarray(m) / 255., r)
desert = blobs([
  [(33,-10),(31,10),(30,32),(20,37),(15,35),(15,-16),(27,-14)], [(32,36),(33,45),(26,51),(22,59),(14,52),(13,44),(22,39)], [(36,52),(35,61),(27,64),(26,57)],
  [(30,69),(28,74),(24,72),(24,67)], [(41,76),(42,90),(45,106),(41,110),(37,100),(36,80)], [(-19,122),(-19,136),(-25,142),(-31,140),(-31,122),(-24,115)],
  [(37,-118),(36,-110),(30,-105),(26,-103),(31,-116)], [(-17,-71),(-18,-69),(-28,-69),(-28,-71)], [(-17,12),(-22,21),(-28,21),(-28,15)], [(45,54),(46,66),(39,66),(38,54)]])
jungle = blobs([
  [(8,-77),(5,-52),(-2,-44),(-12,-50),(-15,-62),(-10,-76),(0,-80)], [(6,9),(5,28),(-4,30),(-6,14),(3,9)], [(20,95),(22,107),(8,109),(1,104),(7,97)], [(7,115),(5,119),(-4,117),(-3,109),(2,109)],
  [(5,95),(-5,106),(-6,104),(2,96)], [(-1,131),(-5,146),(-10,150),(-8,138)], [(18,-95),(16,-84),(8,-80),(14,-92)]])
rough = np.clip(E, 0, None).reshape(h, 4, w, 4).std(axis=(1, 3)); mount = np.clip((blur(rough, 2) - 70) / 300, 0, 1)
cold = np.abs(la) + land / 150; ice = blur(np.clip((cold - 72) / 6, 0, 1) * (np.abs(la) > 58), 3)
Image.fromarray((np.stack([desert, jungle, mount, ice], -1) * 255).round().clip(0, 255).astype(np.uint8), 'RGBA').save(f'{here}/biomes.png')
