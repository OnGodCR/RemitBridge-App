"""Turns rendered covers into the three files a post uses.

    python export.py RENDERS [slug ...]     RENDERS/slug.png -> site/covers/slug.webp (1600x900),
                                            slug-small.webp (960x540) and slug.jpg (1200x630, for sharing)
"""
import sys
from pathlib import Path

from PIL import Image

OUT = Path(__file__).resolve().parents[3] / 'site/covers'
src, only = Path(sys.argv[1]), sys.argv[2:]
for png in sorted(src.glob('*.png')):
    if only and png.stem not in only:
        continue
    im = Image.open(png).convert('RGB')
    big = im.resize((1600, 900), Image.LANCZOS)
    big.save(OUT / f'{png.stem}.webp', quality=88, method=6)
    im.resize((960, 540), Image.LANCZOS).save(OUT / f'{png.stem}-small.webp', quality=86, method=6)
    big.resize((1200, 675), Image.LANCZOS).crop((0, 22, 1200, 652)).save(OUT / f'{png.stem}.jpg', quality=88, optimize=True, progressive=True)
    print(png.stem)
