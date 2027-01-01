"""Makes img/*.jpg, the three app screens the film shows. Run again when the app's look changes:

    uv run --with pillow python screens.py

The screens come from the website, which has no status bar, so each one moves down and gets the
time and battery off an older iPhone picture: the 3D phone's camera would cover its top row.
No company's name or price may show, because Wise's yes covers the app only. So the price rows on
Compare are blank (../blog/covers draws them) and the markup scene uses the TrueCost tool, which
adds up a transfer somebody typed in.
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFont

here = Path(__file__).parent
root = here.parents[1]
W, H, DOWN = 1320, 2868, 150
bar = Image.open(root / 'docs/store/screenshots/iphone-6.9/3-quote.png').convert('RGB').crop((150, 60, 1230, 150))
paper = Image.new('RGB', bar.size, bar.getpixel((0, 0)))
ink = ImageChops.difference(bar, paper).convert('L').point(lambda v: 255 if v > 90 else int(v * 255 / 90))


def screen(im, name, already_down=0):
    im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
    down = DOWN - round(already_down * W / 1100)
    out = Image.new('RGB', (W, H), im.getpixel((6, 3)))
    out.paste(im, (0, down))
    out.paste(bar, (150, 60), ink)
    out.save(here / 'img' / f'{name}.jpg', quality=92)


def compare():
    """The blank rows, longest amount first, with the app's own label on the top one."""
    im = open_('marketing/blog/covers/art/compare-in.png')
    d = ImageDraw.Draw(im)
    for y, now in ((1681, 275), (2034, 235)):
        d.rectangle((90, y + 138, 400, y + 204), fill='#ffffff')
        d.rounded_rectangle((93, y + 142, 93 + now, y + 200), 24, fill='#bfe0d3')
    d.text((1007, 1294 + 83), 'RemitBridge choice', '#ffffff', ImageFont.truetype(str(root / 'site/fonts/PlusJakartaSans_600SemiBold.ttf'), 32), anchor='rm')
    return im


def open_(source):
    return Image.open(root / source).convert('RGB')


(here / 'img').mkdir(exist_ok=True)
screen(open_('site/screens/scan.webp'), 'scan')
screen(open_('site/screens/true-cost.webp'), 'true-cost')
screen(compare(), 'compare', already_down=110)
