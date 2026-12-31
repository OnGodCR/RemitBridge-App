"""The second set of homes for the country pages: Vietnam, the Dominican Republic, Colombia, Kenya,
Pakistan and Bangladesh. Rendered through countries.py, which has the camera and the sizes.
"""
from PIL import Image, ImageDraw

from countries import *
import kit

SHEETS = os.path.join(os.environ.get('TMPDIR', '/tmp'), 'country-sheets')


def painted(name, size, draw):
    os.makedirs(SHEETS, exist_ok=True)
    path = f'{SHEETS}/{name}.png'
    im = Image.new('RGB', size, '#ffffff')
    draw(ImageDraw.Draw(im), *size)
    im.save(path)
    return path


# ---- things more than one home has ----

def sheet_metal(w, l, m, loc=(0, 0, 0), rot=(0, 0, 0), parent=None, wave=.11, depth=.022):
    """Corrugated metal, w across the waves and l along them. Lies flat, facing up, l runs to -Y."""
    n = max(8, int(w / wave) * 8)
    vs, fs = [], []
    for i in range(n + 1):
        x = -w / 2 + w * i / n
        z = depth * math.sin(x / wave * TAU)
        vs += [(x, 0, z), (x, -l, z)]
    for i in range(n):
        a = i * 2
        fs.append((a, a + 1, a + 3, a + 2))
    me = bpy.data.meshes.new('tin')
    me.from_pydata(vs, [], fs)
    me.shade_smooth()
    o = link(bpy.data.objects.new('tin', me), m, loc, rot, 1, parent)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .015
    return o


def tin_roof(w, d, pitch, m, loc, parent, over=.3, ridge=True):
    """Two slopes meeting over the middle of a w by d house. Returns the ridge's height."""
    rise = d / 2 * math.tan(pitch)
    L = (d / 2 + over) / math.cos(pitch)
    g = empty(loc, parent=parent)
    for f in (0, PI):
        e = empty((0, 0, rise + .05), (0, 0, f), parent=g)
        sheet_metal(w + over * 1.6, L, m, (0, 0, 0), (pitch, 0, 0), e)
    if ridge:
        cyl(.07, w + over * 1.6, m, (0, 0, rise + .06), (0, PI / 2, 0), bevel=0, seg=20, parent=g)
    return rise


def gable(w, d, rise, m, loc, parent):
    x = w / 2
    me = bpy.data.meshes.new('gable')
    me.from_pydata([(-x, -d / 2, 0), (-x, d / 2, 0), (-x, 0, rise), (x, -d / 2, 0), (x, d / 2, 0), (x, 0, rise)], [], [(0, 2, 1), (3, 4, 5), (0, 3, 5, 2), (1, 2, 5, 4), (0, 1, 4, 3)])
    return link(bpy.data.objects.new('gable', me), m, loc, parent=parent)


def wheel(r, loc, parent, tire='#1b2321', spokes=20, thick=.028):
    g = empty(loc, parent=parent)
    ring = lambda k: [(math.cos(a) * k, 0, math.sin(a) * k) for a in (i / 40 * TAU for i in range(40))]
    tube(ring(r), thick, mat(tire, .8, bump=.1), cyclic=True, parent=g)
    steel = mat('#cfd6d3', .25, .9, .03)
    tube(ring(r - thick * 1.4), thick * .5, steel, cyclic=True, parent=g)
    cyl(.035, .1, steel, rot=(PI / 2, 0, 0), bevel=.005, seg=16, parent=g)
    for i in range(spokes):
        a = i / spokes * TAU
        tube([(0, 0, 0), (math.cos(a) * r * .95, 0, math.sin(a) * r * .95)], .004, steel, smooth=False, parent=g)
    return g


def bicycle(loc, rot=0, s=1.0, color='#1f7f78'):
    """Leaning on its stand, a basket in front. It faces -X."""
    g = empty(loc, (-.09, 0, rot), s)
    paint_, dark, steel = mat(color, .35, bump=.02, coat=.8), mat('#5b3420', .7, bump=.2), mat('#cfd6d3', .25, .9, .03)
    r = .52
    F, B, P, S, H = (-.86, 0, r), (.82, 0, r), (.08, 0, .46), (.32, 0, 1.12), (-.58, 0, 1.12)
    for p in (F, B):
        wheel(r, p, g)
        tube([(p[0] + math.cos(a) * (r + .07), 0, p[2] + math.sin(a) * (r + .07)) for a in (i / 12 * PI * .8 + .3 for i in range(13))], .03, paint_, parent=g)
    for a, b, k in ((H, P, .034), (H, S, .03), (S, P, .032), (P, B, .024), (S, B, .02), (H, F, .03)):
        tube([a, b], k, paint_, smooth=False, parent=g)
    tube([H, (-.5, 0, 1.36)], .024, steel, smooth=False, parent=g)
    tube([(-.32, -.3, 1.38), (-.5, -.2, 1.44), (-.52, 0, 1.38), (-.5, .2, 1.44), (-.32, .3, 1.38)], .02, steel, parent=g)
    for y in (-.3, .3):
        tube([(-.34, y, 1.38), (-.2, y, 1.36)], .028, dark, smooth=False, parent=g)
    tube([S, (.36, 0, 1.24)], .022, steel, smooth=False, parent=g)
    ball(.17, dark, (.4, 0, 1.28), (1.25, .75, .35), parent=g)
    cyl(.12, .03, steel, (.08, 0, .46), (PI / 2, 0, 0), bevel=.005, seg=32, parent=g)
    for y, a in ((-.1, .6), (.1, .6 + PI)):
        tip = (.08 + math.cos(a) * .2, y, .46 - math.sin(a) * .2)
        tube([(.08, y, .46), tip], .014, steel, smooth=False, parent=g)
        box((.13, .09, .03), dark, (tip[0], y * 1.6, tip[2]), r=.01, parent=g)
    for y in (-.13, .13):
        tube([(.42, y, 1.02), (1.02, y, 1.02), B], .013, steel, smooth=False, parent=g)
    box((.62, .3, .03), steel, (.74, 0, 1.03), r=.01, parent=g)
    basket((-.98, 0, 1.06), .27, .3, g)
    tube([(.45, .02, .45), (.62, -.3, .02)], .016, steel, smooth=False, parent=g)
    return g


def basket(loc, r, h, parent, color='#c79a55'):
    g = empty(loc, parent=parent)
    m = mat(color, .8, bump=.5, scale=60, vary=.2)
    for i in range(7):
        k = r * (.78 + .22 * i / 6)
        tube([(math.cos(a) * k, math.sin(a) * k, h * i / 6) for a in (j / 28 * TAU for j in range(28))], .022, m, cyclic=True, parent=g)
    for j in range(22):
        a = j / 22 * TAU
        tube([(math.cos(a) * r * .78, math.sin(a) * r * .78, 0), (math.cos(a) * r, math.sin(a) * r, h)], .014, m, smooth=False, parent=g)
    cyl(r * .76, .03, m, (0, 0, .01), bevel=0, parent=g)
    return g


def blooms(center, spread, n, colors, seed=0, parent=None, size=.075):
    """A heap of round flowers with a few leaves under them."""
    q = random.Random(seed)
    foliage(center, spread * .8, 60, mat('leaf', .7, bump=0, vary=.3, scale=30), seed, .13, .7, parent)
    for i in range(n):
        a, k = i * 2.4, spread * math.sqrt(i / n)
        z = center[2] + spread * .75 * math.sqrt(max(0, 1 - (k / spread) ** 2)) + q.uniform(-.02, .05)
        ball(size * q.uniform(.8, 1.2), mat(q.choice(colors), .75, bump=.9, scale=70, vary=.2), (center[0] + math.cos(a) * k, center[1] + math.sin(a) * k, z), (1, 1, .8), seg=20, parent=parent)


def banana(loc, s=1.0, seed=0, n=9):
    """A banana plant: a thick green stem and long torn leaves."""
    q = random.Random(seed)
    g = empty(loc, scale=s)
    cyl(.17, 1.5, mat('#7f9b4c', .7, bump=.4, scale=12, vary=.3), (0, 0, .75), r2=.12, bevel=.01, seg=24, parent=g)
    if 'banana' not in kit._images:
        vs, fs, N = [], [], 22
        for i in range(N + 1):
            t = i / N
            x, z = 1.9 * t * (1 - .1 * t), .75 * math.sin(t * 1.9) - .75 * t * t
            w = .32 * math.sin(PI * min(1, .06 + t * .96)) ** .6 + .015
            for v in (-1, -.5, 0, .5, 1):
                vs.append((x, v * w, z - abs(v) * w * .32 + (.02 if i % 5 == 0 and abs(v) == 1 else 0)))
        for i in range(N):
            for j in range(4):
                a = i * 5 + j
                fs.append((a, a + 5, a + 6, a + 1))
        me = bpy.data.meshes.new('banana')
        me.from_pydata(vs, [], fs)
        me.shade_smooth()
        me.materials.append(mat('#4fa25a', .45, bump=.15, vary=.3, scale=16, coat=.3))
        kit._images['banana'] = me
    for i in range(n):
        o = link(bpy.data.objects.new('bl', kit._images['banana']), None, (0, 0, 1.42), (q.uniform(-.25, .25), -.75 + .75 * i / n + q.uniform(-.1, .1), i * 2.4 + q.uniform(-.2, .2)), q.uniform(.75, 1.1), g)
        o.modifiers.new('s', 'SOLIDIFY').thickness = .012
    return g


def double_doors(w, h, loc, parent, color, panel, trim, d=.09):
    """Two tall leaves with louvres above and a panel below."""
    g = empty(loc, parent=parent)
    box((w + .22, d, h + .12), mat(trim, .7, bump=.1), (0, 0, h / 2 + .05), r=.02, parent=g)
    for sx in (-1, 1):
        x = sx * w / 4
        box((w / 2 - .02, .06, h), mat(color, .6, bump=.12), (x, -d / 2 - .01, h / 2), r=.012, parent=g)
        box((w / 2 - .16, .03, h * .26), mat(panel, .6, bump=.12), (x, -d / 2 - .045, h * .2), r=.015, parent=g)
        for i in range(int(h * .5 / .075)):
            box((w / 2 - .16, .03, .045), mat(panel, .6, vary=.18), (x, -d / 2 - .045, h * .42 + i * .075), (.5, 0, 0), .006, g)
        ball(.028, gold(), (sx * .05, -d / 2 - .07, h * .46), seg=16, parent=g)
    return g


# ---- Vietnam ----

def silk_lantern(loc, color, s=1.0, shape=1.0):
    """Silk over bamboo ribs, lit from inside, with a tassel."""
    g = empty(loc, scale=s)
    n = 14
    ball(.3, mat(color, .65, bump=0, vary=.1, glow=.45, sheen=.4), (0, 0, 0), (1, 1, shape), parent=g)
    rib = mat('#7a2f22' if color != '#d8322e' else '#f0b545', .5, bump=0)
    for i in range(n):
        a = i / n * TAU
        tube([(math.cos(a) * .302 * math.sin(t), math.sin(a) * .302 * math.sin(t), .302 * shape * math.cos(t)) for t in (.25 + k / 10 * (PI - .5) for k in range(11))], .0055, rib, parent=g)
    for z in (-1, 1):
        cyl(.1, .06, wood('#6b3a20'), (0, 0, z * (.3 * shape - .0)), bevel=.012, seg=32, parent=g)
        cyl(.112, .018, gold(), (0, 0, z * (.3 * shape - .03)), bevel=.004, seg=32, parent=g)
    tube([(0, 0, .3 * shape), (0, 0, .3 * shape + .3)], .007, mat('iron', .7, bump=0), smooth=False, parent=g)
    ball(.035, gold(), (0, 0, -.3 * shape - .07), seg=16, parent=g)
    for i in range(12):
        a = i / 12 * TAU
        tube([(math.cos(a) * .012, math.sin(a) * .012, -.3 * shape - .09), (math.cos(a) * .035, math.sin(a) * .035, -.3 * shape - .36)], .006, mat(color, .8, bump=0), smooth=False, parent=g)
    p = lamp((0, -.42 * s, 0), 9 * s, '#ffc27d', .15)
    p.parent = g
    return g


def shophouse(loc, rot=0, s=1.0):
    """An old-town house: ochre plaster gone soft at the edges, dark tiles, a balcony upstairs."""
    g = empty(loc, (0, 0, rot), s)
    wall, trim = mat('#efb23a', .95, bump=.6, scale=20, vary=.14), mat('#fbf1d8', .85, bump=.25)
    dark, blue = wood('#5a3321'), '#2b7a86'
    W, D = 4.3, 2.8
    box((W, D, 2.3), wall, (0, 0, 1.15), r=.03, parent=g)
    box((W + .06, D + .06, .3), mat('#8f8a7a', .95, bump=.6, scale=12, vary=.25), (0, 0, .15), r=.03, parent=g)
    box((W - .3, D - .7, 1.75), wall, (0, .3, 3.1), r=.03, parent=g)
    for x in (-W / 2 + .1, W / 2 - .1):
        box((.24, .12, 2.3), trim, (x, -D / 2 - .03, 1.15), r=.02, parent=g)
        ball(.16, trim, (x, -D / 2 - .03, 2.36), (1, .6, .8), seg=24, parent=g)
    # The awning of tiles between the floors.
    t = mat('#7c4a3a', .8, bump=.3, scale=20, vary=.4)
    roof(W + .3, .85, .42, t, (0, -1.02, 2.72), 0, g)
    for sx in (-1.32, 0, 1.32):
        if sx:
            e = empty((sx, -D / 2 - .02, .3), parent=g)
            for i in range(4):
                box((.24, .07, 1.62), wood('#8a4d2c'), (-.39 + i * .26, -.03, .83), r=.012, parent=e)
                box((.13, .03, .5), dark, (-.39 + i * .26, -.075, 1.22), r=.01, parent=e)
                box((.13, .03, .5), dark, (-.39 + i * .26, -.075, .5), r=.01, parent=e)
            box((1.2, .1, .1), dark, (0, 0, 1.7), r=.015, parent=e)
        else:
            double_doors(.95, 1.7, (0, -D / 2 - .02, .28), g, '#6b3a20', '#8a4d2c', '#4a2818')
    for i in range(2):
        box((1.5 - i * .25, .5 - i * .2, .13), mat('stone', .9, bump=.4), (0, -D / 2 - .2 + i * .06, .06 + i * .13), r=.02, parent=g)
    # Upstairs: blue shutters behind a wooden rail.
    y = -.78
    for x in (-1.28, 0, 1.28):
        window(.66, .92, (x, y, 3.42), g, trim='#fbf1d8', shutters=None, box_=False, glow=1.3, seed=int(x * 3) + 4)
        for sx in (-1, 1):
            e = empty((x + sx * .37, y - .07, 3.42), (0, 0, sx * -.5), parent=g)
            box((.32, .045, 1.0), mat(blue, .55, bump=.1), (sx * .16, 0, 0), r=.012, parent=e)
            for i in range(11):
                box((.23, .03, .045), mat(blue, .5, vary=.2), (sx * .16, -.03, -.42 + i * .084), (.5, 0, 0), .006, e)
    for i in range(27):
        cyl(.024, .5, dark, (-2.0 + i * 4.0 / 26, -1.6, 2.98), bevel=.004, seg=10, parent=g)
    for z in (2.76, 3.24):
        box((4.15, .07, .06), dark, (0, -1.6, z), r=.012, parent=g)
    rise = (D - .7) / 2 * math.tan(.5)
    gable(W - .3, D - .7, rise, wall, (0, .3, 3.97), g)
    for f in (0, 1):
        roof(W + .35, (D - .7) / 2 + .38, .5, t, (0, .3, 3.97 + rise + .09), f, g)
    for i in range(20):
        cyl(.11, .26, t, (-W / 2 - .12 + i * (W + .24) / 19, .3, 4.09 + rise), (0, PI / 2, 0), r2=.095, bevel=0, seg=16, parent=g)
    for sx in (-1, 1):
        tube([(sx * (W / 2 + .1), .3, 4.12 + rise), (sx * (W / 2 + .32), .3, 4.2 + rise), (sx * (W / 2 + .42), .3, 4.42 + rise)], .07, trim, radii=[1.4, 1, .4], parent=g)
    return g


def conical_hat(loc, rot, s, parent=None):
    g = empty(loc, rot, s, parent)
    straw = mat('#e6cf97', .75, bump=.5, scale=50, vary=.1)
    cyl(.42, .3, straw, bevel=.006, r2=.004, seg=64, parent=g)
    for i in range(1, 9):
        k = i / 9
        tube([(math.cos(a) * .424 * k, math.sin(a) * .424 * k, .152 - .3 * k) for a in (j / 36 * TAU for j in range(36))], .006, mat('#b7954f', .8, bump=0), cyclic=True, parent=g)
    return g


def vietnam():
    daylight('#8fd0cb', '#fbe9c4', '#c4a377', power=1050)
    hills(['#9fd3c2', '#6fb59b', '#479a7d'], 3, y=17, trees=0)
    pavement(-7.4, 7.6, -5.6, -.35, seed=5)
    x = .75
    shophouse((x, 2.0, 0), -.03, 1.0)
    bougainvillea((x + 1.6, .52, 2.62), 1.3, 1.5, 5)
    a, b = (-3.6, -.35, 4.55), (4.9, -.3, 4.7)
    wire = lambda t, sag=.8: (a[0] + (b[0] - a[0]) * t, a[1], a[2] + (b[2] - a[2]) * t - sag * 4 * t * (1 - t))
    tube([wire(i / 24) for i in range(25)], .011, mat('iron', .7, bump=0))
    for t, c, k, shape in ((.1, '#2f9c8c', .95, 1.25), (.26, '#e8558a', 1.0, .85), (.42, '#f0a32e', 1.05, 1.25), (.57, '#d8322e', 1.15, .85), (.73, '#4f8fc9', 1.0, 1.25), (.88, '#e0702c', 1.05, .85)):
        px, py, pz = wire(t)
        silk_lantern((px, py, pz - (.3 * shape + .3) * k), c, k, shape)
    app('vn', (-1.75, -1.9, 1.93), 1.12)
    bicycle((2.12, -.95, .05), .22, .92, '#24747f')
    q = empty((2.12, -.95, .05), (-.09, 0, .22), .92)
    blooms((-.98, 0, 1.3), .27, 26, ['#f3b72f', '#e8558a', '#fff3df', '#e4572e'], 3, q)
    conical_hat((2.86, -.8, 1.17), (.12, .28, 0), .8)
    banana((-3.6, 1.9, 0), 1.45, 2); banana((4.7, 2.7, 0), 1.6, 5)
    plant((-.35, .15, .05), .95, 2, 'blue'); plant((3.95, .1, .05), .9, 6)
    stack(9, (-.55, -2.45, .05), 1, 1.1, '₫'); stack(5, (-.02, -2.7, .05), 2, 1.1, '₫'); spill(7, (.75, -2.85, .05), .3, 4, 1.05, '₫')
    view(((0, -12.6, 3.0), (.35, 0, 2.45), 38, (-1, -1.6, 2)), ((-.25, -13.4, 3.1), (.05, 0, 2.55), 62, (-1.5, -1.8, 2)))


# ---- The Dominican Republic ----

def boards(w, h, m, loc, parent, rot=(0, 0, 0), step=.15):
    """Clapboard: overlapping planks, each casting its own line of shadow."""
    g = empty(loc, rot, parent=parent)
    for i in range(int(h / step)):
        box((w, .035, step + .015), m, (0, -.01, step / 2 + i * step), (.13, 0, 0), .006, g, 2)
    return g


def lace(x0, x1, y, z, m, parent, step=.27):
    """The cut-wood trim under a Caribbean roof."""
    n = max(1, round((x1 - x0) / step))
    k = (x1 - x0) / n
    for i in range(n):
        cx = x0 + (i + .5) * k
        pts = [(-k / 2, 0), (k / 2, 0)] + [(k / 2 * math.cos(a) * (1 - .12 * math.sin(a * 3) ** 2), -k * .62 * math.sin(a)) for a in (j / 14 * PI for j in range(15))]
        outline(pts, .03, m, (cx, y, z), bevel=.006, parent=parent)
        cyl(.03, .04, mat('#c9567f', .6), (cx, y - .012, z - k * .27), (PI / 2, 0, 0), bevel=0, seg=12, parent=parent)


def rocking_chair(loc, rot=0, s=1.0, color='#8a4d2c'):
    g = empty(loc, (0, 0, rot), s)
    m, cane = wood(color), mat('#dcb878', .8, bump=.6, scale=70, vary=.1)
    for x in (-.3, .3):
        tube([(x, -.52, .1), (x, -.2, .015), (x, .2, .015), (x, .62, .14)], .026, m, parent=g)
        tube([(x, -.28, .02), (x, -.28, .66)], .026, m, smooth=False, parent=g)
        tube([(x, .24, .02), (x, .3, .5), (x, .5, 1.36)], .026, m, parent=g)
        tube([(x * 1.08, -.36, .64), (x * 1.08, -.1, .68), (x * 1.08, .36, .66)], .032, m, parent=g)
    box((.58, .56, .04), cane, (0, 0, .42), r=.015, parent=g)
    e = empty((0, .4, .92), (-.22, 0, 0), parent=g)
    box((.5, .03, .7), cane, r=.01, parent=e)
    for z in (-.4, .44):
        tube([(-.3, 0, z), (0, .02, z + (.09 if z > 0 else 0)), (.3, 0, z)], .034, m, parent=e)
    return g


def cottage(loc, rot=0, s=1.0):
    """A wooden house in two colors, with a porch, louvred doors and a tin roof."""
    g = empty(loc, (0, 0, rot), s)
    aqua, white, pink = mat('#37b5ab', .65, bump=.2, vary=.1), mat('#fffaf0', .6, bump=.12, vary=.05), '#ee7f9b'
    W, D, H, F = 3.9, 2.6, 2.05, .42
    box((W + .3, D + 1.9, F), mat('#e9d8bb', .9, bump=.4), (0, -.55, F / 2), r=.03, parent=g)
    box((W, D, H), aqua, (0, .3, F + H / 2), r=.01, parent=g)
    y = .3 - D / 2
    boards(W, H, aqua, (0, y - .01, F), g)
    for x in (-W / 2, W / 2):
        box((.14, .14, H), white, (x, y - .02, F + H / 2), r=.015, parent=g)
    double_doors(.92, 1.72, (0, y - .06, F), g, pink, '#f59fb4', '#fffaf0')
    for sx in (-1, 1):
        double_doors(.74, 1.02, (sx * 1.24, y - .06, F + .7), g, pink, '#f59fb4', '#fffaf0')
        box((.98, .16, .07), white, (sx * 1.24, y - .12, F + .64), r=.015, parent=g)
    # The porch.
    py = y - 1.22
    for x in (-W / 2 + .02, -.72, .72, W / 2 - .02):
        cyl(.055, H - .12, white, (x, py, F + H / 2 - .06), bevel=.01, seg=20, parent=g)
        for z in (.12, .74, H - .3):
            cyl(.085, .06, white, (x, py, F + z), bevel=.015, seg=20, parent=g)
    for x0, x1 in ((-W / 2 + .02, -.72), (.72, W / 2 - .02)):
        for z in (.16, .7):
            box((x1 - x0, .06, .06), white, ((x0 + x1) / 2, py, F + z), r=.012, parent=g)
        for i in range(1, 9):
            cyl(.02, .52, white, (x0 + (x1 - x0) * i / 9, py, F + .43), bevel=.003, seg=10, parent=g)
    zinc = mat('#d8dfdb', .38, .55, .12, 10, .16)
    sheet_metal(W + .5, 1.72, zinc, (0, y + .12, F + H + .2), (.17, 0, 0), g)
    box((W + .3, .08, .12), white, (0, py - .02, F + H - .1), r=.015, parent=g)
    lace(-W / 2 - .12, W / 2 + .12, py - .06, F + H - .14, white, g)
    # The roof, its gable to the front.
    P, h2 = .68, F + H
    rise = W / 2 * math.tan(P)
    outline([(-W / 2, 0), (W / 2, 0), (0, rise)], .1, aqua, (0, y + .02, h2 + .12), bevel=0, parent=g)
    for i in range(int(rise / .15)):
        z = i * .15
        w = W * (1 - (z + .08) / rise)
        if w > .15:
            box((w, .035, .16), aqua, (0, y - .04, h2 + .2 + z), (.13, 0, 0), .005, g, 2)
    cyl(.27, .08, white, (0, y - .06, h2 + .62), (PI / 2, 0, 0), bevel=.015, parent=g)
    cyl(.2, .1, mat(pink, .6), (0, y - .07, h2 + .62), (PI / 2, 0, 0), bevel=.01, parent=g)
    for i in range(4):
        box((.36, .03, .035), white, (0, y - .13, h2 + .5 + i * .08), (.4, 0, 0), .005, g)
    L = (W / 2 + .34) / math.cos(P)
    for f in (-1, 1):
        e = empty((0, .3 - D / 2 - .4, h2 + rise + .2), (0, 0, f * PI / 2), parent=g)
        sheet_metal(D + .8, L, zinc, (f * (D + .8) / 2, 0, 0), (P, 0, 0), e)
        tube([(0, y - .4, h2 + rise + .13), (f * (W / 2 + .3), y - .4, h2 - .09)], .055, white, smooth=False, parent=g)
        for i in range(8):
            t = (i + .6) / 8.4
            ball(.055, white, (f * (W / 2 + .3) * t, y - .42, h2 + rise + .03 - (rise + .22) * t), (1, .5, 1), seg=14, parent=g)
    cyl(.06, D + .8, zinc, (0, .3, h2 + rise + .22), (PI / 2, 0, 0), bevel=0, seg=16, parent=g)
    for i in range(3):
        box((1.3, .28, .14), mat('#e9d8bb', .9, bump=.4), (0, py - .55 - i * .24, F - .1 - i * .13), r=.02, parent=g)
    return g


def domino_table(loc, s=1.0):
    g = empty(loc, (0, 0, .3), s)
    box((1.0, 1.0, .06), wood('#9a5a34'), (0, 0, .72), r=.02, parent=g)
    for x in (-1, 1):
        for y in (-1, 1):
            tube([(x * .42, y * .42, .7), (x * .46, y * .46, 0)], .03, wood('#7a4326'), smooth=False, parent=g)
    q = random.Random(4)
    ivory, dot = mat('#fbf6e6', .3, bump=0, vary=.03, coat=.5), mat('ink', .5, bump=0)
    spots = {1: [(0, 0)], 2: [(-1, -1), (1, 1)], 3: [(-1, -1), (0, 0), (1, 1)], 4: [(-1, -1), (1, 1), (-1, 1), (1, -1)], 5: [(-1, -1), (1, 1), (-1, 1), (1, -1), (0, 0)], 6: [(-1, -1), (1, 1), (-1, 1), (1, -1), (-1, 0), (1, 0)]}

    def tile(x, y, a, m, n):
        e = empty((x, y, .77), (0, 0, a), parent=g)
        box((.1, .2, .035), ivory, r=.012, parent=e)
        box((.08, .006, .003), dot, (0, 0, .018), r=0, parent=e)
        for half, k in ((-.05, m), (.05, n)):
            for u, v in spots[k]:
                cyl(.0085, .003, dot, (u * .026, half + v * .026, .018), bevel=0, seg=10, parent=e)
    for i, (x, y, a, m, n) in enumerate(((-.3, 0, PI / 2, 6, 4), (-.09, 0, PI / 2, 4, 4), (.12, 0, PI / 2, 4, 2), (.28, .06, 0, 2, 5), (.28, .27, 0, 5, 1), (-.45, -.1, 0, 6, 3), (-.1, -.33, .3, 1, 6), (.12, -.36, -.4, 3, 5))):
        tile(x, y, a, m, n)
    return g


def dominican_republic():
    daylight('#7fd0d8', '#fdf0d3', '#ecd3a2', power=1150)
    sea = link(bpy.data.objects.new('sea', plane_mesh(60)), mat('#1f9fa6', .14, bump=.9, scale=3.4, vary=.2, coat=.4), (0, 67, .012))
    tube([(-40 + i, 7 + .1 * math.sin(i * 1.3), .02) for i in range(81)], .05, mat('#fdfdf6', .9, bump=.4))
    hills(['#7fc3b4', '#4fa58d'], 7, y=34, step=8, base=1.0, amp=2.2)
    grass((-7, -2.6, .6, 4), 260, 1, .3, '#57a35c'); grass((3.4, 8, .8, 4), 240, 2, .3, '#57a35c')
    x = .85
    cottage((x, 1.9, 0), -.05, 1.0)
    rocking_chair((x - 1.3, 1.02, .42), .35, .84); rocking_chair((x + 1.32, 1.02, .42), -.35, .84)
    domino_table((2.62, -1.75, 0), .95)
    for px, py, r in ((1.72, -1.75, .4), (3.2, -2.55, -1.2)):
        e = empty((px, py, 0), (0, 0, r))
        box((.42, .42, .05), mat('#ee7f9b', .55, bump=.1), (0, 0, .46), r=.02, parent=e)
        for a in (-1, 1):
            for b in (-1, 1):
                tube([(a * .16, b * .16, .45), (a * .2, b * .2, 0)], .022, wood('#7a4326'), smooth=False, parent=e)
    palm((-3.9, 2.4, 0), 1.2, .7, 3, 4.5); palm((4.7, 3.2, 0), 1.25, -.8, 9, 4.8); palm((-5.6, 4.2, 0), 1.0, -.5, 5, 4.4)
    blooms((-1.35, .45, .35), .42, 30, ['#e4572e', '#ee3f6c', '#f7b52a'], 2); blooms((3.3, .55, .35), .42, 30, ['#ee3f6c', '#e4572e', '#fff3df'], 5)
    app('do', (-1.75, -1.9, 1.88), 1.12)
    stack(9, (-.5, -2.5, .0), 1, 1.1); stack(5, (.05, -2.75, .0), 2, 1.1); spill(7, (.85, -2.9, .0), .3, 4, 1.05)
    view(((0, -12.6, 2.8), (.3, 0, 2.35), 38, (-1, -1.8, 2)), ((-.2, -13.4, 2.9), (.1, 0, 2.5), 62, (-1.5, -1.8, 2)))


# ---- Colombia ----

def sack(loc, rot=0, s=1.0, parent=None):
    g = empty(loc, (0, 0, rot), s, parent)
    m = mat('#c9a26a', .95, bump=1, scale=60, vary=.15)
    ball(.3, m, (0, 0, .3), (.95, .7, 1.1), parent=g)
    ball(.1, m, (0, 0, .62), (1.5, .8, .8), seg=20, parent=g)
    tube([(math.cos(a) * .1, math.sin(a) * .06, .57) for a in (i / 16 * TAU for i in range(16))], .016, mat('#8a5a2f', .9), cyclic=True, parent=g)


def jeep(loc, rot=0, s=1.0, color='#c8402f'):
    """The little open jeep that carries coffee down from the farms. It faces -X."""
    g = empty(loc, (0, 0, rot), s)
    p, dark, cream, chrome = mat(color, .35, bump=.03, coat=.7), mat('#1b2321', .75), mat('#f7eccf', .5, coat=.3), mat('#cfd6d3', .25, .9, .03)
    W = 1.42
    outline([(-1.5, .5), (-.42, .5), (-.42, .4), (.62, .4), (.62, .5), (1.62, .5), (1.62, 1.06), (.72, 1.06), (.5, .72), (-.2, .72), (-.42, 1.08), (-1.46, 1.0)], W, p, bevel=.045, parent=g)
    box((1.02, W - .1, .07), p, (-.96, 0, 1.06), (0, -.07, 0), r=.03, parent=g)
    for y in (-W / 2 + .14, W / 2 - .14):
        cyl(.13, .06, chrome, (-1.53, y, .86), (0, PI / 2, 0), bevel=.02, parent=g)
        ball(.105, mat('#fff1cf', .2, bump=0, vary=0, glow=1.6), (-1.55, y, .86), (.4, 1, 1), seg=24, parent=g)
    for i in range(7):
        box((.03, .035, .3), dark, (-1.535, -.24 + i * .08, .8), r=.01, parent=g)
    box((.1, W + .16, .13), cream, (-1.6, 0, .53), r=.03, parent=g)
    for y in (-W / 2 + .06, W / 2 - .06):
        tube([(-.42, y, 1.05), (-.36, y, 1.72)], .025, dark, smooth=False, parent=g)
    for z in (1.12, 1.72):
        box((.05, W - .08, .05), dark, (-.4 + (z - 1.12) * .1, 0, z), r=.01, parent=g)
    plate(W - .16, .56, glass('#dff3ee'), (-.38, 0, 1.42), (0, 0, PI / 2), parent=g)
    for y in (-.32, .32):
        box((.42, .46, .12), mat('#5b3420', .7, bump=.2), (.18, y, .84), r=.05, parent=g)
        box((.12, .46, .5), mat('#5b3420', .7, bump=.2), (.44, y, 1.12), (0, .15, 0), r=.05, parent=g)
    tube([(-.14 + math.cos(a) * .02, -.32 + math.cos(a) * .16, 1.16 + math.sin(a) * .16) for a in (i / 20 * TAU for i in range(20))], .016, dark, cyclic=True, parent=g)
    for x in (-1.0, 1.1):
        for y in (-W / 2 - .02, W / 2 + .02):
            cyl(.37, .22, dark, (x, y, .37), (PI / 2, 0, 0), bevel=.06, parent=g)
            cyl(.19, .24, cream, (x, y, .37), (PI / 2, 0, 0), bevel=.02, parent=g)
            cyl(.07, .27, chrome, (x, y, .37), (PI / 2, 0, 0), bevel=.01, parent=g)
        outline([(-.46 * math.cos(a), .46 * math.sin(a)) for a in (i / 16 * PI for i in range(17))], .1, p, (x, -W / 2 - .06, .42), bevel=.02, parent=g)
    for i, (x, y, z, r) in enumerate(((.95, -.36, .98, 0), (.95, .3, .98, .4), (1.38, -.3, .98, .2), (1.38, .32, .98, -.2), (1.16, -.05, 1.42, .1))):
        sack((x, y, z), r, .98, g)
    # A bunch of plantains on top, as they do.
    e = empty((1.2, -.42, 1.62), (.3, .4, .2), .9, g)
    for i in range(12):
        a = i / 12 * TAU
        tube([(math.cos(a) * .06, math.sin(a) * .06, .0), (math.cos(a) * .15, math.sin(a) * .15, .12), (math.cos(a) * .12, math.sin(a) * .12, .3)], .04, mat('#8fb23c', .55, bump=.05, vary=.2), radii=[.6, 1.1, .4], parent=e)
    return g


def hanging_basket(loc, colors, seed, parent):
    g = empty(loc, parent=parent)
    tube([(0, 0, .5), (0, 0, .15)], .006, mat('iron', .7, bump=0), smooth=False, parent=g)
    ball(.17, mat('clay', .85, bump=.3), (0, 0, 0), (1, 1, .75), seg=24, parent=g)
    blooms((0, 0, .06), .2, 16, colors, seed, g, .05)


def finca(loc, rot=0, s=1.0):
    """A coffee farm's house: white walls, painted woodwork, a balcony all the way across."""
    g = empty(loc, (0, 0, rot), s)
    white = mat('#fdf8ec', .95, bump=.5, scale=20, vary=.05)
    red, blue, yellow = '#c8402f', '#2369a6', '#f2b233'
    W, D, H = 4.5, 2.6, 1.95
    box((W, D, H * 2), white, (0, .4, H), r=.02, parent=g)
    y = .4 - D / 2
    # The painted skirting, with its raised pattern.
    box((W + .03, .07, .62), mat(blue, .8, bump=.25), (0, y - .02, .31), r=.01, parent=g)
    for i in range(11):
        x = -W / 2 + .22 + i * (W - .44) / 10
        if abs(x) > .62:
            e = empty((x, y - .065, .33), (0, PI / 4, 0), parent=g)
            box((.2, .03, .2), mat(yellow, .8, bump=.2), r=.012, parent=e); box((.1, .045, .1), mat(red, .8, bump=.2), r=.01, parent=e)
    box((W + .03, .08, .05), mat(red, .8), (0, y - .025, .64), r=.01, parent=g)
    double_doors(1.0, 1.66, (0, y - .02, .02), g, red, blue, yellow)
    for x in (-1.45, 1.45):
        double_doors(.8, 1.0, (x, y - .02, .74), g, red, blue, yellow)
    F = H + .02
    for x in (-1.6, 0, 1.6):
        double_doors(.8, 1.45, (x, y - .02, F + .05), g, red, blue, yellow)
    by = y - .98
    box((W + .3, 1.06, .1), wood('#8a4d2c'), (0, y - .5, F), r=.015, parent=g)
    for i in range(13):
        box((.09, 1.1, .1), wood('#6b3a20'), (-W / 2 + .05 + i * (W - .1) / 12, y - .5, F - .09), r=.01, parent=g)
    for i in range(5):
        x = -W / 2 - .02 + i * (W + .04) / 4
        box((.1, .1, F - .05), mat(red, .6, bump=.12), (x, by, F / 2 - .03), r=.015, parent=g)
        box((.1, .1, 1.5), mat(red, .6, bump=.12), (x, by, F + .77), r=.015, parent=g)
        for sx in (-1, 1):
            if abs(x + sx * .2) < W / 2 + .1:
                tube([(x + sx * .04, by, F + 1.16), (x + sx * .1, by, F + 1.36), (x + sx * .3, by, F + 1.47)], .03, mat(yellow, .6), parent=g)
    for z, c in ((.14, yellow), (.72, yellow)):
        box((W + .2, .08, .07), mat(c, .6), (0, by, F + z), r=.012, parent=g)
    for i in range(29):
        x = -W / 2 + .1 + i * (W - .2) / 28
        cyl(.028, .5, mat(blue, .6), (x, by, F + .43), bevel=.004, seg=12, parent=g)
        ball(.045, mat(red, .6), (x, by, F + .43), (1, 1, 1.2), seg=12, parent=g)
    for i, x in enumerate((-1.68, -.56, .56, 1.68)):
        hanging_basket((x, by + .1, F + 1.08), (['#ee3f6c', '#f7b52a'], ['#f08a1d', '#fff3df'], ['#e4572e', '#f59fb4'], ['#ee3f6c', '#fff3df'])[i], i, g)
    t = mat('clay', .75, bump=.25, scale=20, vary=.35)
    P, top = .42, H * 2 + .02
    rise = D / 2 * math.tan(P)
    gable(W, D, rise, white, (0, .4, top - .04), g)
    roof(W + .6, D / 2 + 1.25, P, t, (0, .4, top + rise + .1), 0, g); roof(W + .6, D / 2 + .3, P, t, (0, .4, top + rise + .1), 1, g)
    for i in range(22):
        cyl(.11, .28, t, (-W / 2 - .25 + i * (W + .5) / 21, .4, top + rise + .11), (0, PI / 2, 0), r2=.095, bevel=0, seg=16, parent=g)
    return g


def wax_palm(loc, s=1.0, seed=0):
    """Colombia's national tree: very tall and very thin."""
    g = empty(loc, scale=s)
    cyl(.09, 7, mat('#d9d3bf', .8, bump=.3, vary=.15), (0, 0, 3.5), r2=.07, bevel=0, seg=14, parent=g)
    for i in range(18):
        cyl(.092, .025, mat('#8f8a7a', .9), (0, 0, .4 + i * .36), bevel=0, seg=14, parent=g)
    q = random.Random(seed)
    me = frond_mesh('frond')
    for i in range(14):
        link(bpy.data.objects.new('f', me), None, (0, 0, 6.95), (0, -.5 + .9 * i / 14 + q.uniform(-.1, .1), i * 2.4), q.uniform(.6, .85), g)


def coffee_bush(loc, s=1.0, seed=0):
    q = random.Random(seed)
    g = empty(loc, scale=s)
    foliage((0, 0, .55), .5, 220, mat('#2f8a52', .4, bump=0, vary=.3, scale=30, coat=.4), seed, .17, 1.05, g)
    for i in range(46):
        a, b = q.uniform(0, TAU), q.uniform(-.6, 1.1)
        ball(.036, mat(q.choice(['#d3322b', '#e4572e', '#b3241f']), .3, bump=0, coat=.8), (math.cos(a) * .53 * math.cos(b), math.sin(a) * .53 * math.cos(b), .55 + .55 * math.sin(b)), seg=12, parent=g)


def colombia():
    daylight('#a4d8d6', '#f4f1d8', '#a8a35e', power=1150)
    hills(['#a8d6bd', '#74b98c', '#4a9d63', '#358552'], 12, y=13, step=6, base=1.5, amp=2.4)
    for x, y, s in ((-5.4, 14, 1.0), (-3.4, 19, 1.15), (4.9, 15, 1.05), (6.6, 19, 1.2), (-7.4, 19, 1.1), (3.7, 21, 1.1)):
        wax_palm((x, y, 1.2), s, int(x * 3) + 20)
    pavement(-7.4, 7.6, -5.6, -.7, seed=8)
    grass((-7.2, 8, -.6, 3.5), 700, 1, .22, '#4f9d50', avoid=((-2.4, 3.6, -.8, 3.8),))
    x = .7
    finca((x, 2.1, 0), -.04, 1.0)
    jeep((3.1, -1.2, .05), .36, .84, '#2f8f5e')
    for i, (px, py, s) in enumerate(((-3.3, .5, 1.0), (-4.4, 1.3, 1.1), (-3.0, 1.9, .9), (4.9, 1.4, 1.1))):
        coffee_bush((px, py, 0), s, i)
    app('co', (-1.8, -1.8, 1.93), 1.12)
    sack((-.3, -.35, .05), .2, 1.05); sack((.28, -.2, .05), -.3, .95)
    basket((.95, -1.05, .05), .3, .32, None)
    q = random.Random(5)
    for i in range(70):
        a, k = i * 2.4, .27 * math.sqrt(i / 70)
        ball(.045, mat(q.choice(['#d3322b', '#e4572e', '#b3241f', '#c9452b']), .3, bump=0, coat=.8), (.95 + math.cos(a) * k, -1.05 + math.sin(a) * k, .37 + .06 * (1 - k / .27)), seg=14)
    stack(9, (-.6, -2.4, .05), 1, 1.1); stack(5, (-.07, -2.65, .05), 2, 1.1); spill(7, (.7, -2.8, .05), .3, 4, 1.05)
    view(((0, -12.6, 3.1), (.3, 0, 2.5), 38, (-1, -1.6, 2)), ((-.3, -13.4, 3.2), (.0, 0, 2.6), 62, (-1.5, -1.7, 2)))


# ---- Kenya ----

def acacia(loc, s=1.0, seed=0):
    """Flat-topped, with its branches opening like an umbrella."""
    q = random.Random(seed)
    g = empty(loc, scale=s)
    b = wood('#6b4a34')
    tube([(0, 0, 0), (.08, 0, .8), (0, 0, 1.6)], .13, b, radii=[1.5, 1, .8], parent=g)
    for i in range(7):
        a = i / 7 * TAU + .3
        r = q.uniform(1.1, 1.7)
        end = (math.cos(a) * r, math.sin(a) * r * .8, 2.95 + q.uniform(-.1, .15))
        tube([(0, 0, 1.5), (end[0] * .35, end[1] * .35, 2.2), end], .06, b, radii=[1.2, .8, .3], parent=g)
        foliage((end[0], end[1], end[2] + .1), .72, 190, mat('#5c9a4d', .75, bump=0, vary=.35, scale=30), seed + i, .15, .26, g)
    foliage((0, 0, 3.2), 1.0, 320, mat('#6aa653', .75, bump=0, vary=.35, scale=30), seed + 9, .16, .24, g)
    return g


def kanga(k):
    """A printed cloth: a border, a middle, and no writing."""
    a, b, c = (('#e4572e', '#f7c548', '#1d3b34'), ('#1f7f9c', '#fdf3da', '#e98a2f'), ('#c62f56', '#fdf3da', '#1f7f78'), ('#f2a93b', '#7b2f4a', '#fdf3da'))[k]

    def draw(d, w, h):
        d.rectangle((0, 0, w, h), fill=a)
        d.rectangle((36, 36, w - 36, h - 36), outline=b, width=16)
        for i in range(17):
            x = 95 + i * (w - 190) / 16
            for y in (92, h - 92):
                d.ellipse((x - 17, y - 17, x + 17, y + 17), fill=b if i % 2 else c)
        for i in range(8):
            y = 160 + i * (h - 320) / 7
            for x in (92, w - 92):
                d.ellipse((x - 17, y - 17, x + 17, y + 17), fill=b if i % 2 else c)
        for r in range(4):
            for q in range(6):
                x, y = 210 + q * (w - 420) / 5, 200 + r * (h - 400) / 3
                for j in range(6):
                    t = j / 6 * TAU
                    px, py = x + math.cos(t) * 26, y + math.sin(t) * 26
                    d.ellipse((px - 17, py - 17, px + 17, py + 17), fill=(b, c)[(r + q) % 2])
                d.ellipse((x - 12, y - 12, x + 12, y + 12), fill=a)
    return painted(f'kanga{k}', (900, 700), draw)


def kenyan_home(loc, rot=0, s=1.0):
    """Cut stone under a tin roof, with a veranda, as so many homes upcountry are."""
    g = empty(loc, (0, 0, rot), s)
    W, D, H, F = 4.3, 2.7, 2.0, .28
    q = random.Random(3)
    box((W + .5, D + 1.6, F), mat('#b9a78c', .95, bump=.4), (0, -.4, F / 2), r=.02, parent=g)
    box((W - .04, D - .04, H), mat('#d6c7a8', .95), (0, .3, F + H / 2), r=0, parent=g)
    y = .3 - D / 2
    rows, h = 10, H / 10
    for r in range(rows):
        x = -W / 2 - (.22 if r % 2 else 0)
        while x < W / 2:
            w = .45
            a, b = max(x, -W / 2), min(x + w, W / 2)
            if b - a > .05:
                box((b - a - .022, .1, h - .022), mat(q.choice(['#d9b98a', '#e3c79b', '#cfae7f', '#dcc095', '#e0b98c']), .95, bump=.9, scale=14, vary=.12), ((a + b) / 2, y - .01, F + (r + .5) * h), r=.012, parent=g, seg=2)
            x += w
    blue = '#1f7f9c'
    e = empty((-.95 * 0, y - .08, F), parent=g)
    box((.98, .1, 1.74), mat('white', .7), (0, 0, .87), r=.015, parent=e)
    box((.82, .09, 1.66), mat(blue, .5, bump=.05, coat=.3), (0, -.03, .83), r=.01, parent=e)
    for z in (.42, 1.16):
        for sx in (-1, 1):
            box((.3, .03, .54), mat('#2b94b3', .5, bump=.05, coat=.3), (sx * .19, -.085, z), r=.02, parent=e)
    ball(.035, gold(), (.33, -.12, .8), seg=16, parent=e)
    for sx in (-1, 1):
        f = empty((sx * 1.35, y - .06, F + 1.08), parent=g)
        plate(.96, .86, mat('#ffcf8f', 1, bump=0, vary=.3, scale=4, glow=.8), (0, -.012, 0), parent=f)
        for x, z, a, b in ((0, .46, 1.12, .09), (0, -.46, 1.12, .09), (-.5, 0, .09, .9), (.5, 0, .09, .9), (0, 0, .05, .88)):
            box((a, .09, b), mat(blue, .5, coat=.3), (x, -.03, z), r=.01, parent=f)
        # The bars every window has, in a diamond.
        for i in range(-2, 3):
            tube([(i * .19 - .19, -.07, -.42), (i * .19 + .19, -.07, .42)] if abs(i) < 2 else [(i * .19 * .5, -.07, -.42), (i * .19 * .5, -.07, .42)], .009, mat('white', .5, bump=0), smooth=False, parent=f)
            if abs(i) < 2:
                tube([(i * .19 + .19, -.07, -.42), (i * .19 - .19, -.07, .42)], .009, mat('white', .5, bump=0), smooth=False, parent=f)
        box((1.2, .18, .07), mat('#cfc3ab', .9), (0, -.05, -.54), r=.015, parent=f)
    py = y - 1.02
    for x in (-W / 2 + .06, -.78, .78, W / 2 - .06):
        cyl(.06, H - .1, mat('white', .7), (x, py, F + H / 2 - .05), bevel=.01, seg=20, parent=g)
        box((.2, .2, .4), mat('#d9b98a', .95, bump=.8), (x, py, F + .2), r=.015, parent=g)
    red = mat('#b8452f', .5, .15, .2, 8, .16)
    sheet_metal(W + .6, 1.42, red, (0, y + .06, F + H + .28), (.24, 0, 0), g, .13, .028)
    box((W + .45, .07, .14), mat('white', .7), (0, py - .14, F + H - .06), r=.012, parent=g)
    P = .5
    rise = D / 2 * math.tan(P)
    gable(W, D, rise, mat('#d9b98a', .95, bump=.8, scale=14), (0, .3, F + H), g)
    tin_roof(W, D, P, red, (0, .3, F + H + .22), g, .35)
    # The tank that catches the rain off the roof.
    e = empty((W / 2 + .75, .2, 0), parent=g)
    box((1.0, 1.0, .4), mat('#b9a78c', .95, bump=.6), (0, 0, .2), r=.02, parent=e)
    tank = mat('#2f7f5f', .5, bump=.05, vary=.06)
    cyl(.46, 1.2, tank, (0, 0, 1.0), bevel=.05, parent=e)
    for i in range(6):
        tube([(math.cos(a) * .465, math.sin(a) * .465, .55 + i * .18) for a in (j / 32 * TAU for j in range(32))], .022, tank, cyclic=True, parent=e)
    cyl(.46, .2, tank, (0, 0, 1.69), r2=.16, bevel=.02, parent=e); cyl(.16, .1, tank, (0, 0, 1.82), bevel=.02, parent=e)
    tube([(-.6, -.5, 2.2), (-.35, -.45, 2.15), (-.05, -.1, 1.95), (0, 0, 1.8)], .035, mat('white', .6), parent=e)
    return g


def snowy_peak(x, y, s):
    """Mount Kenya, far off."""
    n, k, q = 40, 14, random.Random(2)
    ridge = [1 + .22 * math.sin(i * .9) + .14 * math.sin(i * 2.1 + 1) + q.uniform(-.05, .05) for i in range(n)]
    for lo, hi, c in ((0, .8, '#6f9fa0'), (.62, 1, '#f7fbfa')):
        vs, fs = [], []
        for j in range(k + 1):
            t = lo + (hi - lo) * j / k
            for i in range(n):
                a = i / n * TAU
                r = 9 * (1 - t) ** 1.15 * (1 + (ridge[i] - 1) * (1 - t * .3)) + (.2 if lo else .12)
                edge = .45 * math.sin(i * 1.7) * (1 if (j == 0 and lo) else 0)
                vs.append((math.cos(a) * r, math.sin(a) * r * .6, 6.2 * t + edge * .5))
        for j in range(k):
            for i in range(n):
                a, b = j * n + i, j * n + (i + 1) % n
                fs.append((a, b, b + n, a + n))
        me = bpy.data.meshes.new('peak')
        me.from_pydata(vs, [], fs)
        me.shade_smooth()
        link(bpy.data.objects.new('peak', me), mat(c, 1, bump=.8, scale=3, vary=.1), (x, y, 0), scale=s)


def kenya():
    daylight('#9ccfd6', '#fde3b4', '#c98f56', power=1200, warm='#ffdfb0')
    snowy_peak(-3.2, 40, 1.35)
    hills(['#a8c9a0', '#8db877', '#6fa35a'], 21, y=16, step=6, base=.9, amp=1.0)
    grass((-8, 8, .5, 6), 900, 1, .3, '#a9b552', avoid=((-2.4, 4.8, -.8, 4),)); grass((-8, -3.4, -2.6, .5), 160, 4, .22, '#a9b552')
    x = .8
    kenyan_home((x, 2.0, 0), -.04, 1.0)
    acacia((-4.6, 5.2, 0), 1.35, 2); acacia((6.6, 8.5, 0), 1.5, 6)
    # The washing: printed cloths on a line.
    a, b = (1.58, -.2, 1.98), (4.7, -.9, 2.02)  # from a post of the veranda
    for p in (b,):
        cyl(.04, 2.1, wood('#7a5136'), (p[0], p[1], 1.05), bevel=.01, seg=14)
    at = lambda t: tuple(u + (v - u) * t - (.12 * 4 * t * (1 - t) if i == 2 else 0) for i, (u, v) in enumerate(zip(a, b)))
    tube([at(i / 12) for i in range(13)], .009, mat('iron', .7, bump=0))
    for i, t in enumerate((.2, .5, .8)):
        px, py, pz = at(t)
        k = (0, 1, 3)[i]
        o = plate(.84, .7, picture(kanga(k), 0, .85), (px, py - .01, pz - .35), (0, 0, -.22), bend=lambda u, v, k=k: .05 * math.sin(u * 9 + k) * (1 - v) + .02 * math.sin(u * 23 + k), nx=40, ny=10)
        for sx in (-.34, .34):
            box((.03, .05, .1), wood('#e0b98c'), (px + sx, py - sx * .22, pz + .01), r=.005)
    blooms((-1.55, .3, .32), .42, 34, ['#e4572e', '#f08a1d', '#ee3f6c'], 2); blooms((2.6, .1, .28), .34, 24, ['#f7b52a', '#e4572e'], 5)
    app('ke', (-1.75, -1.85, 1.88), 1.12)
    stack(9, (-.5, -2.45, 0), 1, 1.1, 'KSh'); stack(5, (.05, -2.7, 0), 2, 1.1, 'KSh'); spill(7, (.85, -2.85, 0), .3, 4, 1.05, 'KSh')
    view(((0, -12.6, 2.8), (.35, 0, 2.3), 38, (-1, -1.8, 2)), ((-.2, -13.4, 2.9), (.05, 0, 2.5), 62, (-1.5, -1.8, 2)))


# ---- Pakistan ----

def bloom(d, x, y, r, a, b, c, n=8):
    for i in range(n):
        t = i / n * TAU
        px, py, k = x + math.cos(t) * r * .62, y + math.sin(t) * r * .62, r * .34
        d.ellipse((px - k, py - k, px + k, py + k), fill=a)
    d.ellipse((x - r * .5, y - r * .5, x + r * .5, y + r * .5), fill=b)
    d.ellipse((x - r * .2, y - r * .2, x + r * .2, y + r * .2), fill=c)


def truck_panel(name, w, h, base, cols, across):
    """Truck art: flowers in frames, chevrons round the edge."""
    def draw(d, W, H):
        d.rectangle((0, 0, W, H), fill=base)
        k = H // 9
        for i in range(0, W, k):
            for y0, y1 in ((0, k), (H, H - k)):
                d.polygon([(i, y0), (i + k, y0), (i + k / 2, y1)], fill=cols[(i // k) % len(cols)])
        d.rectangle((6, k + 4, W - 6, H - k - 4), outline=cols[1], width=8)
        for i in range(across):
            x = (i + .5) * W / across
            r = min(W / across, H - 2 * k) * .4
            d.ellipse((x - r * 1.12, H / 2 - r * 1.12, x + r * 1.12, H / 2 + r * 1.12), fill=cols[(i + 2) % len(cols)])
            bloom(d, x, H / 2, r, cols[(i + 1) % len(cols)], cols[i % len(cols)], '#fff6dd')
            if i:
                x = i * W / across
                d.polygon([(x, H / 2 - r * .9), (x + r * .28, H / 2), (x, H / 2 + r * .9), (x - r * .28, H / 2)], fill=cols[1])
    return painted(name, (int(w * 420), int(h * 420)), draw)


def art_truck(loc, rot=0, s=1.0):
    """A painted truck from the front, with its crown over the cab. It faces -Y."""
    g = empty(loc, (0, 0, rot), s)
    cols = ['#f3b72f', '#fff3d6', '#e0457b', '#2f9fc0', '#ef7a2b']
    p, dark, chrome = mat('#1a8a78', .35, bump=.03, coat=.7), mat('#1b2321', .75), mat('#dfe5e2', .2, .9, .03)
    W = 2.0
    panel = lambda name, w, h, loc, base, n, rot=(0, 0, 0), par=g: plate(w, h, picture(truck_panel(name, w, h, base, cols, n), .06, .45), loc, rot, parent=par)
    box((W, 1.5, 1.15), p, (0, 0, 1.0), r=.06, parent=g)
    box((W, 1.35, .95), p, (0, .1, 1.98), r=.08, parent=g)
    plate(1.68, .56, glass('#cfeae6', .03), (0, -.61, 2.08), parent=g)
    box((1.74, .02, .62), mat('#17332f', .3, bump=0), (0, -.585, 2.08), r=.01, parent=g)
    for z in (1.76, 2.4):
        box((1.86, .07, .06), mat('#f3b72f', .4, coat=.4), (0, -.61, z), r=.015, parent=g)
    for x in (-.92, 0, .92):
        box((.06, .07, .66), mat('#f3b72f', .4, coat=.4), (x, -.61, 2.08), r=.015, parent=g)
    panel('truck-hood', 1.9, .42, (0, -.765, 1.44), '#c62f56', 5)
    # The grille, lights and bumper.
    box((1.05, .06, .46), dark, (0, -.76, .98), r=.03, parent=g)
    for i in range(9):
        box((.05, .05, .42), chrome, (-.44 + i * .11, -.8, .98), r=.012, parent=g)
    for sx in (-1, 1):
        cyl(.17, .1, chrome, (sx * .75, -.77, .98), (PI / 2, 0, 0), bevel=.03, parent=g)
        ball(.14, mat('#fff1cf', .2, bump=0, vary=0, glow=1.8), (sx * .75, -.81, .98), (1, .4, 1), seg=24, parent=g)
        cyl(.42, .34, dark, (sx * .78, -.1, .42), (0, PI / 2, 0), bevel=.06, parent=g)
        for i in range(3):
            tube([(sx * 1.02, -.7, 2.3 - i * .06), (sx * 1.3, -.8, 2.2 - i * .06)], .018, chrome, smooth=False, parent=g)
        box((.2, .05, .34), chrome, (sx * 1.34, -.82, 2.1), r=.02, parent=g)
    panel('truck-bumper', 2.14, .3, (0, -.905, .58), '#2f5fae', 6)
    box((2.16, .12, .32), p, (0, -.835, .58), r=.03, parent=g)
    for i in range(24):  # the chains that ring as it drives
        x = -1.02 + i * 2.04 / 23
        tube([(x, -.86, .42), (x, -.86, .2)], .011, chrome, smooth=False, parent=g)
        ball(.026, gold(), (x, -.86, .17), seg=12, parent=g)
    # The crown.
    e = empty((0, -.62, 2.52), (.16, 0, 0), parent=g)
    crown = [(-1.18, 0), (1.18, 0), (1.26, .5), (1.05, .78), (.72, .8), (.42, 1.02), (0, 1.2), (-.42, 1.02), (-.72, .8), (-1.05, .78), (-1.26, .5)]
    outline(crown, .12, mat('#e98a2f', .45, coat=.4), (0, .07, 0), bevel=.03, parent=e)
    panel('truck-crown', 2.2, .5, (0, -.03, .3), '#1f6f9c', 5, par=e)
    panel('truck-top', 1.02, .4, (0, -.03, .8), '#c62f56', 3, par=e)
    for i, (x, z) in enumerate(crown[2:]):
        ball(.075, mat(cols[i % 5], .35, bump=0, coat=.8), (x, -.03, z), seg=20, parent=e)
        cyl(.012, .26, chrome, (x, .05, z + .13), bevel=0, seg=8, parent=e)
        outline([(0, 0), (.2, .05), (0, .1)], .008, mat(cols[(i + 2) % 5], .7), (x, .05, z + .16), bevel=0, parent=e)
    # The body behind it.
    box((2.2, 2.4, 2.0), mat('#b8452f', .5, coat=.3), (0, 2.1, 2.0), r=.05, parent=g)
    return g


def jharokha(loc, parent, s=1.0):
    """A covered balcony of carved wood."""
    g = empty(loc, scale=s, parent=parent)
    w1, w2 = wood('#7a4326'), wood('#9a5a34')
    for i in range(4):
        box((1.9 - i * .34, .72 - i * .15, .12), w1, (0, -.3 + i * .06, -.06 - i * .12), r=.03, parent=g)
    box((1.96, .78, .1), w2, (0, -.33, .05), r=.02, parent=g)
    for x in (-.88, -.3, .3, .88):
        cyl(.05, 1.25, w1, (x, -.64, .72), r2=.04, bevel=.006, seg=16, parent=g)
        for z in (.14, 1.18):
            cyl(.08, .08, w2, (x, -.64, z), bevel=.015, seg=16, parent=g)
    for x in (-.59, 0, .59):
        box((.53, .05, .42), w2, (x, -.64, .32), r=.012, parent=g)
        for i in range(3):
            for j in range(2):
                e = empty((x - .16 + i * .16, -.68, .23 + j * .17), (0, PI / 4, 0), parent=g)
                box((.085, .02, .085), w1, r=.006, parent=e)
        n = 14
        top = [(.265 * math.cos(a) * (1 + .1 * math.sin(a * 5) ** 2), .3 * math.sin(a) * (1 + .1 * math.sin(a * 5) ** 2)) for a in (k / n * PI for k in range(n + 1))]
        outline([(.285, 0), (.285, .4), (-.285, .4), (-.285, 0)] + list(reversed(top))[0:], .05, w2, (x, -.64, .98), bevel=.006, parent=g)
    box((2.05, .86, .1), w1, (0, -.33, 1.42), r=.02, parent=g)
    for i in range(22):
        outline([(-.045, 0), (.045, 0), (0, -.12)], .02, w2, (-.96 + i * 1.92 / 21, -.76, 1.38), bevel=.004, parent=g)
    for i in range(6):
        k = 1 - i / 6
        box((1.86 * k ** .6, .7 * k ** .6, .1), w2, (0, -.33, 1.5 + i * .075), r=.03, parent=g)
    ball(.06, gold(), (0, -.33, 1.98), (1, 1, 1.4), seg=16, parent=g)
    plate(1.7, 1.15, mat('#ffb765', 1, bump=0, vary=.3, scale=4, glow=1.1), (0, .0, .7), parent=g)


def haveli(loc, rot=0, s=1.0):
    """Thin old bricks, plaster arches, and a carved balcony over the door."""
    g = empty(loc, (0, 0, rot), s)
    W, D, H = 4.2, 2.6, 4.15
    b, trim = brick('#b8654a', 3.4), mat('#fbeed3', .85, bump=.25)
    box((W, D, H), b, (0, .3, H / 2), r=.01, parent=g)
    y = .3 - D / 2
    for z, d, h in ((H + .02, .3, .12), (H - .14, .16, .1), (2.12, .12, .1), (.2, .1, .4)):
        box((W + d, D + d, h), trim, (0, .3, z), r=.025, parent=g)
    n = 15
    for i in range(n):
        x = -W / 2 + (i + .5) * W / n
        outline([(-.115, 0), (.115, 0), (.115, .17), (.08, .26), (0, .34), (-.08, .26), (-.115, .17)], .1, trim, (x, y, H + .06), bevel=.015, parent=g)
    # The door, inside a tall plaster frame.
    f = empty((.25, y, 0), parent=g)
    box((1.7, .16, 2.05), trim, (0, -.02, 1.02), r=.02, parent=f)
    outline(arch(1.18, 1.86), .06, mat('#1a8a78', .7, bump=.2), (0, -.09, .02), bevel=.01, parent=f)
    outline(arch(.94, 1.68), .08, wood('#6b3a20'), (0, -.11, .02), bevel=.01, parent=f)
    for sx in (-1, 1):
        for z in (.3, .72, 1.1):
            box((.3, .04, .32), wood('#8a4d2b'), (sx * .22, -.17, z), r=.02, parent=f)
            ball(.022, gold(), (sx * .22, -.2, z), seg=12, parent=f)
    ball(.04, gold(), (.06, -.2, .8), seg=16, parent=f)
    for sx in (-1, 1):
        for z in (.35, .8, 1.25, 1.7):
            e = empty((sx * .72, -.12, z), (0, PI / 4, 0), parent=f)
            box((.15, .03, .15), mat('#1f6f9c', .5, coat=.4), r=.01, parent=e); box((.07, .045, .07), mat('#f3b72f', .5, coat=.4), r=.006, parent=e)
    for i in range(2):
        box((1.9 - i * .3, .6 - i * .25, .1), mat('stone', .9, bump=.4), (0, -.3 + i * .08, .05 + i * .1), r=.02, parent=f)
    for x in (-1.38, 1.62):
        arched_window(.66, 1.12, (x, y, .72), g, '#fbeed3', shutters='#1a8a78')
    for x in (-1.45, 1.72):
        arched_window(.6, 1.1, (x, y, 2.55), g, '#fbeed3', shutters='#1a8a78')
    jharokha((.25, y - .02, 2.36), g, .98)
    return g


def charpai(loc, rot=0, s=1.0):
    """The woven bed that every courtyard has."""
    g = empty(loc, (0, 0, rot), s)
    m = wood('#8a4d2c')
    for x in (-.85, .85):
        for y in (-.42, .42):
            cyl(.05, .52, m, (x, y, .26), r2=.065, bevel=.015, seg=20, parent=g); ball(.065, mat('#e0457b', .5, coat=.4), (x, y, .54), seg=16, parent=g)
        tube([(x, -.42, .42), (x, .42, .42)], .035, m, smooth=False, parent=g)
    for y in (-.42, .42):
        tube([(-.85, y, .42), (.85, y, .42)], .035, m, smooth=False, parent=g)
    cs = ['#f7eccf', '#e98a2f', '#f7eccf', '#1a8a78']
    for i in range(46):
        x = -.8 + i * 1.6 / 45
        box((.026, .84, .012), mat(cs[(i // 2) % 4], .9, bump=.4, scale=80), (x, 0, .435 + (.006 if i % 2 else 0)), r=.004, parent=g, seg=1)
    for i in range(22):
        box((1.62, .022, .012), mat(cs[(i // 2) % 2], .9, bump=.4, scale=80), (0, -.38 + i * .76 / 21, .444), r=.004, parent=g, seg=1)
    for x, c in ((-.58, '#c62f56'), (-.25, '#f3b72f')):
        cyl(.13, .62, mat(c, .85, bump=.2, sheen=.4), (x, .0, .58), (PI / 2, 0, 0), bevel=.05, seg=32, parent=g)
    return g


def pakistan():
    daylight('#a9d5d0', '#fbe6c0', '#cfa574', power=1150)
    hills(['#b9cfc0', '#94b9a4', '#75a48c'], 5, y=19, trees=0, base=1.6, amp=2.0)
    pavement(-7.4, 7.6, -5.6, -.6, seed=11)
    haveli((.2, 2.1, 0), -.04, 1.0)
    art_truck((3.12, -.15, .05), .3, .86)
    tree((-3.7, 3.4, 0), 1.45, 5, 520, '#4d9d5c')
    charpai((1.12, -1.3, .05), .12, .74)
    app('pk', (-1.85, -1.85, 1.93), 1.12)
    for x, y, r, h in ((-.55, .1, .24, .42), (-.12, -.12, .19, .34)):  # water pots
        ball(r, mat('#b9654a', .9, bump=.4), (x, y, r + .04), (1, 1, .95)); cyl(r * .5, .14, mat('#b9654a', .9, bump=.4), (x, y, r * 2 + .05), r2=r * .62, bevel=.02)
    a, b = (-2.3, .4, 4.95), (2.5, .35, 5.0)
    cs = ['#e0457b', '#f3b72f', '#1a8a78', '#ef7a2b', '#2f9fc0']
    tube([tuple(u + (v - u) * t - (.22 * 4 * t * (1 - t) if i == 2 else 0) for i, (u, v) in enumerate(zip(a, b))) for t in (k / 24 for k in range(25))], .009, mat('iron', .7, bump=0))
    for i in range(17):
        t = (i + .5) / 17
        outline([(-.1, 0), (.1, 0), (0, -.24)], .008, mat(cs[i % 5], .8, bump=0), (a[0] + (b[0] - a[0]) * t, .38, a[2] + (b[2] - a[2]) * t - .88 * t * (1 - t)), bevel=0)
    plant((-3.3, -.3, 0), 1.0, 2, 'clay')
    stack(9, (-.65, -2.4, .05), 1, 1.1, '₨'); stack(5, (-.12, -2.65, .05), 2, 1.1, '₨'); spill(7, (.65, -2.8, .05), .3, 4, 1.05, '₨')
    view(((0, -12.6, 3.0), (.35, 0, 2.4), 38, (-1, -1.6, 2)), ((-.3, -13.4, 3.1), (.1, 0, 2.55), 62, (-1.5, -1.7, 2)))


# ---- Bangladesh ----

def hood_art(d, W, H):
    """The painted back of a rickshaw's hood."""
    d.rectangle((0, 0, W, H), fill='#c62f56')
    for i in range(0, W, 60):
        d.pieslice((i, -30, i + 60, 30), 0, 180, fill='#f3b72f'); d.pieslice((i, H - 30, i + 60, H + 30), 180, 360, fill='#f3b72f')
    d.rounded_rectangle((60, 60, W - 60, H - 60), 40, fill='#1f7f9c', outline='#fff3d6', width=10)
    for i, (x, y, r) in enumerate(((.5, .5, 120), (.25, .5, 78), (.75, .5, 78), (.12, .3, 40), (.88, .3, 40), (.12, .72, 40), (.88, .72, 40))):
        bloom(d, W * x, H * y, r, ('#ef7a2b', '#f59fb4', '#f59fb4', '#fff3d6', '#fff3d6', '#fff3d6', '#fff3d6')[i], '#f3b72f', '#c62f56')


def cycle_rickshaw(loc, rot=0, s=1.0):
    """Three wheels, a bench, and a hood folded up. It faces -X."""
    g = empty(loc, (0, 0, rot), s)
    blue, gold_, dark, steel = mat('#1f6f9c', .35, bump=.02, coat=.7), mat('#f3b72f', .4, coat=.4), mat('#1b2321', .75), mat('#cfd6d3', .25, .9, .03)
    r = .5
    wheel(r, (-1.35, 0, r), g)
    for y in (-.52, .52):
        wheel(r, (.75, y, r), g)
        tube([(.75 + math.cos(a) * (r + .08), y, r + math.sin(a) * (r + .08)) for a in (i / 12 * PI for i in range(13))], .035, mat('#c62f56', .4, coat=.6), parent=g)
    H, P, S = (-1.02, 0, 1.12), (-.5, 0, .42), (-.3, 0, 1.0)
    for a, b, k in ((H, P, .03), (H, S, .026), (S, P, .028), (H, (-1.35, 0, r), .026), (P, (.75, 0, .5), .028), (S, (.3, 0, .62), .024), ((.75, -.52, .5), (.75, .52, .5), .03)):
        tube([a, b], k, blue, smooth=False, parent=g)
    tube([(-.78, -.3, 1.36), (-.95, -.2, 1.4), (-1.0, 0, 1.32), (-.95, .2, 1.4), (-.78, .3, 1.36)], .02, steel, parent=g)
    tube([H, (-1.0, 0, 1.32)], .022, steel, smooth=False, parent=g)
    ball(.15, dark, (-.26, 0, 1.08), (1.25, .8, .4), parent=g)
    cyl(.11, .03, steel, P, (PI / 2, 0, 0), bevel=.005, seg=32, parent=g)
    # The bench and its painted sides.
    box((.72, .98, .12), blue, (.72, 0, .74), r=.03, parent=g)
    box((.66, .92, .16), mat('#c62f56', .6, bump=.1, sheen=.4), (.7, 0, .88), r=.06, parent=g)
    box((.14, .92, .5), mat('#c62f56', .6, bump=.1, sheen=.4), (1.05, 0, 1.18), (0, .14, 0), r=.05, parent=g)
    for i in range(7):
        ball(.025, gold(), (.35, -.4 + i * .8 / 6, .88), seg=12, parent=g)
    side = picture(painted('rickshaw', (1200, 700), hood_art), .05, .5)
    plate(.74, .4, side, (.74, -.51, .92), parent=g)
    box((.3, .9, .05), blue, (.2, 0, .52), r=.02, parent=g)
    # The hood: cloth over three hoops.
    hoops = []
    for k, (tilt, w) in enumerate(((.1, .5), (-.32, .52), (-.78, .53), (-1.25, .53))):
        pts = []
        for i in range(17):
            a = i / 16 * PI
            y, z = -math.cos(a) * w, .28 + math.sin(a) ** .7 * .72
            pts.append((1.0 + math.sin(tilt) * z, y, 1.0 + math.cos(tilt) * z))
        hoops.append(pts)
        tube(pts, .016, gold_, parent=g)
    vs = [p for h in hoops for p in h]
    fs = [(j * 17 + i, j * 17 + i + 1, j * 17 + i + 18, j * 17 + i + 17) for j in range(3) for i in range(16)]
    me = bpy.data.meshes.new('hood')
    me.from_pydata(vs, [], fs)
    uv = me.uv_layers.new()
    for lo in me.loops:
        j, i = divmod(lo.vertex_index, 17)
        uv.data[lo.index].uv = (i / 16, 1 - j / 3)
    me.shade_smooth()
    o = link(bpy.data.objects.new('hood', me), side, parent=g)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .02
    for i in range(17):
        x, y, z = hoops[3][i]
        ball(.028, mat(('#f3b72f', '#fff3d6')[i % 2], .6), (x, y, z), seg=12, parent=g)
    return g


def nouka(loc, rot=0, s=1.0):
    """A country boat with a mat roof."""
    g = empty(loc, (0, 0, rot), s)
    n, vs, fs = 26, [], []
    for i in range(n + 1):
        t = i / n * 2 - 1
        w, z = .42 * (1 - abs(t) ** 2.4) + .01, .62 * abs(t) ** 2.6
        vs += [(t * 2.1, -w, .28 + z), (t * 2.1, -w * .55, .0 + z), (t * 2.1, w * .55, .0 + z), (t * 2.1, w, .28 + z)]
    for i in range(n):
        for j in range(3):
            a = i * 4 + j
            fs.append((a, a + 1, a + 5, a + 4))
    me = bpy.data.meshes.new('hull')
    me.from_pydata(vs, [], fs)
    me.shade_smooth()
    o = link(bpy.data.objects.new('hull', me), wood('#5a3321'), parent=g)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .05
    for sy in (-1, 1):
        tube([(t * 2.12, sy * (.43 * (1 - abs(t) ** 2.4) + .01), .3 + .62 * abs(t) ** 2.6) for t in (i / 12 * 2 - 1 for i in range(13))], .03, mat('#e98a2f', .6), parent=g)
    vs, fs, k = [], [], 14
    for j in range(2):
        for i in range(k + 1):
            a = i / k * PI
            vs.append((-.55 + j * 1.2, -math.cos(a) * .42, .3 + math.sin(a) * .5))
    fs = [(i, i + 1, i + k + 2, i + k + 1) for i in range(k)]
    me = bpy.data.meshes.new('mat')
    me.from_pydata(vs, [], fs)
    me.shade_smooth()
    link(bpy.data.objects.new('mat', me), woven('#c89f5c'), parent=g).modifiers.new('s', 'SOLIDIFY').thickness = .03
    for j in range(4):
        tube([(-.55 + j * .4, -math.cos(a) * .435, .3 + math.sin(a) * .515) for a in (i / 12 * PI for i in range(13))], .016, wood('#8a5a37'), parent=g)
    return g


def lily(loc, s=1.0, seed=0, flower_=True):
    """The water lily on the country's emblem, and its pads."""
    q = random.Random(seed)
    g = empty(loc, scale=s)
    for i in range(3):
        a, r = i * 2.1 + seed, q.uniform(.24, .34)
        pts = [(math.cos(t) * r, math.sin(t) * r) for t in (.25 + k / 28 * (TAU - .5) for k in range(29))] + [(0, 0)]
        outline(pts, .012, mat('#3f9a5c', .4, bump=.1, vary=.25, coat=.4), (math.cos(a) * .36, math.sin(a) * .36, .012 + i * .004), (0, 0, a), bevel=.004, parent=g)
    if flower_:
        for ring, (n, tilt, l) in enumerate(((9, .35, .24), (8, .75, .22), (6, 1.15, .18))):
            for i in range(n):
                a = i / n * TAU + ring * .3
                e = empty((0, 0, .06), (0, 0, a), parent=g)
                o = ball(.12, mat('#fffaf3', .5, bump=0, vary=.04, sheen=.3), (l * math.cos(tilt) * .62, 0, l * math.sin(tilt) * .62 + .02), (1, .42, .16), (0, -tilt, 0), 20, e)
        ball(.055, mat('#f3b72f', .6, bump=.5), (0, 0, .13), seg=16, parent=g)


def tin_house(loc, rot=0, s=1.0):
    """A village home: painted tin walls on an earth plinth, with a deep veranda."""
    g = empty(loc, (0, 0, rot), s)
    W, D, H, F = 4.3, 2.6, 1.95, .5
    earth = mat('#b98a5c', .98, bump=.5, scale=10, vary=.12)
    box((W + .7, D + 1.7, F), earth, (0, -.35, F / 2), r=.08, parent=g)
    for i in range(2):
        box((1.4, .34, .2), earth, (0, -.35 - (D + 1.7) / 2 - .12 - i * .28, .34 - i * .19), r=.04, parent=g)
    y = .3 - D / 2
    box((W - .06, D, H), mat('#2b7a86', .8), (0, .3, F + H / 2), r=0, parent=g)
    tin = mat('#2f9fb0', .45, .2, .12, 8, .14)
    sheet_metal(W, H, tin, (0, y - .03, F + H), (PI / 2, 0, 0), g, .12, .022)
    timber = mat('#fdf3da', .7, bump=.15)
    for x in (-W / 2, W / 2):
        box((.12, .12, H), timber, (x, y - .04, F + H / 2), r=.012, parent=g)
    for z in (.05, H - .05):
        box((W, .1, .1), timber, (0, y - .05, F + z), r=.012, parent=g)
    double_doors(.95, 1.62, (0, y - .07, F), g, '#e98a2f', '#f3b72f', '#fdf3da')
    for sx in (-1, 1):
        f = empty((sx * 1.32, y - .08, F + 1.05), parent=g)
        plate(.7, .72, mat('#ffcf8f', 1, bump=0, vary=.3, scale=4, glow=.9), parent=f)
        for i in range(6):
            cyl(.012, .74, mat('iron', .5, .5), (-.3 + i * .12, -.03, 0), bevel=0, seg=8, parent=f)
        for x, z, a, b in ((0, .39, .86, .08), (0, -.39, .86, .08), (-.39, 0, .08, .78), (.39, 0, .08, .78)):
            box((a, .08, b), timber, (x, -.02, z), r=.01, parent=f)
        for k in (-1, 1):
            e = empty((k * .43, -.05, 0), (0, 0, k * -.35), parent=f)
            box((.36, .04, .76), mat('#e98a2f', .6, bump=.12), (k * .18, 0, 0), r=.012, parent=e); box((.22, .03, .56), mat('#f3b72f', .6), (k * .18, -.03, 0), r=.01, parent=e)
    py = y - 1.1
    for x in (-W / 2 + .05, -.8, .8, W / 2 - .05):
        box((.1, .1, H - .1), timber, (x, py, F + H / 2 - .05), r=.012, parent=g)
        for sx in (-1, 1):
            tube([(x, py, F + H - .5), (x + sx * .28, py, F + H - .14)], .022, timber, smooth=False, parent=g)
    silver = mat('#cdd8d6', .35, .6, .12, 8, .18)
    sheet_metal(W + .6, 1.5, silver, (0, y + .06, F + H + .26), (.22, 0, 0), g, .13, .026)
    box((W + .4, .06, .16), mat('#e98a2f', .6), (0, py - .16, F + H - .08), r=.012, parent=g)
    n = 26
    for i in range(n):
        outline([(-.075, 0), (.075, 0), (.075, -.05), (0, -.15), (-.075, -.05)], .02, mat('#f3b72f' if i % 2 else '#fdf3da', .6), (-(W + .3) / 2 + (i + .5) * (W + .3) / n, py - .2, F + H - .14), bevel=.003, parent=g)
    P = .58
    rise = D / 2 * math.tan(P)
    gable(W, D, rise, mat('#2f9fb0', .6), (0, .3, F + H), g)
    tin_roof(W, D, P, silver, (0, .3, F + H + .22), g, .35)
    return g


def bangladesh():
    daylight('#8accc4', '#f9ecc9', '#6fa851', power=1100)
    hills(['#9ccfa5', '#74b878', '#54a35d'], 9, y=15, step=6, base=.7, amp=.7)
    # The pond in front. The bank curves round it.
    link(bpy.data.objects.new('water', plane_mesh(1)), mat('#1f8583', .1, bump=.55, scale=3, vary=.15, coat=.6), (0, -7.2, .014), scale=(16, 4.55, 1))
    earth = mat('#b98a5c', .98, bump=.6, scale=8, vary=.14)
    n = 60
    edge = [(-11 + 22 * i / n, -2.95 + .28 * math.sin(i * .35 + 1) + .12 * math.sin(i * .9)) for i in range(n + 1)]
    outline(edge + [(11, .4), (-11, .4)], .34, earth, (0, 0, -.13), (0, 0, 0), bevel=.05)
    grass((-8, 8, .2, 7), 1500, 1, .34, '#5fae45', avoid=((-2.3, 4.0, -.6, 4),)); grass((-7, 7, -.55, .35), 260, 7, .16, '#5fae45', avoid=((-2.8, 4.6, -.6, .4),))
    x = .75
    tin_house((x, 2.1, .04), -.04, 1.0)
    banana((-3.4, 1.7, 0), 1.5, 2); banana((-4.4, 2.8, 0), 1.7, 8); banana((4.55, 2.9, 0), 1.7, 5)
    palm((5.9, 5.0, 0), 1.2, -.5, 9, 4.6)
    cycle_rickshaw((2.38, -.95, .04), .3, .88)
    nouka((2.2, -4.2, .02), .14, .78)
    for i, (px, py, s, f) in enumerate(((-3.0, -3.9, 1.1, True), (.35, -4.0, 1.0, True), (-.75, -4.55, .95, True), (-2.0, -4.75, .9, False), (.95, -4.9, .9, True), (-3.6, -4.8, 1.0, True))):
        lily((px, py, .02), s, i, f)
    app('bd', (-1.75, -1.75, 1.93), 1.12)
    blooms((-.65, .2, .32), .34, 30, ['#f3b72f', '#ef7a2b'], 2)
    stack(9, (-.5, -2.2, .04), 1, 1.1, 'Tk'); stack(5, (.05, -2.4, .04), 2, 1.1, 'Tk'); spill(6, (.8, -2.35, .04), .26, 4, 1.05, 'Tk')
    view(((0, -12.6, 3.2), (.3, 0, 2.15), 38, (-1, -1.6, 2)), ((-.2, -13.4, 3.4), (.05, 0, 2.3), 62, (-1.5, -1.6, 2)))


SCENES = {'vietnam': vietnam, 'the-dominican-republic': dominican_republic, 'colombia': colombia, 'kenya': kenya, 'pakistan': pakistan, 'bangladesh': bangladesh}
