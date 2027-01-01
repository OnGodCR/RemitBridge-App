"""Draws the flat pictures the 3D scenes use: screens, receipts, the calendar and the world map.

Run once after changing it: python art.py [Hind.ttf] [land-110m.json from npm's world-atlas].
Nothing here shows a real company's screen or price. The receipt is the made-up one from the post.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '../../../site/fonts')
W = {500: '500Medium', 600: '600SemiBold', 700: '700Bold', 800: '800ExtraBold'}
f = lambda size, w=600: ImageFont.truetype(f'{FONTS}/PlusJakartaSans_{W[w]}.ttf', size)
GREEN, INK, QUIET, LINE, MINT = '#14705a', '#1c2024', '#53605c', '#c3d2cc', '#dcebe5'
save = lambda im, name: im.save(os.path.join(HERE, 'art', name), quality=92, optimize=True)


def screen(name, color, out, dark=False):
    """One plain app screen for everybody, so no company looks better than another."""
    im = Image.new('RGB', (900, 1920), '#ffffff')
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 900, 620), fill=color)
    size = 170
    while d.textlength(name, f(size, 800)) > 760:
        size -= 4
    d.text((450, 360), name, '#ffffff', f(size, 800), anchor='mm')
    y = 700
    for label, value in (('You send', '$500'), ('They get', '?')):
        d.rounded_rectangle((60, y, 840, y + 270), 44, fill='#ffffff', outline=LINE, width=5)
        d.text((110, y + 66), label, QUIET, f(46), anchor='lm')
        d.text((110, y + 172), value, INK if value != '?' else color, f(116, 700), anchor='lm')
        y += 320
    d.rounded_rectangle((60, y + 10, 840, y + 160), 75, fill=color)
    d.rounded_rectangle((330, y + 74, 570, y + 96), 11, fill='#ffffff')
    for i in range(3):
        yy = y + 240 + i * 100
        d.ellipse((70, yy, 130, yy + 60), fill=MINT)
        d.rounded_rectangle((160, yy + 8, 160 + (420, 520, 360)[i], yy + 24), 8, fill=LINE)
        d.rounded_rectangle((160, yy + 38, 160 + (260, 320, 220)[i], yy + 52), 7, fill='#dbe5e1')
    save(im, out)


def receipt(out, rows, title, h, foot='THANK YOU'):
    w = 760
    im = Image.new('RGB', (w, h), '#fbf8f0')
    d = ImageDraw.Draw(im)
    d.text((w / 2, 110), title, INK, f(58, 800), anchor='mm')
    d.text((w / 2, 172), 'Not a real company', QUIET, f(30, 500), anchor='mm')
    y = 250
    for row in rows:
        if row == '-':
            for x in range(50, w - 50, 26):
                d.line((x, y, x + 14, y), fill='#8b928c', width=4)
            y += 52
            continue
        a, b = row[0], row[1]
        big = len(row) > 2
        if b == '#':
            d.text((50, y + 16), a, INK, f(38), anchor='lm')
            d.rounded_rectangle((330, y - 8, 330 + (380 if len(a) % 2 else 310), y + 42), 8, fill='#121614')
        else:
            d.text((50, y + 16), a, INK, f(54 if big else 38, 800 if big else 600), anchor='lm')
            d.text((w - 50, y + 16), b, INK, f(60 if big else 40, 800 if big else 600), anchor='rm')
        y += 96 if big else 74
    y += 10
    x = 90
    q = 7
    while x < w - 100:
        q = (q * 73 + 41) % 101
        k = 4 + q % 4 * 4
        d.rectangle((x, y, x + k, y + 110), fill=INK)
        x += k + 5 + q % 3 * 5
    d.text((w / 2, y + 165), foot, INK, f(38, 700), anchor='mm')
    save(im, out)


def words(s, out, font, color, size=300, pad=30):
    ft = ImageFont.truetype(font, size) if isinstance(font, str) else font
    x0, y0, x1, y1 = ImageDraw.Draw(Image.new('RGB', (9, 9))).textbbox((0, 0), s, ft)
    im = Image.new('RGBA', (x1 - x0 + 2 * pad, y1 - y0 + 2 * pad), color + '00')
    ImageDraw.Draw(im).text((pad - x0, pad - y0), s, color, ft)
    im.save(os.path.join(HERE, 'art', out), optimize=True)


def land(path):
    t = json.load(open(path))
    sx, sy = t['transform']['scale']
    tx, ty = t['transform']['translate']
    arcs = []
    for a in t['arcs']:
        x = y = 0
        pts = []
        for dx, dy in a:
            x, y = x + dx, y + dy
            pts.append((x * sx + tx, y * sy + ty))
        arcs.append(pts)
    im = Image.new('L', (4096, 2048), 0)
    d = ImageDraw.Draw(im)
    for g in t['objects']['land']['geometries']:
        for poly in g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]:
            for n, ring in enumerate(poly):
                pts = []
                for i in ring:
                    pts += arcs[i] if i >= 0 else arcs[~i][::-1]
                # Some outlines cross the date line: follow them past the edge, and draw them on both sides.
                out = [pts[0]]
                for x, y in pts[1:]:
                    out.append((x + 360 * round((out[-1][0] - x) / 360), y))
                if abs(out[-1][0] - out[0][0]) > 180:
                    out += [(out[-1][0], -90), (out[0][0], -90)]
                for shift in (-360, 0, 360):
                    d.polygon([((x + shift + 180) / 360 * 4096, (90 - y) / 180 * 2048) for x, y in out], fill=0 if n else 255)
    im.resize((2048, 1024), Image.LANCZOS).save(os.path.join(HERE, 'art/land.png'), optimize=True)


if __name__ == '__main__':
    for name, color in (('RemitBridge', GREEN), ('Monito', '#33506b'), ('Remitly', '#2c6f8f'), ('Western Union', '#7a4a2c'), ('Wise', '#4d6b3a'), ('Xoom', '#8a4f6d'), ('Ria', '#a8683a'),
                        ('CompareRemit', '#8a3f4f'), ('Panrate', '#5a4a8a'), ('RemitFinder', '#77702a'), ('RemitRate', '#9a5a2c'), ('remitto', '#3f5f8f'), ('Transfer app', '#c4502f')):
        screen(name, color, f"screen-{name.lower().replace(' ', '-')}.png")
    receipt('receipt.png', [('DATE', 'JUN 26, 2026'), ('SENDER', '#'), ('TO', '#'), ('PHONE', '#'), '-', ('YOU SENT', '$200.00', 1), ('FEE', '$1.99'), ('RATE', '16.5387'), ('PAID BY', 'CASH'), '-', ('PICKUP', 'MEXICO'), ('CODE', '#'), '-'], 'SAMPLE RECEIPT', 1420)
    if len(sys.argv) > 1:
        words('हिन्दी', 'hindi.png', sys.argv[1], '#14705a')
    if len(sys.argv) > 2:
        land(sys.argv[2])
