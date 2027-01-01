"""Turns countries.py's renders into the files the country pages use.

    python export-countries.py RENDERS     india-tall.png and india.png -> site/countries/pictures
                                           bank.png and the other things -> thing-bank.webp
"""
import sys
from pathlib import Path

from PIL import Image, ImageChops

OUT = Path(__file__).resolve().parents[3] / 'site/countries/pictures'
OUT.mkdir(exist_ok=True)
HOMES = ('india', 'the-philippines', 'mexico', 'vietnam', 'the-dominican-republic', 'colombia', 'kenya', 'pakistan', 'bangladesh', 'canada', 'the-uk')
for name in HOMES:
    tall, wide = (Path(sys.argv[1]) / f'{name}{end}.png' for end in ('-tall', ''))
    out = lambda end: OUT / f'send-money-to-{name}{end}'
    if tall.exists():
        im = Image.open(tall).convert('RGB').resize((1160, 1400), Image.LANCZOS)
        im.save(out('-tall.webp'), quality=84, method=6)
        im.resize((720, 869), Image.LANCZOS).save(out('-small.webp'), quality=80, method=6)
    if wide.exists():
        im = Image.open(wide).convert('RGB')
        im.resize((960, 540), Image.LANCZOS).save(out('-wide.webp'), quality=84, method=6)
        im.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652)).save(out('.jpg'), quality=88, optimize=True, progressive=True)


def fade(size, edge):
    """White, going to black over `edge` pixels at the sides, so no shadow ends in a straight line."""
    ramp = lambda n: [min(255, int(255 * min(i, n - 1 - i) / edge)) for i in range(n)]
    x, y = Image.new('L', (size[0], 1)), Image.new('L', (1, size[1]))
    x.putdata(ramp(size[0])); y.putdata(ramp(size[1]))
    return ImageChops.multiply(x.resize(size), y.resize(size))


for src in Path(sys.argv[1]).glob('*.png'):
    im = Image.open(src)
    if im.mode != 'RGBA' or src.stem.removesuffix('-tall') in HOMES:
        continue
    # Cut to the thing itself, with room for its shadow.
    left, top, right, bottom = im.getchannel('A').point(lambda a: 255 if a > 236 else 0).getbbox()
    room = 0 if src.stem.startswith(('globe', 'timer', 'ask')) else round(im.width * .07)
    im = im.crop((max(0, left - room), max(0, top - room // 3), min(im.width, right + room), min(im.height, bottom + room)))
    if room:
        soft = ImageChops.multiply(im.getchannel('A').point(lambda a: max(0, a - 12)), fade(im.size, room))
        solid = im.getchannel('A').point(lambda a: a if a > 200 else 0)
        im.putalpha(ImageChops.lighter(soft, solid))
    im.thumbnail((820, 820), Image.LANCZOS)
    im.save(OUT / f'thing-{src.stem}.webp', quality=86, method=6, alpha_quality=90)
    print(src.stem, im.size)
