# Cuts the photographs the `stagerally` and `grandhotel` scenes show, each to photos/<name>.webp.
# Run from the repo's root:
#   python3 games/demo_gameui/assets/photos.py              every one
#   python3 games/demo_gameui/assets/photos.py lobby ...    the ones named
# Each is fetched from Wikimedia Commons by the file name in PHOTOS, scaled to cover `size`, and cut there
# about `at`, the point of the photograph kept nearest the middle, as fractions across and down.
# Every one is CC0 or in the public domain, so a game may use them too: the names ending in (Unsplash) are
# CC0, and the ones with an LCCN number are Carol M. Highsmith's, from the Library of Congress.
import io
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from PIL import Image

OUT = Path(__file__).parent / 'photos'
COMMONS = 'https://commons.wikimedia.org/w/index.php?'
# Twice the size each is drawn at on the canvas: the rally's fill the screen, the hotel's fill an arch.
SCREEN = (2560, 1440)
ARCH = (880, 1040)

PHOTOS = {
    'rally-menu': dict(size=SCREEN, at=(0.5, 0.6), file='Misty Mountain Roads (Unsplash).jpg'),
    'red-canyon': dict(size=SCREEN, at=(0.5, 0.6), file='Road through the red desert (Unsplash).jpg'),
    'high-green': dict(size=SCREEN, at=(0.5, 0.6), file='Mountain highway (Unsplash).jpg'),
    'frost-fjord': dict(size=SCREEN, at=(0.5, 0.75), file='Winter Roads in Iceland (Unsplash).jpg'),
    'hunters-wood': dict(size=SCREEN, at=(0.5, 0.5), file='Driving on winding forest highway in California (Unsplash).jpg'),
    'lantern-coast': dict(size=SCREEN, at=(0.5, 0.6), file='Winding road near the seaside in Big Sur (Unsplash).jpg'),
    'lobby': dict(size=ARCH, at=(0.5, 0.45), file='Statue of Thomas Jefferson in the lobby of the historic Jefferson Hotel in Richmond, Virginia LCCN2011631272.tif'),
    'meridian-outside': dict(size=ARCH, at=(0.6, 0.5), file='The historic Willard Hotel, Washington, D.C LCCN2011631426.tif'),
    'meridian-inside': dict(size=ARCH, at=(0.4, 0.5), file='Willard Hotel restaurant, following a wholesale restoration of the historic hotel in Washington, D.C LCCN2011633463.tif'),
    'harbour-outside': dict(size=ARCH, at=(0.45, 0.5), file='Historic hotel, Block Island, Rhode Island LCCN2011632108.tif'),
    'harbour-inside': dict(size=ARCH, at=(0.35, 0.5), file='Bar at the historic St. James Hotel, built in the 1870s in Red Wing, Minnesota LCCN2011633015.tif'),
    'belvedere-outside': dict(size=ARCH, at=(0.5, 0.4), file='Detail of the historic Adolphus Hotel in downtown Dallas, Texas LCCN2014632599.tif'),
    'belvedere-inside': dict(size=ARCH, at=(0.5, 0.5), file='Restaurant located on the top floor of the historic Bellevue Hotel, Broad and Walnut Streets, Philadelphia, Pennsylvania LCCN2011631402.tif'),
}


# The photograph's bytes, asked for wide enough for its cut. Commons answers 429 when it is asked for too
# much at once, so each is asked for a few seconds after the last, and again after a longer wait.
def fetch(photo):
    wide = 3840 if photo['size'] == SCREEN else 1920
    url = COMMONS + urllib.parse.urlencode({'title': 'Special:Redirect/file/' + photo['file'], 'width': wide})
    for wait in (20, 60, None):
        time.sleep(4)
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'photo-fetch/1.0'}), timeout=60).read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or wait is None:
                raise
            time.sleep(wait)


def cut(data, photo):
    img = Image.open(io.BytesIO(data)).convert('RGB')
    w, h = photo['size']
    k = max(w / img.width, h / img.height)
    img = img.resize((max(w, round(img.width * k)), max(h, round(img.height * k))), Image.LANCZOS)
    left = min(max(0, round(img.width * photo['at'][0] - w / 2)), img.width - w)
    top = min(max(0, round(img.height * photo['at'][1] - h / 2)), img.height - h)
    return img.crop((left, top, left + w, top + h))


if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    for name in sys.argv[1:] or PHOTOS:
        cut(fetch(PHOTOS[name]), PHOTOS[name]).save(OUT / f'{name}.webp', quality=84, method=6)
        print(f'wrote photos/{name}.webp')
