"""Turns countries.py's renders into the files the country pages use.

    python export-countries.py RENDERS     india-tall.png and india.png -> site/countries/pictures
"""
import sys
from pathlib import Path

from PIL import Image

OUT = Path(__file__).resolve().parents[3] / 'site/countries/pictures'
OUT.mkdir(exist_ok=True)
for name in ('india', 'the-philippines', 'mexico'):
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
