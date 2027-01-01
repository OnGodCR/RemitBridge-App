"""The app's Compare form, set to one country, for the phones on the country pages.

    python country-screens.py [OUT]     writes art/compare-<code>.png

It starts from the real screen (site/screens/compare.webp). The form is the app's own; only the
"To" field changes. Everything under it is a blank card, because those rows are companies' prices,
and no company's price goes on a public page (D321). It also writes art/app-*.png, the app's other
screens for the blog's covers. Run it again whenever site/screens changes, and check the numbers
below: they are places in compare.webp.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / 'art'
font = lambda size, w='600SemiBold': ImageFont.truetype(str(ROOT / f'site/fonts/PlusJakartaSans_{w}.ttf'), size)
COUNTRIES = {'in': 'India', 'ph': 'Philippines', 'mx': 'Mexico', 'vn': 'Vietnam', 'do': 'Dom. Republic', 'co': 'Colombia',
             'ke': 'Kenya', 'pk': 'Pakistan', 'bd': 'Bangladesh', 'ca': 'Canada', 'gb': 'UK'}
INK, LINE, BAR, MINT = '#1c2024', '#e2e8e5', '#e8eeeb', '#bfe0d3'


def below_camera(im):
    """The screens have no status bar, so the 3D phone's camera would sit on the top buttons."""
    down = Image.new('RGB', im.size, im.getpixel((5, 2)))
    down.paste(im, (0, 110))
    return down


def screen(code, name):
    im = Image.open(ROOT / 'site/screens/compare.webp').convert('RGB')
    d = ImageDraw.Draw(im)
    if code != 'in':
        d.rectangle((580, 436, 975, 500), fill='#ffffff')
        flag = Image.open(ROOT / f'mobile/assets/flags/{code}@3x.png').convert('RGBA').resize((60, 40), Image.LANCZOS)
        mask = Image.new('L', flag.size, 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, 59, 39), 5, fill=255)
        im.paste(flag, (592, 448), mask)
        d.rounded_rectangle((592, 448, 651, 487), 5, outline='#d5dbd8', width=2)
        d.text((670, 467), name, INK, font(41), anchor='lm')
    d.rectangle((0, 1080, 1100, 2390), fill='#ffffff')
    d.rounded_rectangle((42, 1106, 790, 1136), 15, fill=BAR)
    # The top card is the app's lit green one, the rest are white, in the places the app puts them.
    top, box = 1184, (1020, 344)
    lit = Image.linear_gradient('L').resize(box)
    lit = ImageOps.colorize(lit, '#0f5a48', '#267c64')
    mask = Image.new('L', box, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, box[0] - 1, box[1] - 1), 50, fill=255)
    im.paste(lit, (40, top), mask)
    for i, (y, h, a, b) in enumerate(((1184, 344, 300, 320), (1571, 312, 300, 240), (1924, 358, 180, 250), (2324, 312, 260, 235))):
        line, sum_, arrow = ('#4f9a85', '#cfe8de', '#ffffff') if i == 0 else (BAR, MINT, '#14705a')
        if i:
            d.rounded_rectangle((40, y, 1060, y + h), 50, fill='#ffffff', outline=LINE, width=3)
        d.rounded_rectangle((93, y + 66, 93 + a, y + 98), 16, fill=line)
        d.rounded_rectangle((93, y + 142, 93 + b, y + 200), 24, fill=sum_)
        d.rounded_rectangle((93, y + 230, 93 + 325, y + 256), 13, fill=line)
        d.line((972, y + 242, 1000, y + 242), fill=arrow, width=5)
        d.line((990, y + 231, 1001, y + 242, 990, y + 253), fill=arrow, width=5, joint='curve')
    below_camera(im).save(OUT / f'compare-{code}.png', optimize=True)


for code, name in COUNTRIES.items():
    screen(code, name)
for name in ('scan', 'learn', 'scam-check'):
    below_camera(Image.open(ROOT / f'site/screens/{name}.webp').convert('RGB')).save(OUT / f'app-{name}.png', optimize=True)
