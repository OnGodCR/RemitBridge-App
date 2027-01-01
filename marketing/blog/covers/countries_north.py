"""The third set of homes for the country pages: Canada and the UK. Rendered through countries.py,
which has the camera and the sizes.
"""
from countries import *
from countries_more import blooms, gable


# ---- Canada ----

MAPLE = ('#d8432b', '#e8722c', '#f0a02f', '#c4312a')


def maple(loc, s=1.0, seed=0, colors=MAPLE):
    """In October, when they're red at the top and gold underneath."""
    g = empty(loc, scale=s)
    bark = wood('#5a3d2a')
    tube([(0, 0, 0), (.05, 0, .8), (-.03, 0, 1.5), (.02, 0, 2.2)], .11, bark, radii=[1.5, 1, .8, .5], parent=g)
    for a, b, c in ((-.6, .1, 2.0), (.55, -.1, 2.1), (.1, .3, 2.5)):
        tube([(0, 0, 1.2), (a * .5, b * .5, 1.6), (a, b, c)], .05, bark, radii=[1, .8, .4], parent=g)
    leaf = lambda i: mat(colors[i % len(colors)], .7, bump=0, vary=.3, scale=30)
    foliage((0, 0, 2.7), .85, 380, leaf(seed), seed, .19, .95, g)
    foliage((-.62, -.1, 2.15), .55, 170, leaf(seed + 1), seed + 1, .17, .9, g)
    foliage((.62, -.12, 2.25), .55, 170, leaf(seed + 2), seed + 2, .17, .9, g)
    foliage((.05, -.45, 2.0), .45, 120, leaf(seed + 1), seed + 3, .16, .8, g)
    for o in g.children_recursive:  # the kit puts a dark green ball inside every treetop
        if o.type == 'MESH' and o.name.startswith('ball'):
            o.data.materials[0] = mat('#8f2f1f', .95, bump=1, scale=14, vary=.3)
    return g


def fallen(n, area_, seed=0, avoid=()):
    q = random.Random(seed)
    protos = []
    for c in MAPLE:
        me = leaf_mesh().copy()
        me.materials.clear()
        me.materials.append(mat(c, .75, bump=0, vary=.25, scale=30))
        protos.append(me)
    x0, x1, y0, y1 = area_
    for _ in range(n):
        x, y = q.uniform(x0, x1), q.uniform(y0, y1)
        if any(a <= x <= b and c <= y <= d for a, b, c, d in avoid):
            continue
        link(bpy.data.objects.new('fl', q.choice(protos)), None, (x, y, .05 + q.uniform(0, .03)), (q.uniform(-.25, .25), q.uniform(-.25, .25), q.uniform(0, 6)), q.uniform(.1, .17))


def rockies(y, peaks):
    """Bare peaks (x, height, half the width) with snow on their shoulders."""
    from mathutils import noise
    nx, ny, w, d = 800, 170, 90, 22
    nz = lambda x, v, k: noise.noise(Vector((x * k, v * k, k)))
    vs, high = [], []
    for j in range(ny + 1):
        v = j / ny * d
        for i in range(nx + 1):
            x = -w / 2 + w * i / nx
            bx, bv = x + 1.5 * nz(x, v, .3) + .5 * nz(x, v, .9), v + 1.2 * nz(v, x, .35)
            z, top = max(((h * (1 - max(abs(bx - px) / half, abs(bv - d / 2) / (d / 2)) * .55 - math.hypot((bx - px) / half, (bv - d / 2) / (d / 2)) * .45), h) for px, h, half in peaks))
            z += .5 * nz(x, v, 1.1) + .28 * nz(x, v, 2.3)
            vs.append((x, y + v, max(-.3, z)))
            high.append(z / top + .11 * nz(x, v, 1.0) + .07 * nz(x, v, 2.6))
    rock, snow = [], []
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            (snow if high[a] > .56 else rock).append((a, a + 1, a + nx + 2, a + nx + 1))
    for fs, c, g in ((rock, '#7fa3ad', .22), (snow, '#f4f9f8', .5)):
        me = bpy.data.meshes.new('rockies')
        me.from_pydata(vs, [], fs)
        link(bpy.data.objects.new('rockies', me), mat(c, 1, bump=.5, scale=6, vary=.1, glow=g))
    area((-26, 6, 26), (0, 42, 5), 8, 26000, '#fff0dc')


def log_cabin(loc, rot=0, s=1.0):
    """Round logs crossed at the corners, a stone chimney, a green metal roof and a porch."""
    g = empty(loc, (0, 0, rot), s)
    log, end, trim = wood('#a8703f'), mat('#d9ab72', .85, bump=.5, scale=40, vary=.15), wood('#6f4526')
    stone = [mat(c, .95, bump=.6, scale=12, vary=.2) for c in ('#9aa19a', '#848c86', '#b3b5aa', '#a39a8b')]
    W, D, F, r, n = 4.3, 2.7, .42, .125, 9
    y = -D / 2
    q = random.Random(2)
    # Field stones under it.
    for i in range(20):
        ball(.2, stone[i % 4], (-W / 2 + .1 + i * (W - .2) / 19, y - .02, .2), (1.0, .7, q.uniform(.85, 1.15)), (0, q.uniform(-.3, .3), 0), 20, g)
    box((W, D, F), mat('#7f857e', .95, bump=.6), (0, 0, F / 2), r=.02, parent=g)
    box((W - .1, D - .1, n * r * 1.9), mat('#e9d6b2', .95, bump=.3), (0, 0, F + n * r * .95), r=.01, parent=g)
    for i in range(n):
        z = F + r + i * r * 1.9
        for yy in (y, -y):
            cyl(r, W + .62, log, (0, yy, z), (0, PI / 2, 0), bevel=.012, seg=28, parent=g)
            for sx in (-1, 1):
                cyl(r * .86, .012, end, (sx * (W / 2 + .312), yy, z), (0, PI / 2, 0), bevel=0, seg=28, parent=g)
        for xx in (-W / 2, W / 2):
            cyl(r, D + (.56 if i < n - 1 else -.3), log, (xx, 0, z + r * .95), (PI / 2, 0, 0), bevel=.012, seg=28, parent=g)
            if i < n - 1:
                cyl(r * .86, .012, end, (xx, y - .285, z + r * .95), (PI / 2, 0, 0), bevel=0, seg=28, parent=g)
    H = F + n * r * 1.9 + .1
    # The door and two lit windows.
    box((1.12, .2, 1.72), trim, (0, y - .1, F + .86), r=.02, parent=g)
    box((.92, .14, 1.6), mat('#b8382b', .55, bump=.12, coat=.2), (0, y - .17, F + .82), r=.02, parent=g)
    for z in (.36, .74):
        box((.66, .03, .28), mat('#a02d22', .55, bump=.1), (0, y - .245, F + z), r=.015, parent=g)
    plate(.6, .46, mat('#ffcf8f', .5, bump=0, glow=1.6), (0, y - .25, F + 1.24), parent=g)
    for x, z, a, b in ((0, 1.24, .03, .46), (0, 1.24, .6, .03)):
        box((a, .03, b), mat('#a02d22', .55), (x, y - .255, F + z), r=.004, parent=g)
    ball(.035, gold(), (.36, y - .27, F + .78), seg=16, parent=g)
    for sx in (-1, 1):
        box((1.06, .2, .98), trim, (sx * 1.38, y - .08, F + .98), r=.02, parent=g)
        window(.8, .74, (sx * 1.38, y - .17, F + .98), g, trim='#f6efe0', shutters=None, box_=False, glow=1.9, seed=3 + sx)
        box((.98, .28, .2), wood('#7a4a2c'), (sx * 1.38, y - .28, F + .42), r=.02, parent=g)
        blooms((sx * 1.38, y - .3, F + .5), .34, 18, ['#f0a02f', '#e8722c', '#f6d873'], 4 + sx, g, .06)
    # A wreath of leaves on the door, and a lamp.
    for i in range(44):
        a = i / 44 * TAU
        ball(.035, mat(MAPLE[i % 4], .8, bump=.5), (math.cos(a) * .2, y - .29 - (i % 3) * .012, F + 1.24 + math.sin(a) * .2), (1.1, .5, .9), seg=10, parent=g)
    lantern((.74, y - .2, F + 1.34), g, 14)
    # The roof: ridge along X, its gable ends in boards.
    P = .62
    rise = D / 2 * math.tan(P)
    gable(W, D, rise, wood('#8f5b33'), (0, 0, H - .04), g)
    green = mat('#2f6f5a', .42, .25, .06, 10, .08, .3)
    for f in (0, PI):
        e = empty((0, 0, H + rise + .1), (0, 0, f), parent=g)
        L = (D / 2 + (1.3 if f == 0 else .4)) / math.cos(P)
        box((W + .9, L, .05), green, (0, -L / 2 * math.cos(P), -L / 2 * math.sin(P)), (P, 0, 0), .012, e)
        for i in range(15):
            box((.035, L, .05), green, (-W / 2 - .42 + i * (W + .84) / 14, -L / 2 * math.cos(P) - .02, -L / 2 * math.sin(P) + .04), (P, 0, 0), .01, e)
    cyl(.07, W + .9, green, (0, 0, H + rise + .13), (0, PI / 2, 0), bevel=0, seg=18, parent=g)
    # A small gable over the door, with the loft's window.
    dy = y - .32
    dz = H + rise + .1 - (-dy) * math.tan(P)
    dw, dp = 1.5, .78
    dr = dw / 2 * math.tan(dp)
    box((dw - .16, 1.3, 1.0), wood('#8f5b33'), (0, dy + .66, dz + .28), r=.01, parent=g)
    outline([(-dw / 2 + .08, 0), (dw / 2 - .08, 0), (0, dr)], .9, wood('#8f5b33'), (0, dy + .45, dz + .76), bevel=0, parent=g)
    window(.72, .66, (0, dy - .03, dz + .42), g, trim='#f6efe0', shutters=None, box_=False, glow=1.9, seed=2)
    L = (dw / 2 + .2) / math.cos(dp)
    for sx in (-1, 1):
        box((L, 1.75, .05), green, (sx * L / 2 * math.cos(dp), dy + .62, dz + .84 + dr - L / 2 * math.sin(dp)), (0, sx * dp, 0), .012, g)
        tube([(0, dy - .25, dz + .84 + dr), (sx * (dw / 2 + .2), dy - .25, dz + .84 + dr - L * math.sin(dp))], .05, mat('#f6efe0', .6, bump=.1), smooth=False, parent=g)
    # The porch under the long side of the roof.
    py = y - .95
    for i in range(16):
        box((W + .5, .068, .07), wood('#9a6a40'), (0, y - .05 - i * .072, F - .02), r=.01, parent=g)
    top = H + rise + .1 - (D / 2 + .95) * math.tan(P)
    for x in (-W / 2 - .08, -.78, .78, W / 2 + .08):
        cyl(.08, top - F - .06, log, (x, py, F + (top - F) / 2 - .04), bevel=.01, seg=22, parent=g)
    cyl(.075, W + .6, log, (0, py, top - .1), (0, PI / 2, 0), bevel=.01, seg=22, parent=g)
    for x0, x1 in ((-W / 2 - .08, -.78), (.78, W / 2 + .08)):
        for z in (.18, .62):
            cyl(.04, x1 - x0, log, ((x0 + x1) / 2, py, F + z), (0, PI / 2, 0), bevel=0, seg=16, parent=g)
        for a, b in ((.18, .62), (.62, .18)):
            tube([(x0 + .06, py, F + a), (x1 - .06, py, F + b)], .03, log, smooth=False, parent=g)
    for i in range(3):
        box((1.4, .3, .13), stone[i], (0, py - .24 - i * .26, F - .1 - i * .13), r=.03, parent=g)
    # The chimney, stone by stone, with a little smoke.
    cx, cy = W / 2 - .62, .35
    box((.62, .55, 2.2), stone[1], (cx, cy, H + .95), r=.03, parent=g)
    for k in range(9):
        for i in range(3):
            ball(.14, stone[(i + k) % 4], (cx - .22 + i * .22, cy - .27, H + .3 + k * .2), (q.uniform(.9, 1.15), .5, q.uniform(.68, .85)), (0, q.uniform(-.3, .3), 0), 16, g)
        ball(.14, stone[k % 4], (cx - .31, cy, H + .3 + k * .2), (.5, 1.2, .8), seg=16, parent=g)
    box((.78, .7, .12), stone[2], (cx, cy, H + 2.1), r=.03, parent=g)
    return g


def canoe(loc, rot, s=1.0, color='#c8362b', parent=None):
    """Cedar ribs inside, painted canvas outside, both ends turned up."""
    g = empty(loc, rot, s, parent)
    n, k = 40, 12
    vs, fs = [], []
    for i in range(n + 1):
        t = i / n * 2 - 1
        w = .36 * (1 - abs(t) ** 2.4) + .012
        top, low = .42 + .26 * abs(t) ** 4, .02 + .1 * abs(t) ** 5
        for j in range(k + 1):
            a = j / k * PI
            vs.append((t * 1.9, -math.cos(a) * w * (1 - .1 * (1 - math.sin(a))), top - (top - low) * math.sin(a) ** .7))
    for i in range(n):
        for j in range(k):
            a = i * (k + 1) + j
            fs.append((a, a + 1, a + k + 2, a + k + 1))
    for c, d in ((color, .012), ('#c98f55', -.006)):
        me = bpy.data.meshes.new('canoe')
        me.from_pydata(vs, [], fs)
        me.shade_smooth()
        o = link(bpy.data.objects.new('canoe', me), mat(c, .3, bump=.03, coat=.7) if c == color else wood(c), parent=g)
        m = o.modifiers.new('s', 'SOLIDIFY')
        m.thickness, m.offset = abs(d), 1 if d > 0 else -1
    rail = wood('#b9793f')
    for sy in (-1, 1):
        tube([(t * 1.9, sy * (.36 * (1 - abs(t) ** 2.4) + .012), .43 + .26 * abs(t) ** 4) for t in (i / 24 * 2 - 1 for i in range(25))], .022, rail, parent=g)
    for x in (-1.1, 0, 1.1):
        w = .7 * (1 - abs(x / 1.9) ** 2.4)
        box((.16 if x else .07, w, .03), rail, (x, 0, .4), r=.01, parent=g)
    return g


def paddle(loc, rot, s=1.0, parent=None):
    g = empty(loc, rot, s, parent)
    m = wood('#d09a58')
    tube([(0, 0, .5), (0, 0, 1.75)], .024, m, smooth=False, parent=g)
    outline([(-.02, .55), (-.1, .42), (-.115, .15), (-.07, .0), (.07, .0), (.115, .15), (.1, .42), (.02, .55)], .022, m, bevel=.01, parent=g)
    outline([(-.11, .02), (-.07, -.0), (.07, .0), (.11, .02), (.116, .14), (-.116, .14)], .026, mat('#c8362b', .4, bump=0, coat=.5), bevel=.01, parent=g)
    box((.17, .04, .05), m, (0, 0, 1.77), r=.02, parent=g)
    return g


def lake_chair(loc, rot=0, s=1.0, color='#e0452f'):
    """The slatted wooden chair on every dock."""
    g = empty(loc, (0, 0, rot), s)
    m = mat(color, .55, bump=.15, vary=.08, coat=.2)
    for x in (-.36, .36):
        outline([(-.52, 0), (-.4, 0), (-.28, .3), (.6, .02), (.74, .02), (.72, .1), (-.24, .47), (-.44, .47)], .05, m, (x, 0, 0), (PI / 2, 0, PI / 2), .008, g)
        box((.17, .92, .035), m, (x * 1.12, -.06, .64), r=.03, parent=g)
        box((.07, .05, .64), m, (x, -.44, .32), r=.01, parent=g)
    for i in range(6):
        box((.7, .1, .03), m, (0, -.42 + i * .125, .46 - i * .042), (-.33, 0, 0), .008, g)
    e = empty((0, .26, .26), (-.42, 0, 0), parent=g)
    for i in range(7):
        x = (i - 3) * .104
        h = 1.02 - .035 * (i - 3) ** 2
        box((.092, .028, h), m, (x, 0, h / 2), r=.014, parent=e)
    for z in (.3, .72):
        box((.72, .04, .07), m, (0, .03, z), r=.01, parent=e)
    return g


def firewood(loc, rot=0, s=1.0):
    g = empty(loc, (0, 0, rot), s)
    q = random.Random(7)
    bark, cut = mat('#6b4a34', .95, bump=1, scale=18, vary=.3), mat('#e3b981', .85, bump=.5, scale=40, vary=.15)
    for r in range(5):
        for i in range(9 - r):
            x, z, k = (i - (8 - r) / 2) * .215, .11 + r * .186, q.uniform(.095, .11)
            cyl(k, .6, bark, (x, 0, z), (PI / 2, 0, 0), bevel=.01, seg=14, parent=g)
            cyl(k * .86, .012, cut, (x, -.303, z), (PI / 2, 0, 0), bevel=0, seg=14, parent=g)
            cyl(k * .4, .014, mat('#c4935a', .85), (x + .01, -.304, z), (PI / 2, 0, 0), bevel=0, seg=12, parent=g)


def canada():
    daylight('#8cc8dc', '#eef3e4', '#66864a', power=1100)
    rockies(32, ((-9.5, 15.5, 10), (3.6, 17, 11), (15, 14, 10), (-21, 14, 11), (27, 15, 12), (-2.6, 12, 7)))
    hills(['#3f7a62'], 3, y=28, base=.5, amp=.7, trees=110)
    link(bpy.data.objects.new('lake', plane_mesh(14)), mat('#2f9fae', .1, bump=.5, scale=2.4, vary=.15, coat=.5), (0, 20.5, .03), (0, 0, 0), (3, 1, 1))
    for x, y, s, k in ((-6.6, 5.6, 1.5, 1), (-5.2, 7.2, 1.7, 2), (6.4, 5.8, 1.6, 3), (7.6, 4.3, 1.4, 4), (5.0, 7.4, 1.5, 5), (-8.0, 4.2, 1.3, 6)):
        pine((x, y, 0), s, k)
    grass((-8, 8.5, -3.4, 4.5), 900, 1, .2, '#5f8f45', avoid=((-2.3, 4.2, -.9, 4.2),))
    x = .95
    log_cabin((x, 1.75, 0), -.04, 1.0)
    maple((-3.6, 2.5, 0), 1.55, 0); maple((5.2, 2.9, 0), 1.5, 2); maple((-6.0, 3.6, 0), 1.3, 1)
    fallen(420, (-6.5, 7, -4.2, 2), 3, avoid=((-1.5, 3.4, -.3, 2),))
    lake_chair((2.5, -1.35, 0), -.3, .95, '#e9a52c'); lake_chair((3.6, -1.1, 0), -.1, .95, '#f4efe2')
    canoe((2.5, -2.75, .02), (.1, 0, .1), .66)
    paddle((-.72, -.02, .03), (-.16, -.1, 0), .9)
    firewood((-1.15, -.42, 0), .06, .78)
    app('ca', (-1.85, -1.9, 1.88), 1.12)
    stack(9, (-.65, -2.45, 0), 1, 1.1); stack(5, (-.1, -2.7, 0), 2, 1.1); spill(7, (.7, -2.85, 0), .3, 4, 1.05)
    view(((0, -12.6, 2.9), (.35, 0, 2.3), 38, (-1, -1.8, 2)), ((-.25, -13.4, 3.0), (.1, 0, 2.5), 62, (-1.5, -1.8, 2)))


# ---- The UK ----

def sash(w, h, loc, parent, seed=0, glow=1.5, sill='#f3ead6'):
    """A sliding window in a pale stone frame."""
    g = empty(loc, parent=parent)
    st = mat(sill, .85, bump=.25)
    box((w + .34, .12, .2), st, (0, -.02, h / 2 + .15), r=.02, parent=g)
    box((.13, .16, .26), st, (0, -.04, h / 2 + .16), r=.02, parent=g)
    window(w, h, (0, -.03, 0), g, trim='#fffdf6', shutters=None, box_=False, glow=glow, seed=seed)
    box((w + .34, .22, .1), st, (0, -.08, -h / 2 - .09), r=.02, parent=g)
    return g


def bay(loc, parent, seed=0):
    """Three windows pushed out into the street, with a lead roof."""
    g = empty(loc, parent=parent)
    st, br = mat('#f3ead6', .85, bump=.25), brick('#a84c38')
    pts = [(-.98, 0), (-.56, -.52), (.56, -.52), (.98, 0)]
    for z, h, k, m in ((.36, .72, 1.0, br), (.76, .09, 1.06, st), (2.02, .2, 1.05, st), (2.16, .1, 1.12, st)):
        outline([(x * k, -y * k) for x, y in pts], h, m, (0, 0, z), (PI, 0, 0), .012, g)
    outline([(x * 1.0, -y * 1.0) for x, y in pts], .16, mat('#6d777b', .5, .3, .1), (0, 0, 2.27), (PI, 0, 0), .05, g)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        w = math.hypot(x1 - x0, y1 - y0)
        e = empty(((x0 + x1) / 2, (y0 + y1) / 2, 1.36), (0, 0, math.atan2(y1 - y0, x1 - x0)), parent=g)
        window(w - .16, 1.02, (0, .03, 0), e, trim='#fffdf6', shutters=None, box_=False, glow=1.5, seed=seed)
    for x, y in pts:
        cyl(.06, 1.24, st, (x, y, 1.4), bevel=.01, seg=16, parent=g)


def front_door(loc, parent, color, number):
    g = empty(loc, parent=parent)
    st, c = mat('#f3ead6', .85, bump=.25), mat(color, .25, bump=.04, coat=.9)
    box((1.16, .14, 2.34), st, (0, -.02, 1.17), r=.02, parent=g)
    outline(arch_round(.9, 2.16), .05, mat('#ffcf8f', .5, bump=0, glow=1.3), (0, -.08, 0), bevel=0, parent=g)
    for a in (-.9, -.3, .3, .9):
        box((.022, .03, .44), mat('#fffdf6', .6), (math.sin(a) * .22, -.12, 1.72 + math.cos(a) * .22), (0, a, 0), .004, g)
    box((.92, .08, .07), mat('#fffdf6', .6), (0, -.1, 1.69), r=.012, parent=g)
    box((.84, .07, 1.64), c, (0, -.11, .84), r=.015, parent=g)
    for x in (-.2, .2):
        for z, h in ((.42, .5), (1.16, .66)):
            box((.28, .03, h), c, (x, -.15, z), r=.03, parent=g)
    box((.26, .025, .06), gold(), (0, -.17, .8), r=.01, parent=g)
    text(number, .13, gold(), (0, -.155, 1.52), depth=.012, bevel=.003, parent=g)
    tube([(-.05, -.18, 1.34), (-.06, -.2, 1.26), (0, -.2, 1.21), (.06, -.2, 1.26), (.05, -.18, 1.34)], .013, gold(), parent=g)
    for i in range(3):
        box((1.3 + i * .02, .34, .13), mat('#d6d2c4', .9, bump=.4), (0, -.72 + i * .25, .065 - .33 + i * .13 + .0), r=.02, parent=g)
    return g


def terrace(x, w, wall, color, number, parent, seed=0, flip=False, bay_=True, h=4.75):
    """One house of the row: a few steps up, a shining door, a bay below and tall windows above."""
    g = empty((x, 0, 0), parent=parent)
    st = mat('#f3ead6', .85, bump=.25)
    box((w, 2.6, h), wall, (0, 1.3, h / 2), r=.006, parent=g)
    box((w, .1, .36), mat('#8d8f88', .95, bump=.5), (0, -.03, .18), r=.01, parent=g)
    box((w, .1, .12), st, (0, -.04, 2.72), r=.015, parent=g)
    for z, d, k in ((h - .05, .26, .12), (h + .07, .36, .1), (h - .3, .08, .08)):
        box((w, d, k), st, (0, -d / 2 + .03, z), r=.02, parent=g)
    for i in range(int(w / .2)):
        box((.08, .14, .13), st, (-w / 2 + .1 + i * .2, -.07, h - .17), r=.015, parent=g)
    k = -1 if flip else 1
    front_door((k * (-w / 2 + .72), 0, .33), g, color, number)
    if bay_:
        bay((k * (w / 2 - 1.12), 0, .25), g, seed)
    else:
        sash(.8, 1.2, (k * (w / 2 - .78), -.02, 1.55), g, seed)
    for i, wx in enumerate((-w / 2 + .74, w / 2 - .86)):
        sash(.74, 1.16, (wx, -.02, 3.62), g, seed + i + 1, 1.3)
    slate = mat('#5d6a72', .6, bump=.2, scale=20, vary=.3)
    roof(w + .02, 1.55, .6, slate, (0, 1.35, h + 1.0), 0, g)
    box((w, 1.4, .9), slate, (0, 2.0, h + .4), r=.01, parent=g)
    return g


def chimney(loc, parent, n=4):
    g = empty(loc, parent=parent)
    box((1.0, .5, 1.5), brick('#a84c38'), (0, 0, .75), r=.01, parent=g)
    for z in (1.42, 1.54):
        box((1.12, .62, .1), mat('#f3ead6', .85, bump=.25), (0, 0, z), r=.02, parent=g)
    for i in range(n):
        x = -.36 + i * .72 / (n - 1)
        cyl(.1, .42, mat('#c8743f', .85, bump=.3), (x, 0, 1.8), r2=.08, bevel=.01, seg=24, parent=g)
        cyl(.105, .06, mat('#c8743f', .85, bump=.3), (x, 0, 2.0), bevel=.015, seg=24, parent=g)


def railings(x0, x1, y, parent):
    m = mat('#15211f', .35, .4, .05, coat=.4)
    for z in (.18, .84):
        box((x1 - x0, .035, .035), m, ((x0 + x1) / 2, y, z), r=.006, parent=parent)
    n = max(2, round((x1 - x0) / .13))
    for i in range(n + 1):
        x = x0 + (x1 - x0) * i / n
        cyl(.014, .9, m, (x, y, .47), bevel=0, seg=10, parent=parent)
        cyl(.03, .1, m, (x, y, .96), r2=.002, bevel=0, seg=10, parent=parent)
    for x in (x0, x1):
        cyl(.03, 1.02, m, (x, y, .51), bevel=.005, seg=14, parent=parent); ball(.05, m, (x, y, 1.06), seg=18, parent=parent)


def pillar_box(loc, s=1.0):
    """The red letter box on the corner. No cipher and no company's name on it."""
    g = empty(loc, scale=s)
    red, black = mat('#c9211e', .28, bump=.03, coat=.9), mat('#121917', .4, bump=.05, coat=.5)
    cyl(.34, .2, black, (0, 0, .1), bevel=.02, parent=g)
    cyl(.31, 1.16, red, (0, 0, .76), bevel=.01, parent=g)
    for z, r in ((.24, .325), (1.3, .33)):
        cyl(r, .05, red, (0, 0, z), bevel=.015, parent=g)
    cyl(.38, .1, red, (0, 0, 1.4), bevel=.035, parent=g)
    for i in range(36):
        a = i / 36 * TAU
        ball(.022, red, (math.cos(a) * .365, math.sin(a) * .365, 1.345), seg=10, parent=g)
    ball(.36, red, (0, 0, 1.44), (1, 1, .38), parent=g)
    box((.36, .1, .07), black, (0, -.275, 1.16), r=.02, parent=g)
    box((.42, .09, .025), red, (0, -.31, 1.215), r=.01, parent=g)
    box((.2, .03, .24), mat('#fffdf6', .6), (0, -.305, .9), r=.01, parent=g)
    for i in range(5):
        box((.14, .01, .014), mat('#53605c', .6, bump=0), (0, -.323, .98 - i * .038), r=0, parent=g)
    tube([(-.17, -.262, .3), (-.17, -.262, .72), (.17, -.262, .72), (.17, -.262, .3)], .008, mat('#8f1513', .5, bump=0), smooth=False, parent=g)
    return g


def little_car(loc, rot=0, s=1.0, color='#1f6f56'):
    """A small old round car. It faces -X, and nobody makes it."""
    g = empty(loc, (0, 0, rot), s)
    p, white, dark, chrome = mat(color, .22, bump=.01, vary=.04, coat=1), mat('#fbf6ea', .25, bump=.01, vary=.03, coat=1), mat('#171f1e', .7), mat('#dfe5e3', .15, .95, .02)
    W = 1.3
    outline([(-1.42, .3), (1.4, .3), (1.44, .56), (1.36, .86), (.9, .96), (-.58, .96), (-1.22, .86), (-1.44, .62)], W - .18, p, bevel=.12, parent=g)
    outline([(-.62, .9), (1.06, .9), (.94, 1.44), (.66, 1.52), (-.1, 1.52), (-.3, 1.44)], W - .36, mat('#243a40', .08, bump=0, vary=.1, coat=1), bevel=.09, parent=g)
    outline([(-.36, 1.45), (.98, 1.45), (.84, 1.56), (.6, 1.6), (-.06, 1.6), (-.26, 1.55)], W - .3, white, bevel=.07, parent=g)
    for y in (-W / 2 + .14, W / 2 - .14):
        for a, b in (((-.62, .95), (-.3, 1.48)), ((.34, .95), (.32, 1.48)), ((1.06, .95), (.92, 1.46))):
            tube([(a[0], y * 1.03, a[1]), (b[0], y * 1.0, b[1])], .034, p, smooth=False, parent=g)
        box((2.3, .02, .03), chrome, (.0, y * 1.28, .72), r=.008, parent=g)
        box((.17, .03, .035), chrome, (.12, y * 1.3, .82), r=.012, parent=g)
    for x in (-.92, .94):
        for y in (-W / 2 + .03, W / 2 - .03):
            cyl(.3, .2, dark, (x, y, .3), (PI / 2, 0, 0), bevel=.05, parent=g)
            cyl(.18, .215, chrome, (x, y, .3), (PI / 2, 0, 0), bevel=.03, parent=g)
            cyl(.06, .23, p, (x, y, .3), (PI / 2, 0, 0), bevel=.01, parent=g)
    for y in (-.4, .4):
        cyl(.15, .1, chrome, (-1.44, y, .72), (0, PI / 2, 0), bevel=.03, parent=g)
        ball(.125, mat('#fff3d6', .15, bump=0, vary=0, glow=1.3), (-1.47, y, .72), (.45, 1, 1), seg=24, parent=g)
        ball(.045, mat('#f0a02f', .3, bump=0, glow=.5), (-1.5, y * 1.05, .5), (.5, 1, 1), seg=16, parent=g)
    for i in range(6):
        box((.03, .5, .018), chrome, (-1.5, 0, .58 + i * .045), r=.005, parent=g)
    tube([(-1.5, -.6, .38), (-1.6, -.3, .38), (-1.6, .3, .38), (-1.5, .6, .38)], .04, chrome, parent=g)
    return g


def the_uk():
    daylight('#9ecfe0', '#f4eedd', '#8d948f', power=1150)
    hills(['#a9cdb9', '#83b596'], 6, y=22, step=6, base=1.5, amp=1.4)
    pavement(-7.6, 8, -5.6, -.2, seed=4)
    row = empty((.3, 1.25, 0), (0, 0, -.03))
    red = brick('#b2533d')
    terrace(-3.85, 3.0, mat('#a9c9cf', .8, bump=.2, vary=.05), '#f0c04a', '2', row, 2, h=4.6)
    terrace(-.75, 3.2, red, '#173f7a', '4', row, 5)
    terrace(2.4, 3.1, mat('#f5e3c8', .8, bump=.2, vary=.05), '#1f6f56', '6', row, 8, h=4.6)
    terrace(5.5, 3.1, red, '#8c2f4f', '8', row, 11)
    for x in (-2.35, .85, 3.95):
        chimney((x, 1.45, 5.15), row)
    railings(-.92, .78, -1.02, row); railings(2.25, 3.9, -1.02, row)
    for x, k in ((-.35, 1), (.3, 2), (2.75, 3), (3.4, 4)):
        blooms((.3 + x, .5, .32), .34, 22, (['#6f8fe0', '#8fa8ee', '#b7a2e8'], ['#ee8fb0', '#f6b6c9', '#fff3ee'])[k % 2], k, None, .085)
    little_car((3.35, -1.55, .05), .3, .98)
    pillar_box((-.15, -.85, .05), 1.12)
    streetlamp((5.15, -.5, .05), 1.25, 30)
    tree((-5.6, 2.2, 0), 1.5, 4, 480, '#5a9d5c')
    app('gb', (-1.85, -1.95, 1.93), 1.12)
    stack(9, (-.62, -2.5, .05), 1, 1.1, '£'); stack(5, (-.08, -2.75, .05), 2, 1.1, '£'); spill(7, (.7, -2.9, .05), .3, 4, 1.05, '£')
    view(((0, -12.6, 2.9), (.35, 0, 2.45), 38, (-1, -1.8, 2)), ((-.25, -13.4, 3.0), (.1, 0, 2.65), 62, (-1.5, -1.8, 2)))


SCENES = {'canada': canada, 'the-uk': the_uk}
