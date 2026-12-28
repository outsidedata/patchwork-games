# /// script
# dependencies = ["fonttools"]
# ///
# Cuts the typefaces the `stagerally` and `grandhotel` scenes are set in, each to fonts/<name>.ttf.
# Run from the repo's root:
#   uv run games/demo_gameui/assets/fonts.py
# Both families are Google Fonts' variable fonts, under the SIL Open Font License, which lets a game ship
# them with the licence beside them: it is written to fonts/OFL-<family>.txt. The loader installs a font
# file under one name and asks for no weight or width of it, so each cut the scenes draw with is fixed
# here, at the `axes` CUTS gives, and is a file of its own.
import io
import urllib.parse
import urllib.request
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

OUT = Path(__file__).parent / 'fonts'
FROM = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
CUTS = {
    # Archivo: `wdth` 62 to 125, `wght` 100 to 900.
    'rally-wide': ('archivo', 'Archivo-Italic[wdth,wght].ttf', {'wdth': 125, 'wght': 900}),
    'rally-narrow': ('archivo', 'Archivo[wdth,wght].ttf', {'wdth': 75, 'wght': 600}),
    # Bodoni Moda: `opsz` 6 to 96, the size it is drawn for, `wght` 400 to 900.
    'hotel-display': ('bodonimoda', 'BodoniModa[opsz,wght].ttf', {'opsz': 96, 'wght': 400}),
    'hotel-italic': ('bodonimoda', 'BodoniModa-Italic[opsz,wght].ttf', {'opsz': 28, 'wght': 500}),
    'hotel-text': ('bodonimoda', 'BodoniModa[opsz,wght].ttf', {'opsz': 11, 'wght': 500}),
}


def fetch(path):
    return urllib.request.urlopen(urllib.request.Request(FROM + urllib.parse.quote(path), headers={'User-Agent': 'font-fetch/1.0'}), timeout=60).read()


OUT.mkdir(exist_ok=True)
for name, (family, file, axes) in CUTS.items():
    instantiateVariableFont(TTFont(io.BytesIO(fetch(f'{family}/{file}'))), axes).save(OUT / f'{name}.ttf')
    print(f'wrote fonts/{name}.ttf')
for family in sorted({family for family, _, _ in CUTS.values()}):
    (OUT / f'OFL-{family}.txt').write_bytes(fetch(f'{family}/OFL.txt'))
    print(f'wrote fonts/OFL-{family}.txt')
