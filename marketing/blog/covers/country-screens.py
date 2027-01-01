"""The app's Compare form, set to one country, for the phones on the country pages.

    python country-screens.py [OUT]     writes art/compare-<code>.png

It starts from the real screen (site/screens/compare.webp). The form is the app's own; only the
"To" field changes. Everything under it is a blank card, because those rows are companies' prices,
and no company's price goes on a public page (D321).
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / 'art'
font = lambda size, w='600SemiBold': ImageFont.truetype(str(ROOT / f'site/fonts/PlusJakartaSans_{w}.ttf'), size)
COUNTRIES = {'in': 'India', 'ph': 'Philippines', 'mx': 'Mexico', 'vn': 'Vietnam', 'do': 'Dom. Republic', 'co': 'Colombia',
             'ke': 'Kenya', 'pk': 'Pakistan', 'bd': 'Bangladesh', 'ca': 'Canada', 'gb': 'UK'}
INK, LINE, BAR, MINT = '#1c2024', '#e2e8e5', '#e8eeeb', '#bfe0d3'


def screen(code, name):
    im = Image.open(ROOT / 'site/screens/compare.webp').convert('RGB')
    d = ImageDraw.Draw(im)
    if code != 'in':
        d.rectangle((592, 425, 985, 505), fill='#ffffff')
        flag = Image.open(ROOT / f'mobile/assets/flags/{code}@3x.png').convert('RGBA').resize((60, 40), Image.LANCZOS)
        mask = Image.new('L', flag.size, 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, 59, 39), 5, fill=255)
        im.paste(flag, (601, 442), mask)
        d.rounded_rectangle((601, 442, 660, 481), 5, outline='#d5dbd8', width=2)
        d.text((680, 463), name, INK, font(42), anchor='lm')
    d.rectangle((0, 1005, 1100, 2390), fill='#f9fafb')
    for i, (a, b) in enumerate(((300, 260), (380, 240), (180, 250), (260, 235))):
        y = 1050 + i * 335
        d.rounded_rectangle((40, y, 1060, y + 290), 32, fill='#ffffff', outline=LINE, width=3)
        d.rounded_rectangle((90, y + 52, 90 + a, y + 84), 16, fill=BAR)
        d.rounded_rectangle((90, y + 124, 90 + b, y + 178), 22, fill=MINT)
        d.rounded_rectangle((90, y + 214, 90 + 330, y + 240), 13, fill=BAR)
        d.line((985, y + 218, 1013, y + 218), fill='#14705a', width=5)
        d.line((1003, y + 207, 1014, y + 218, 1003, y + 229), fill='#14705a', width=5, joint='curve')
    im.save(OUT / f'compare-{code}.png', optimize=True)


for code, name in COUNTRIES.items():
    screen(code, name)
