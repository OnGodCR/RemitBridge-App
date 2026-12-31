"""The small 3D pictures inside the country pages (site/countries): one thing for each card.

    python country-things.py OUT [--draft] [bank ...]    then export-countries.py OUT

Each is drawn on nothing, with only its shadow, so it sits on whatever color the card has. The
papers are samples: their numbers just count up, and the name on the ID is made up.
"""
import sys

from PIL import Image, ImageDraw, ImageFilter, ImageFont

from kit import *
import kit

PI = math.pi
SHEETS = os.path.join(os.environ.get('TMPDIR', '/tmp'), 'country-sheets')
INK, QUIET, LINE = '#1c2024', '#53605c', '#c3d2cc'
f = lambda size, w='600SemiBold': ImageFont.truetype(os.path.join(SITE, f'fonts/PlusJakartaSans_{w}.ttf'), size)


def set_up(look, at, lens, floor=True, res=(1000, 800), key=900, focus=None):
    """Soft daylight from the left. The floor only catches shadows."""
    s = bpy.context.scene
    s.render.film_transparent = True
    s.render.image_settings.color_mode = 'RGBA'
    s.render.resolution_x, s.render.resolution_y = res
    world('#ffffff', '#dfeee9', .8)
    if floor:
        o = link(bpy.data.objects.new('floor', plane_mesh(40)), mat('white', 1, bump=0, vary=0))
        o.is_shadow_catcher = True
    area((-5, -6, 8), (0, 0, 1), 3, key, '#fff0dc')
    area((7, -4, 4), (0, 0, 1), 6, key * .25, '#cfeee4')
    area((2, 6, 7), (0, 0, 1), 3, key * .45)
    camera(at, look, lens, focus)


# ---- papers ----

def sheet(name, draw, size):
    os.makedirs(SHEETS, exist_ok=True)
    path = f'{SHEETS}/{name}.png'
    im = Image.new('RGB', size, '#fbf8f0')
    draw(ImageDraw.Draw(im), *size)
    im.save(path)
    return path


def bill(d, w, h):
    """Money you know is money, and nobody's real note."""
    d.rectangle((0, 0, w, h), fill='#cfe3d2')
    for i in range(0, w + h, 14):
        d.line((i, 0, i - h, h), fill='#c0d9c6', width=3)
    d.rectangle((26, 26, w - 26, h - 26), outline='#2f7f5f', width=7)
    d.rectangle((44, 44, w - 44, h - 44), outline='#6aa88a', width=3)
    d.ellipse((w / 2 - 150, h / 2 - 150, w / 2 + 150, h / 2 + 150), fill='#e3efe2', outline='#2f7f5f', width=8)
    d.text((w / 2, h / 2 - 4), '$', '#1f6f52', f(230, '800ExtraBold'), anchor='mm')
    for x, y in ((118, 104), (w - 118, 104), (118, h - 104), (w - 118, h - 104)):
        d.text((x, y), '100', '#1f6f52', f(74, '800ExtraBold'), anchor='mm')


def number_page(title, groups, rows):
    def draw(d, w, h):
        d.rectangle((0, 0, w, 170), fill='#14705a')
        d.text((70, 86), title, '#ffffff', f(68, '700Bold'), anchor='lm')
        d.text((70, 262), rows[0], QUIET, f(44), anchor='lm')
        d.rounded_rectangle((56, 310, w - 56, 450), 26, fill='#ffffff', outline=LINE, width=5)
        size = 92
        while d.textlength(groups, f(size, '700Bold')) > w - 190:
            size -= 2
        d.text((94, 380), groups, INK, f(size, '700Bold'), anchor='lm')
        y = 520
        for label, bar in rows[1:]:
            d.text((70, y), label, QUIET, f(40), anchor='lm')
            d.rounded_rectangle((70, y + 34, 70 + bar, y + 62), 14, fill='#d5e2dc')
            y += 116
    return draw


def id_card(d, w, h):
    d.rectangle((0, 0, w, 140), fill='#14705a')
    d.text((60, 70), 'Sample ID', '#ffffff', f(58, '700Bold'), anchor='lm')
    d.rounded_rectangle((60, 200, 380, 600), 28, fill='#d3e6de')
    d.ellipse((150, 260, 290, 410), fill='#14705a')
    d.pieslice((98, 430, 342, 760), 180, 360, fill='#14705a')
    d.rectangle((60, 596, 380, 660), fill='#fbf8f0')
    for i, (label, value) in enumerate((('Last name', 'Santos'), ('First name', 'Maria Cristina'), ('Middle name', 'Reyes'))):
        y = 228 + i * 142
        d.text((440, y), label, QUIET, f(34), anchor='lm')
        d.text((440, y + 56), value, INK, f(68, '700Bold'), anchor='lm')


def first_name(d, w, h):
    d.text((w / 2, h * .36), 'First name', QUIET, f(64), anchor='mm')
    d.text((w / 2, h * .55), 'Maria', INK, f(190, '700Bold'), anchor='mm')


def arrived(d, w, h):
    """The phone's screen: one check mark, and no company's app."""
    for y in range(h):
        t = y / h
        d.line((0, y, w, y), fill=tuple(int(a + (b - a) * t) for a, b in zip((15, 90, 72), (44, 150, 122))))
    cx, cy, r = w / 2, h * .42, 210
    d.ellipse((cx - r - 60, cy - r - 60, cx + r + 60, cy + r + 60), fill='#3f9a80')
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill='#ffffff')
    d.line((cx - 92, cy + 8, cx - 22, cy + 78, cx + 104, cy - 70), fill='#14705a', width=50, joint='curve')
    for x, y in ((cx - 92, cy + 8), (cx + 104, cy - 70)):
        d.ellipse((x - 25, y - 25, x + 25, y + 25), fill='#14705a')
    d.text((cx, h * .68), 'It arrived', '#ffffff', f(112, '700Bold'), anchor='mm')


def paper(path, w, h, loc, rot, parent=None, thick=.03):
    g = empty(loc, rot, parent=parent)
    box((w, thick, h), mat('paper', .8, bump=.1), (0, thick / 2 + .002, 0), r=.012, parent=g)
    plate(w, h, picture(path, 0, .7), (0, 0, 0), parent=g)
    return g


def notes(n, loc, rot=0, fan=0.0, s=1.0, seed=0):
    """A pile of bills lying down, each a little off from the last."""
    q = random.Random(seed)
    m = picture(sheet('bill', bill, (1200, 510)), 0, .75)
    g = empty(loc, (0, 0, rot), s)
    for i in range(n):
        e = empty((q.uniform(-.02, .02), q.uniform(-.02, .02), .012 + i * .022), (0, 0, q.uniform(-.02, .02) + fan * i), parent=g)
        box((2.0, .85, .016), mat('#cfe3d2', .8, bump=.1), r=.004, parent=e)
        plate(2.0, .85, m, (0, 0, .0095), (-PI / 2, 0, 0), parent=e)
    return g


# ---- how it arrives ----

def bank():
    set_up((0, 0, 1.32), (-3.6, -9.4, 4.1), 60)
    st, tr, gr = mat('#f6efe0', .8, bump=.25, scale=26, vary=.05), mat('#ffffff', .7, bump=.1, vary=.03), mat('green', .45, bump=.08, coat=.4)
    for i, (w, d) in enumerate(((4.3, 2.9), (4.0, 2.6), (3.7, 2.35))):
        box((w, d, .14), tr, (0, 0, .07 + i * .14), r=.03)
    box((3.1, 1.6, 1.55), st, (0, .22, 1.2), r=.03)
    box((.62, .08, 1.12), wood('#5c3522'), (0, -.6, .98), r=.02)
    box((.78, .06, 1.24), tr, (0, -.575, 1.02), r=.02)
    for x in (-.03, .03):
        ball(.03, gold(), (x * 1.6, -.67, .95), seg=16)
    for x in (-.98, .98):
        box((.5, .06, .74), tr, (x, -.59, 1.16), r=.02)
        plate(.38, .62, mat('#ffcf8f', .5, bump=0, glow=1.1), (x, -.63, 1.16))
        box((.03, .03, .62), tr, (x, -.635, 1.16), r=.004); box((.38, .03, .03), tr, (x, -.635, 1.2), r=.004)
    for x in (-1.45, -.52, .52, 1.45):
        cyl(.17, .09, tr, (x, -.92, .47), bevel=.03)
        cyl(.128, 1.42, st, (x, -.92, 1.2), r2=.108, bevel=.01)
        for i in range(14):
            a = i / 14 * TAU
            cyl(.014, 1.3, tr, (x + math.cos(a) * .118, -.92 + math.sin(a) * .118, 1.2), bevel=0, seg=8)
        box((.36, .36, .09), tr, (x, -.92, 1.93), r=.02)
    box((3.6, 2.35, .2), tr, (0, 0, 2.07), r=.03)
    outline([(-1.9, 0), (1.9, 0), (0, .82)], 2.2, gr, (0, 0, 2.2), bevel=.05)
    outline([(-1.42, .1), (1.42, .1), (0, .66)], .05, st, (0, -1.17, 2.22), bevel=.02)
    coin((0, -1.24, 2.5), (PI / 2, 0, 0), .56)
    stack(7, (-2.0, -1.5, 0), 1, 1.05); stack(4, (-1.35, -1.85, 0), 2, 1.05); spill(4, (1.7, -1.9, 0), .18, 6, 1.05)
    plant((2.25, -.9, 0), .72, 3)


def wallet(sign):
    def scene():
        set_up((.05, 0, 1.62), (-2.7, -9.6, 3.0), 60)
        phone(sheet('arrived', arrived, (900, 1960)), (0, 0, 1.72), (-.1, 0, .2), .94, glow=1.0)
        for x, y, z, rx, rz, s in ((-1.6, -.5, 2.55, 1.35, -.5, 1.0), (1.52, -.4, 2.95, 1.3, .55, .86), (1.72, -.7, 1.72, 1.5, .3, 1.12)):
            coin((x, y, z), (rx, 0, rz), s, sign)
        stack(6, (-1.5, -.9, 0), 1, 1.12, sign); stack(3, (-.92, -1.4, 0), 2, 1.12, sign); spill(4, (1.2, -1.2, 0), .2, 3, 1.12, sign)
    return scene


def card_and_phone():
    set_up((.05, 0, 1.5), (-2.7, -9.6, 3.2), 60)
    phone(sheet('arrived', arrived, (900, 1960)), (.75, .5, 1.72), (-.1, 0, .16), .94, glow=1.0)
    g = empty((-.72, -.75, 1.0), (-.32, .1, -.16))
    outline(rounded(2.5, 1.56, .14, 12), .03, mat('#17364a', .35, bump=.02, vary=.1, scale=4, coat=.8), bevel=.012, parent=g)
    outline(rounded(2.5, .34, .001, 1), .002, mat('#24577a', .35, bump=0, coat=.8), (0, -.03, -.36), bevel=0, parent=g)
    outline(rounded(.4, .3, .06, 6), .014, gold(), (-.8, -.034, .22), bevel=.006, parent=g)
    for x in (-.87, -.73):
        box((.01, .008, .28), mat('dark', .5), (x, -.045, .22), r=0, parent=g)
    text('1234 5678 9012 3456', .2, mat('#f3ead2', .35, .5, 0, vary=0), (0, -.034, -.08), depth=.012, bevel=.004, width=2.1, parent=g)
    stack(6, (1.95, -.9, 0), 1, 1.1); spill(4, (.7, -1.55, 0), .22, 3, 1.1)


def pickup():
    set_up((0, 0, 1.42), (-3.3, -9.6, 3.7), 58)
    f_, tr = mat('deep', .5, bump=.08, coat=.3), mat('#f6efe0', .8, bump=.2)
    box((3.2, 1.5, .95), f_, (0, .3, .475), r=.04)
    for x in (-1.02, 0, 1.02):
        box((.84, .05, .6), mat('green', .5, bump=.08, coat=.3), (x, -.46, .45), r=.03)
    box((3.5, 1.9, .12), wood('#8a5a37'), (0, .16, 1.0), r=.04)
    box((3.2, .12, 1.45), tr, (0, .95, 1.78), r=.03)
    plate(2.9, 1.3, mat('#ffc27a', 1, bump=0, vary=.2, scale=4, glow=.95), (0, .87, 1.76))
    for x in (-1.5, 1.5):
        box((.2, 1.1, 1.5), f_, (x, .46, 1.8), r=.03)
    # The clerk's glass, with the gap the money goes through.
    plate(2.8, 1.0, glass('#dff3ee'), (0, -.02, 2.02))
    box((2.8, .05, .04), mat('#cfd6d3', .25, .9, .03), (0, -.02, 1.5), r=.01)
    box((3.4, 1.35, .16), f_, (0, .4, 2.6), r=.04)
    awning(3.5, (0, -.26, 2.62), None, drop=.42, out=.72)
    for x in (-.8, .25, .95):
        for i in range(3 if x < 0 else 2):
            box((.34, .2, .1), mat('#cfe3d2', .8, bump=.2), (x, .55, 1.12 + i * .11), r=.01)
            box((.09, .21, .105), mat('paper', .8), (x, .55, 1.12 + i * .11), r=.004)
    notes(5, (-.35, -.42, 1.06), .1, .1, .62, 2)
    cyl(.2, .05, mat('dark', .4), (.92, -.42, 1.09)); ball(.17, gold(), (.92, -.42, 1.12), (1, 1, .75)); ball(.03, gold(), (.92, -.42, 1.27), seg=16)
    stack(5, (1.9, -1.15, 0), 1, 1.0); spill(3, (1.35, -1.5, 0), .14, 3, 1.0)
    plant((-2.15, -.55, 0), .8, 5)


# ---- before you send ----

def cash():
    """Paying in cash, with the tax tied on."""
    set_up((0, 0, .62), (-2.4, -7.2, 4.4), 60, res=(1000, 900))
    notes(12, (.1, .5, 0), .22, 0, 1.55, 1); notes(16, (-.35, -.25, .26), -.12, 0, 1.55, 4)
    box((.42, 1.38, .42), mat('paper', .8, bump=.1), (-.35, -.25, .455), (0, 0, -.12), .02)
    # The tag stands against the pile.
    g = empty((.82, -1.15, .78), (-.3, .12, .2))
    m = mat('#e98a2f', .55, bump=.12, scale=50, coat=.15)
    outline([(-.82, -.5), (.82, -.5), (.82, .3), (.6, .5), (-.6, .5), (-.82, .3)], .07, m, bevel=.03, parent=g)
    tube([(math.cos(a) * .1, -.055, .33 + math.sin(a) * .1) for a in (i / 16 * TAU for i in range(16))], .022, gold(), cyclic=True, parent=g)
    text('+1% tax', .42, mat('white', .5, bump=0, vary=0), (0, -.066, -.12), depth=.02, bevel=.006, w=800, width=1.42, parent=g)
    tube([(.75, -1.12, 1.14), (.5, -.95, 1.32), (.05, -.7, 1.1), (-.3, -.5, .72)], .02, mat('#f3e2c4', .9, bump=.3, scale=60))
    stack(4, (-1.75, -1.35, 0), 1, 1.1); spill(4, (-1.05, -1.7, 0), .16, 5, 1.1)


def timer():
    """Half the dial is 30 minutes."""
    set_up((0, 0, .12), (-1.5, -9.5, .9), 72, floor=False, res=(1000, 1000), key=1050)
    g = empty((0, 0, 0), (0, 0, .12))
    face = (PI / 2, 0, 0)
    body = mat('#e9b04a', .24, 1, .03, 40, .06)
    cyl(1.62, .52, body, (0, 0, 0), face, bevel=.12, seg=128, parent=g)
    cyl(1.42, .06, mat('#fffdf6', .4, bump=0, vary=0, coat=.5), (0, -.255, 0), face, bevel=.01, seg=128, parent=g)
    outline([(0, 0)] + [(1.06 * math.sin(a), 1.06 * math.cos(a)) for a in (i / 64 * PI for i in range(65))], .012, mat('#2f9a7c', .4, bump=0, vary=.04, coat=.5), (0, -.292, 0), bevel=.004, parent=g)
    dark = mat('ink', .5, bump=0, vary=0)
    for i in range(60):
        a, big = i / 60 * TAU, i % 5 == 0
        box((.045 if big else .02, .012, .15 if big else .08), dark, (1.27 * math.sin(a), -.292, 1.27 * math.cos(a)), (0, a, 0), 0, g)
    e = empty((0, -.33, 0), (0, PI, 0), parent=g)
    outline([(-.06, -.26), (.06, -.26), (.028, 1.12), (0, 1.2), (-.028, 1.12)], .03, mat('#d9542b', .4, bump=0, coat=.5), bevel=.012, parent=e)
    cyl(.13, .08, body, (0, -.34, 0), face, parent=g)
    text('30', .62, mat('white', .45, bump=0, vary=0), (.5, -.302, .02), depth=.012, bevel=.004, w=800, parent=g)
    cyl(.17, .3, body, (0, 0, 1.72), bevel=.03, parent=g)
    cyl(.3, .34, body, (0, 0, 2.0), bevel=.05, parent=g)
    for i in range(26):
        a = i / 26 * TAU
        box((.03, .03, .24), body, (math.cos(a) * .3, math.sin(a) * .3, 2.0), (0, 0, a), .01, g)
    for s in (-1, 1):
        e = empty((0, 0, 0), (0, s * .72, 0), parent=g)
        cyl(.09, .24, body, (0, 0, 1.68), bevel=.02, parent=e); cyl(.17, .16, body, (0, 0, 1.86), bevel=.04, parent=e)


def looking_glass(loc, path, crop, r=.72, parent=None, rot=(0, 0, 0), handle=.75):
    """A magnifier. The lens shows the same paper, larger."""
    g = empty(loc, rot, parent=parent)
    ring = [(math.cos(a) * r, 0, math.sin(a) * r) for a in (i / 48 * TAU for i in range(48))]
    tube(ring, .085, gold(), cyclic=True, parent=g)
    pts = [(math.cos(a) * r, math.sin(a) * r) for a in (i / 64 * TAU for i in range(64))]
    me = bpy.data.meshes.new('lens')
    me.from_pydata([(x, 0, z) for x, z in pts], [], [tuple(range(64))])
    uv, (cx, cy, half, aspect) = me.uv_layers.new(), crop
    for lo in me.loops:
        x, z = pts[lo.vertex_index]
        uv.data[lo.index].uv = (cx + x / r * half, cy + z / r * half * aspect)
    link(bpy.data.objects.new('lens', me), picture(path, 0, .25), (0, 0, 0), parent=g)
    ball(r, glass('#ffffff', .03), (0, .02, 0), (1, .16, 1), parent=g)
    e = empty((0, 0, 0), (0, handle * PI, 0), parent=g)
    cyl(.1, .16, gold(), (0, 0, r + .14), bevel=.02, parent=e)
    cyl(.115, 1.2, wood('#6b3f26'), (0, 0, r + .78), r2=.145, bevel=.05, parent=e)
    return g


def checked(kind):
    """The paper the family reads from, and somebody reading it back."""
    papers = {
        'account': (number_page('Bank passbook', '1234 5678 9012', ('Account number', ('Name', 520), ('IFSC', 360))), (1120, 760), (.63, .5, .24)),
        'clabe': (number_page('Bank statement', '123 456 78901234567 8', ('CLABE, 18 digits', ('Name', 520), ('Bank', 360))), (1120, 760), (.55, .5, .24)),
        'name': (id_card, (1120, 700), (.6, .43, .24)),
    }

    def scene():
        draw, (w, h), (cx, cy, half) = papers[kind]
        set_up((.1, 0, 1.22), (-2.2, -8.6, 2.9), 60, res=(1000, 900), key=760)
        path = sheet(kind, draw, (w, h))
        W, H = 3.5, 3.5 * h / w
        g = paper(path, W, H, (0, .1, H / 2 * math.cos(.2) + .02), (-.2, 0, .1))
        seen = (sheet('first', first_name, (800, 800)), (.5, .5, .5, 1)) if kind == 'name' else (path, (cx, cy, half * .62, w / h))
        looking_glass(((cx - .5) * W, -.42, (cy - .5) * H), *seen, .74, g, (0, 0, 0), .72)
        stack(3, (-1.6, -1.1, 0), 2, 1.0); coin((-1.0, -1.45, .04), (0, 0, .4), 1.0)
    return scene


# ---- the rest ----

def ask():
    set_up((.25, 0, .15), (0, -9.5, .5), 58, floor=False, res=(1000, 900), key=800)
    remmy((-.45, 0, -.1), (0, 0, .1), 1.32, (.05, .03))
    for x, y, z, w, h, c, r, s_ in ((1.55, -.3, 1.25, 1.05, .9, 'amber', .06, .8), (1.75, -.5, -.35, .82, .72, 'mint2', -.05, .64)):
        b = bubble(w, h, c, (x, y, z), (0, r, -.18), -1, .26, .26)
        text('?', s_, mat('white' if c == 'amber' else 'green', .45, bump=0, vary=0), (0, -.15, .0), depth=.02, bevel=.008, w=800, parent=b)


def bills():
    set_up((0, -.3, .1), (-1.0, -6.4, 5.4), 50, res=(1200, 800))
    notes(4, (-.1, -.5, 0), .5, -.3, 1.9, 3)
    stack(5, (1.75, -.75, 0), 1, 1.15); stack(3, (1.2, -1.25, 0), 2, 1.15); spill(3, (-1.9, -1.0, 0), .16, 5, 1.15)


# ---- the big numbers ----

def smooth_globe(r, rot):
    """The kit's globe with its coasts softened, and matte, or the lamps show on the sea as squares."""
    os.makedirs(SHEETS, exist_ok=True)
    kept, kit.ART = kit.ART, SHEETS
    Image.open(os.path.join(kept, 'land.png')).convert('L').filter(ImageFilter.GaussianBlur(2.2)).save(os.path.join(SHEETS, 'land.png'))
    o = globe((0, 0, 0), r, rot, sea='#1f7d74', land='#8fd0a4')
    kit.ART = kept
    b = o.data.materials[0].node_tree.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value, b.inputs['Coat Weight'].default_value = .75, 0
    return o


def from_the_us(lat, lon, high, close=None):
    """The globe, and the trip drawn over it. The US is on the left. `close` looks from a
    (lat, lon) with north at the top, for a country too near for the trip to cross the picture."""
    def scene():
        set_up((0, 0, .1), (0, -14, .1), 78, floor=False, res=(1100, 1100), key=1700)
        R = 2.6
        a, b = on_globe(39, -96, 1).normalized(), on_globe(lat, lon, 1).normalized()
        if close:
            out = on_globe(*close, 1).normalized()
            side = Vector((0, 0, 1)).cross(out).normalized()
            turn, tip = Matrix((side, -out, out.cross(side))), 0
        else:
            out = (a + b).normalized()
            side = (b - a - out * (b - a).dot(out)).normalized()
            turn, tip = Matrix((side, -out, out.cross(side))), -.55
        # Tip the middle of the trip up, so it stands over the horizon like a bridge.
        whole = Matrix.Rotation(tip, 3, 'X') @ Matrix.Rotation(-.1, 3, 'Y') @ turn
        e = tuple(whole.to_euler())
        smooth_globe(R, e)
        g = empty((0, 0, 0), e)
        angle = math.acos(max(-1, min(1, a.dot(b))))
        at = lambda t: (a * math.sin((1 - t) * angle) + b * math.sin(t * angle)) / math.sin(angle)
        over = lambda t: at(t) * R * (1.03 + high * math.sin(PI * t))
        tube([tuple(over(i / 40)) for i in range(41)], .04, mat('#ffe2a6', .4, bump=0, vary=0, glow=1.2), parent=g)
        for p, c in ((a, 'white'), (b, '#f2a93b')):
            pin = empty(tuple(p * R * 1.02), tuple(p.to_track_quat('Z', 'Y').to_euler()), parent=g)
            ball(.15, mat(c, .3, bump=0, vary=0, coat=.8), (0, 0, .08), parent=pin)
            cyl(.24, .03, mat(c, .4, bump=0, vary=0), (0, 0, .03), bevel=0, parent=pin)
        for i, t in enumerate((.24, .5, .76) if angle > .8 else (.5,)):
            coin(tuple(whole @ over(t) + Vector((0, -.16, 0))), (PI / 2 - .2, 0, .35 - i * .3), 1.15 if angle > .8 else .95)
    return scene


SCENES = {
    'bank': bank, 'wallet-in': wallet('₹'), 'wallet-ph': wallet('₱'), 'card-mx': card_and_phone, 'pickup': pickup,
    'cash': cash, 'timer': timer, 'check-in': checked('account'), 'check-mx': checked('clabe'), 'check-ph': checked('name'),
    'ask': ask, 'bills': bills,
    'globe-in': from_the_us(22, 79, .2), 'globe-ph': from_the_us(13, 122, .2), 'globe-mx': from_the_us(21, -101, .3, (18, -76)),
}

if __name__ == '__main__':
    main(SCENES, __file__)
