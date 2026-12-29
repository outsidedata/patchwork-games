# /// script
# dependencies = ["fonttools"]
# ///
# Cuts the typefaces the designs' scenes are set in, each to fonts/<name>.ttf.
# Run from the repo's root:
#   uv run games/demo_gameui/assets/fonts.py                  every one
#   uv run games/demo_gameui/assets/fonts.py hearth-name ...  the ones named
# Every family is Google Fonts', under the SIL Open Font License, which lets a game ship
# them with the licence beside them: it is written to fonts/OFL-<family>.txt. The loader installs a font
# file under one name and asks for no weight or width of it, so each cut the scenes draw with is fixed
# here, at the `axes` CUTS gives, and is a file of its own; a family of one weight gives none. Only the letters of
# LETTERS are kept, since one of the families has thousands.
import io
import sys
import urllib.parse
import urllib.request
from pathlib import Path
from fontTools.subset import Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

OUT = Path(__file__).parent / 'fonts'
FROM = 'https://raw.githubusercontent.com/google/fonts/main/ofl/'
LETTERS = [*range(0x20, 0x250), *range(0x2010, 0x2028), 0x2030, 0x20ac, 0x2122, 0x2212]
CUTS = {
    # Archivo: `wdth` 62 to 125, `wght` 100 to 900.
    'rally-wide': ('archivo', 'Archivo-Italic[wdth,wght].ttf', {'wdth': 125, 'wght': 900}),
    'rally-narrow': ('archivo', 'Archivo[wdth,wght].ttf', {'wdth': 75, 'wght': 600}),
    # Bodoni Moda: `opsz` 6 to 96, the size it is drawn for, `wght` 400 to 900.
    'hotel-display': ('bodonimoda', 'BodoniModa[opsz,wght].ttf', {'opsz': 96, 'wght': 400}),
    'hotel-italic': ('bodonimoda', 'BodoniModa-Italic[opsz,wght].ttf', {'opsz': 28, 'wght': 500}),
    'hotel-text': ('bodonimoda', 'BodoniModa[opsz,wght].ttf', {'opsz': 11, 'wght': 500}),
    'hearth-name': ('almendra', 'Almendra-Bold.ttf', {}),
    # Alegreya: `wght` 400 to 900.
    'hearth-text': ('alegreya', 'Alegreya[wght].ttf', {'wght': 500}),
    'hearth-bold': ('alegreya', 'Alegreya[wght].ttf', {'wght': 700}),
    'hearth-italic': ('alegreya', 'Alegreya-Italic[wght].ttf', {'wght': 500}),
    # Cinzel: `wght` 400 to 900. EB Garamond: `wght` 400 to 800.
    'vigil-name': ('cinzel', 'Cinzel[wght].ttf', {'wght': 400}),
    'vigil-text': ('ebgaramond', 'EBGaramond[wght].ttf', {'wght': 450}),
    'vigil-italic': ('ebgaramond', 'EBGaramond-Italic[wght].ttf', {'wght': 450}),
    # M PLUS 1: `wght` 100 to 900.
    'azure-bold': ('mplus1', 'MPLUS1[wght].ttf', {'wght': 800}),
    'azure-text': ('mplus1', 'MPLUS1[wght].ttf', {'wght': 500}),
    # Saira: `wdth` 50 to 125, `wght` 100 to 900.
    'peri-wide': ('saira', 'Saira[wdth,wght].ttf', {'wdth': 125, 'wght': 300}),
    'peri-text': ('saira', 'Saira[wdth,wght].ttf', {'wdth': 100, 'wght': 500}),
    'peri-cond': ('saira', 'Saira[wdth,wght].ttf', {'wdth': 75, 'wght': 400}),
}


def fetch(path):
    return urllib.request.urlopen(urllib.request.Request(FROM + urllib.parse.quote(path), headers={'User-Agent': 'font-fetch/1.0'}), timeout=60).read()


OUT.mkdir(exist_ok=True)
names = sys.argv[1:] or list(CUTS)
for name in names:
    family, file, axes = CUTS[name]
    font = TTFont(io.BytesIO(fetch(f'{family}/{file}')))
    keep = Subsetter()
    keep.populate(unicodes=LETTERS)
    keep.subset(font)
    (instantiateVariableFont(font, axes) if axes else font).save(OUT / f'{name}.ttf')
    print(f'wrote fonts/{name}.ttf')
for family in sorted({CUTS[name][0] for name in names}):
    (OUT / f'OFL-{family}.txt').write_bytes(fetch(f'{family}/OFL.txt'))
    print(f'wrote fonts/OFL-{family}.txt')
