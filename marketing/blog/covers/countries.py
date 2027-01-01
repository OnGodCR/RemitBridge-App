"""One 3D scene for each country page (site/countries). Same kit as the blog's covers.

    python country-screens.py                               the phones' screens, once
    python countries.py OUT [--draft] [--tall] [india ...]  OUT/india.png, or OUT/india-tall.png

The wide picture is for sharing. The tall one is the top of the page. Every scene is a family's
home, with the app on a phone. No company, no price, and nothing written that isn't true.
"""
import sys

from kit import *
import kit

art = lambda name: os.path.join(os.path.dirname(os.path.abspath(__file__)), 'art', name)
PI = math.pi
TALL = '--tall' in sys.argv


def view(wide, tall):
    """Each picture has its own camera: (at, look, lens, focus)."""
    at, look, lens, focus = tall if TALL else wide
    camera(at, look, lens, focus)


def daylight(top, bottom, ground, sun=(-6, -7, 9), warm='#ffe9c9', power=1500):
    world(top, bottom, 1.0)
    link(bpy.data.objects.new('ground', plane_mesh(60)), mat(ground, .95, bump=.4, scale=6, vary=.18))
    area(sun, (0, 0, 1), 3, power, warm)
    area((8, -6, 6), (0, 0, 1.5), 6, 420, '#d9f3ea')


def app(code, loc, glow):
    """The phone, its screen in its true colors: lit by itself, and too matte for the sun to fade."""
    m = picture(art(f'compare-{code}.png'), glow, .6)
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Specular IOR Level'].default_value = .06
    for wire in list(b.inputs['Base Color'].links):
        m.node_tree.links.remove(wire)  # or the lamps light the picture a second time
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    return phone(None, loc, (-.05, 0, .16), 1.05, m=m)


def garland(pts, colors, r=.055, step=.085):
    """Marigolds threaded on a string through the points."""
    k = 0
    for a, b in zip(pts, pts[1:]):
        L = math.dist(a, b)
        n = max(1, int(L / step))
        for i in range(n):
            t = i / n
            ball(r, mat(colors[(k // 3) % len(colors)], .85, bump=1, scale=90, vary=.25), tuple(p + (q - p) * t for p, q in zip(a, b)), (1, 1, .8), seg=16)
            k += 1


def swag(a, b, sag, colors, n=14, r=.055):
    pts = [tuple(p + (q - p) * t for p, q in zip(a, b)) for t in (i / n for i in range(n + 1))]
    garland([(x, y, z - sag * 4 * (i / n) * (1 - i / n)) for i, (x, y, z) in enumerate(pts)], colors, r)


def frond_mesh(k, L=1.7, droop=.95, m=None, width=.42, leaves=26):
    """A palm frond: a bent rib with thin leaflets on both sides."""
    if k in kit._images:
        return kit._images[k]
    vs, fs = [], []
    rib = lambda t: (L * t * (1 - .12 * t), 0, .42 * math.sin(t * 2.0) - droop * t * t)
    for i in range(leaves):
        t = .1 + .9 * i / (leaves - 1)
        x, _, z = rib(t)
        w = width * math.sin(PI * min(1, .18 + t * .86)) + .05
        for s in (-1, 1):
            b = len(vs)
            vs += [(x - .028, 0, z), (x + .028, 0, z), (x + .16 + w * .35, s * w * .72, z - .05 - w * .1), (x + .22 + w * .55, s * w, z - .1 - w * .4)]
            fs += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
    for i in range(12):
        x0, _, z0 = rib(i / 12)
        x1, _, z1 = rib((i + 1) / 12)
        b, w = len(vs), .022 * (1 - i / 14)
        vs += [(x0, -w, z0 + .012), (x0, w, z0 + .012), (x1, w, z1 + .012), (x1, -w, z1 + .012)]
        fs += [(b, b + 1, b + 2, b + 3)]
    me = bpy.data.meshes.new(k)
    me.from_pydata(vs, [], fs)
    me.materials.append(m or mat('#2f8f5e', .55, bump=0, vary=.35, scale=20, coat=.2))
    kit._images[k] = me
    return me


def palm(loc, s=1.0, lean=.5, seed=0, h=4.0, nuts=True):
    q = random.Random(seed)
    g = empty(loc, scale=s)
    bark = mat('#8c6b4c', .95, bump=1, scale=16, vary=.3)
    at = lambda t: (lean * t * t, 0, h * t)
    for i in range(26):
        x, y, z = at(i / 26)
        cyl(.15 - i * .0028, h / 26 * 1.16, bark, (x, y, z + h / 52), (0, .2 * lean * i / 26, i), r2=.125 - i * .0028, bevel=.01, seg=14, parent=g)
    tx, ty, tz = at(1)
    me = frond_mesh('frond')
    for i in range(15):
        a = i * 2.4 + q.uniform(-.2, .2)
        link(bpy.data.objects.new('f', me), None, (tx, ty, tz), (q.uniform(-.2, .2), -.45 + .75 * (i / 15) + q.uniform(-.1, .1), a), q.uniform(.85, 1.15), g)
    if nuts:
        for i in range(5):
            a = i * 1.3
            ball(.12, mat('#7a5a2e', .7, bump=.4), (tx + math.cos(a) * .17, ty + math.sin(a) * .17, tz - .14), (1, 1, 1.2), seg=20, parent=g)
    return g


# ---- India ----

def rickshaw(loc, rot=0, s=1.0):
    """An auto-rickshaw, green and yellow, seen from its open side. It faces -X."""
    g = empty(loc, (0, 0, rot), s)
    green, yellow = mat('#16805f', .35, bump=.03, coat=.7), mat('#f3b72f', .5, bump=.08, coat=.3)
    dark, chrome = mat('#1b2321', .7), mat('#cfd6d3', .25, .9, .03)
    W = 1.3
    # The body from the side, cut and thickened across.
    outline([(-1.42, .42), (-1.3, .3), (1.25, .3), (1.42, .42), (1.42, 1.12), (.5, 1.12), (.42, .56), (-.62, .56), (-.8, 1.12), (-1.2, 1.2), (-1.38, .85)], W, green, bevel=.05, parent=g)
    for y in (-W / 2 - .03, W / 2 + .03):
        box((.86, .03, .07), yellow, (.95, y, .9), r=.012, parent=g)
        for x0, z0, x1, z1 in ((-.92, 1.15, -.72, 1.98), (.42, 1.1, .42, 1.98), (1.34, 1.1, 1.3, 1.98)):
            tube([(x0, y * .94, z0), (x1, y * .94, z1)], .035, green, smooth=False, parent=g)
    outline([(-.98, 1.9), (1.44, 1.9), (1.44, 2.02), (1.2, 2.2), (-.5, 2.22), (-.92, 2.06)], W + .1, yellow, bevel=.07, parent=g)
    for i in range(9):
        y = -W / 2 - .05 + i * (W + .1) / 8
        box((2.36, .012, .03), mat('#d99a1c', .6), (.23, y, 1.9), r=.004, parent=g)
    plate(1.02, .72, glass('#dff3ee'), (-.84, 0, 1.55), (0, 0, PI / 2), parent=g)
    box((.5, W - .16, .14), mat('#7b2f25', .7, bump=.2), (.98, 0, 1.0), r=.05, parent=g)
    box((.14, W - .16, .62), mat('#7b2f25', .7, bump=.2), (1.28, 0, 1.3), (0, .1, 0), r=.05, parent=g)
    box((.36, .5, .1), dark, (-.12, 0, .84), r=.04, parent=g)
    tube([(-.78, 0, 1.0), (-.62, 0, 1.28)], .03, dark, parent=g)
    tube([(-.6, -.3, 1.32), (-.63, 0, 1.27), (-.6, .3, 1.32)], .024, chrome, parent=g)
    ball(.14, chrome, (-1.36, 0, .98), (.6, 1, 1), seg=24, parent=g)
    ball(.115, mat('#fff1cf', .2, bump=0, vary=0, glow=2.2), (-1.41, 0, .98), (.5, 1, 1), seg=24, parent=g)
    wheels = [(-1.05, 0), (.98, -W / 2 - .01), (.98, W / 2 + .01)]
    for x, y in wheels:
        cyl(.31, .17, dark, (x, y, .31), (PI / 2, 0, 0), bevel=.05, parent=g)
        cyl(.17, .19, chrome, (x, y, .31), (PI / 2, 0, 0), bevel=.03, parent=g)
        cyl(.06, .21, mat('#e0a339', .4), (x, y, .31), (PI / 2, 0, 0), bevel=.01, parent=g)
    outline([(-.36 + .72 * (i / 16), .1 + .26 * math.sin(PI * i / 16)) for i in range(17)], .24, green, (-1.05, 0, .3), bevel=.02, parent=g)
    return g


def rangoli(loc, r=1.0):
    """The powder pattern drawn at the door, in rings of petals."""
    g = empty(loc)
    cs = ['#e4572e', '#f3b72f', '#ffffff', '#1f8f73', '#d6488c', '#f3b72f']
    cyl(r * .99, .012, mat('#f4ecdc', .95), (0, 0, .004), bevel=0, seg=96, parent=g)
    for j, (n, rr, w, l) in enumerate(((24, .88, .1, .17), (16, .68, .11, .18), (12, .47, .11, .17), (8, .25, .09, .15))):
        cyl(r * (rr + .09), .012, mat(cs[(j + 3) % 6], .95, bump=.3, scale=60), (0, 0, .006 + j * .003), bevel=0, seg=96, parent=g)
        for i in range(n):
            a = i / n * TAU
            o = cyl(1, .012, mat(cs[(j + i % 2) % 6], .95, bump=.3, scale=60), (math.cos(a) * r * rr, math.sin(a) * r * rr, .012 + j * .003), (0, 0, a), bevel=0, seg=24, parent=g)
            o.scale = (l * r * .55, w * r * .75, 1)
    cyl(.1 * r, .02, mat('#e4572e', .95), (0, 0, .02), bevel=0, parent=g)


def arch(w, h, n=20):
    """A doorway's outline with a pointed top."""
    s = h - w * .62
    pts = [(-w / 2, 0), (w / 2, 0), (w / 2, s)]
    for i in range(1, n):
        t = i / n
        pts.append((w / 2 * math.cos(t * PI / 2) ** .8, s + w * .62 * (math.sin(t * PI / 2) * .84 + .16 * t ** 5)))
    pts.append((0, h))
    return pts + [(-x, y) for x, y in reversed(pts[3:-1])] + [(-w / 2, s)]


def arched_window(w, h, loc, parent, trim='#fbf5e8', glow=0, shutters=None, d=.1):
    g = empty(loc, parent=parent)
    outline(arch(w + .24, h + .16), d, mat(trim, .8, bump=.2), (0, 0, -.06), bevel=.02, parent=g)
    outline(arch(w, h), .03, mat('#2c5a60', .12, bump=0, vary=.5, scale=5, glow=glow, coat=.8), (0, -d / 2 - .012, 0), bevel=0, parent=g)
    t = wood('#7a4a2c')
    box((.05, .05, h * .96), t, (0, -d / 2 - .04, h * .47), r=.01, parent=g)
    for z in (h * .34, h * .64):
        box((w * .96, .05, .045), t, (0, -d / 2 - .04, z), r=.01, parent=g)
    box((w + .36, .24, .07), mat(trim, .8), (0, -.06, -.05), r=.02, parent=g)
    if shutters:
        for sx in (-1, 1):
            e = empty((sx * (w / 2 + .03), -d / 2 - .05, 0), (0, 0, sx * -.35), parent=g)
            box((w * .46, .05, h * .8), mat(shutters, .55, bump=.1), (sx * w * .25, 0, h * .4), r=.012, parent=e)
            for i in range(int(h * .72 / .085)):
                box((w * .34, .03, .045), mat(shutters, .55, vary=.2), (sx * w * .25, -.035, .07 + i * .085), (.5, 0, 0), .006, e)
    return g


def indian_home(loc, rot=0, s=1.0):
    g = empty(loc, (0, 0, rot), s)
    wall, trim, teal = mat('#f1b98a', .95, bump=.45, scale=24, vary=.08), mat('#fbf3e2', .85, bump=.25), '#1f7f78'
    box((4.1, 2.8, 2.35), wall, (0, 0, 1.17), r=.03, parent=g)
    box((4.18, 2.88, .34), mat('#b9654a', .9, bump=.4), (0, 0, .17), r=.03, parent=g)
    box((4.5, 3.3, .16), trim, (0, -.1, 2.42), r=.04, parent=g)
    # Upstairs is set back behind a balcony.
    box((3.0, 2.0, 1.95), mat('#f6cfa4', .95, bump=.45, scale=24, vary=.08), (.45, .35, 3.42), r=.03, parent=g)
    box((3.4, 2.4, .14), trim, (.45, .3, 4.46), r=.04, parent=g)
    for i in range(12):
        box((.16, .1, .24), trim, (-1.12 + i * 3.14 / 11, -.86, 4.62), r=.02, parent=g)
    box((3.3, .1, .06), trim, (.45, -.86, 4.77), r=.015, parent=g)
    for i in range(18):
        x = -2.1 + i * 4.2 / 17
        cyl(.05, .46, trim, (x, -1.62, 2.74), r2=.035, bevel=.01, seg=16, parent=g)
        ball(.062, trim, (x, -1.62, 2.7), (1, 1, .8), seg=16, parent=g)
    box((4.4, .14, .08), trim, (0, -1.62, 3.0), r=.025, parent=g)
    for sx in (-1, 1):
        box((.2, .2, .62), trim, (sx * 2.16, -1.62, 2.82), r=.03, parent=g)
        ball(.11, trim, (sx * 2.16, -1.62, 3.2), seg=24, parent=g)
    arched_window(.62, 1.15, (1.2, -.68, 2.72), g, shutters=teal)
    arched_window(.72, 1.5, (-.25, -.68, 2.5), g, shutters=teal)
    arched_window(.95, 1.2, (-1.05, -1.42, .72), g, shutters=teal)
    # The door, with its garlands.
    outline(arch(1.25, 2.12), .14, trim, (1.05, -1.42, 0), bevel=.02, parent=g)
    outline(arch(.96, 1.92), .06, wood('#7a3f22'), (1.05, -1.5, .02), bevel=.01, parent=g)
    box((.03, .04, 1.7), wood('#4c2714'), (1.05, -1.55, .9), r=0, parent=g)
    for sx in (-1, 1):
        for z in (.42, .92, 1.32):
            box((.3, .04, .3 if z > .5 else .5), wood('#8f4d2b'), (1.05 + sx * .23, -1.55, z), r=.02, parent=g)
        ball(.035, gold(), (1.05 + sx * .07, -1.59, .86), seg=16, parent=g)
    for i in range(2):
        box((1.7 - i * .3, .5 - i * .2, .1), mat('stone', .9, bump=.4), (1.05, -1.62 + i * .06, .05 + i * .1), r=.02, parent=g)
    lantern((.22, -1.42, 1.5), g, 10)
    return g


def india():
    daylight('#bfe3da', '#f7ecd4', '#cda77a', power=1150)
    hills(['#a9d6c4', '#7cbda3', '#4f9d80'], 4, y=16, trees=0)
    pavement(-7.4, 7.6, -5.6, -.6, seed=3)
    x = .55
    indian_home((x, 2.1, 0), -.05, 1.0)
    m = ['#f08a1d', '#f6b42c', '#f08a1d', '#fbe3a0']
    y = .52
    swag((x + .42, y, 2.02), (x + 1.7, y, 1.98), .16, m, 12)
    for sx in (.42, 1.7):
        garland([(x + sx, y, 2.02), (x + sx, y - .02, .85)], m)
    for i in range(4):
        a = -2.1 + i * 1.05
        swag((x + a, .36, 2.96), (x + a + 1.05, .34, 2.96), .2, m, 10, .05)
    rickshaw((3.95, -1.35, .05), .42, .95)
    app('in', (-1.75, -1.75, 1.93), 1.12)
    rangoli((1.55, -1.5, .06), .85)
    # Holy basil on its own small altar, as many homes have.
    box((.62, .62, .74), mat('#fbf3e2', .85, bump=.3), (-.05, .1, .37), r=.03)
    box((.76, .76, .1), mat('#c4573f', .85), (-.05, .1, .76), r=.02)
    foliage((-.05, .1, 1.16), .34, 260, mat('#3f9a5c', .7, bump=0, vary=.35, scale=30), 3, .11, 1.1)
    palm((-4.3, 2.6, 0), 1.15, -.5, 3, 4.1)
    tree((5.4, 3.6, 0), 1.5, 5, 520, '#3c8f5c')
    tree((-3.0, 4.6, 0), 1.25, 8, 420, '#4d9d66')
    plant((-3.35, -.35, 0), 1.0, 2); plant((3.05, .45, 0), .8, 6, 'blue')
    stack(9, (-.55, -2.35, .05), 1, 1.1, '₹'); stack(5, (-.02, -2.6, .05), 2, 1.1, '₹'); spill(7, (.75, -2.75, .05), .3, 4, 1.05, '₹')
    view(((0, -12.6, 2.9), (.35, 0, 2.2), 39, (-1, -1.6, 2)), ((-.25, -13.4, 3.1), (.0, 0, 2.35), 63, (-1.5, -1.7, 2)))


# ---- The Philippines ----

def parol(loc, s=1.0, c1='#f7b52a', c2='#e4572e', rot=0):
    """A star lantern: a glowing star in a hoop, with two tails."""
    g = empty(loc, (0, rot, 0), s)
    star = []
    for i in range(10):
        a, r = PI / 2 + i * PI / 5, (.4 if i % 2 == 0 else .17)
        star.append((math.cos(a) * r, math.sin(a) * r))
    outline(star, .1, mat(c1, .5, bump=0, vary=.15, glow=.95), bevel=.015, parent=g)
    inner = [(x * .52, y * .52) for x, y in star]
    outline(inner, .13, mat(c2, .5, bump=0, vary=0, glow=.9), bevel=.01, parent=g)
    tube([(math.cos(a) * .42, 0, math.sin(a) * .42) for a in (i / 24 * TAU for i in range(24))], .018, mat('#fff3d0', .5, bump=0, glow=1.2), cyclic=True, parent=g)
    for sx in (-1, 1):
        for i in range(6):
            outline([(-.03, 0), (.03, 0), (.012, -.3), (-.012, -.3)], .008, mat((c1, c2)[i % 2], .6, bump=0, glow=1.2), (sx * .24 + (i - 2.5) * .022, 0, -.36), (PI / 2, (i - 2.5) * .11, 0), bevel=0, parent=g)
    tube([(0, 0, .42), (0, 0, .75)], .008, mat('iron', .7, bump=0), smooth=False, parent=g)
    p = lamp((0, -.35, 0), 14 * s, '#ffc878', .15)
    p.parent = g
    return g


def thatch(w, d, rise, loc, parent, seed=0):
    """A steep roof in rows of straw."""
    q = random.Random(seed)
    g = empty(loc, parent=parent)
    k = 'straw'
    if k not in kit._images:
        o = cyl(.075, .62, mat('#c79a55', .95, bump=1, scale=30, vary=.35), (0, -400, 0), r2=.02, bevel=0, seg=7)
        kit._images[k] = o.data
    ridge = w * .42
    me = bpy.data.meshes.new('t')
    a, b = w / 2, d / 2
    me.from_pydata([(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-ridge / 2, 0, rise), (ridge / 2, 0, rise)], [], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)])
    link(bpy.data.objects.new('t', me), mat('#8a6432', .95, bump=1, scale=20, vary=.3), parent=g)
    rows = 13
    for r in range(rows):
        t = r / rows
        hw, hd, z = a + (ridge / 2 - a) * t, b * (1 - t), rise * t
        slope = math.atan2(rise, b)
        side = math.atan2(rise, a - ridge / 2)
        n = max(3, int(hw * 2 / .085))
        for i in range(n + 1):
            x = -hw + 2 * hw * i / n + q.uniform(-.03, .03)
            for f in (-1, 1):
                link(bpy.data.objects.new('s', kit._images[k]), None, (x, f * (hd + .02), z + .02 + q.uniform(-.02, .03)), (f * -(PI / 2 - slope) + PI, q.uniform(-.12, .12), 0), q.uniform(.85, 1.15), g)
        n = max(2, int(hd * 2 / .085))
        for i in range(n + 1):
            y = -hd + 2 * hd * i / n + q.uniform(-.03, .03)
            for f in (-1, 1):
                link(bpy.data.objects.new('s', kit._images[k]), None, (f * (hw + .02), y, z + .02), (q.uniform(-.12, .12) + PI, f * (PI / 2 - side), 0), q.uniform(.85, 1.15), g)
    for i in range(int(ridge / .06)):
        link(bpy.data.objects.new('s', kit._images[k]), None, (-ridge / 2 + i * .06, 0, rise + .05), (q.choice((-1, 1)) * .9 + PI, 0, 0), .8, g)
    return g


def woven(color='#d9b577'):
    k = ('woven', color)
    if k in kit._mats:
        return kit._mats[k]
    m = mat(color, .85, bump=0, vary=.1, key='woven')
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    co, mp, c, mix = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping'), n.new('ShaderNodeTexChecker'), n.new('ShaderNodeBump')
    mp.inputs['Rotation'].default_value = (0, PI / 4, 0)
    mp.inputs['Location'].default_value = (.013, .013, .013)
    c.inputs['Scale'].default_value = 9
    c.inputs['Color1'].default_value, c.inputs['Color2'].default_value = lin('#dcb878'), lin('#b98c4c')
    l.new(co.outputs['Object'], mp.inputs['Vector']); l.new(mp.outputs['Vector'], c.inputs['Vector'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    mix.inputs['Strength'].default_value, mix.inputs['Distance'].default_value = .5, .02
    l.new(c.outputs['Fac'], mix.inputs['Height']); l.new(mix.outputs['Normal'], b.inputs['Normal'])
    kit._mats[k] = m
    return m


def nipa_house(loc, rot=0, s=1.0):
    """A house on stilts: woven walls, a straw roof, windows propped open."""
    g = empty(loc, (0, 0, rot), s)
    bamboo = mat('#c9a35c', .55, bump=.25, scale=14, vary=.2, coat=.2)
    F = 1.05
    for x in (-1.75, -.6, .6, 1.75):
        for y in (-1.25, 1.1):
            cyl(.085, F + .1, bamboo, (x, y, F / 2), bevel=.01, seg=20, parent=g)
            for z in (.35, .75):
                cyl(.094, .03, mat('#a57d3c', .6), (x, y, z), bevel=.005, seg=20, parent=g)
    for i in range(24):
        cyl(.075, 2.9, bamboo, (-1.9 + i * 3.8 / 23, -.1, F + .04), (PI / 2, 0, 0), bevel=.01, seg=14, parent=g)
    box((3.4, 2.0, 1.55), woven(), (0, .1, F + .9), r=.01, parent=g)
    for x in (-1.7, -.35, .35, 1.7):
        cyl(.065, 1.65, bamboo, (x, -.92, F + .9), bevel=.01, seg=16, parent=g)
    for z in (F + .16, F + 1.62):
        cyl(.06, 3.5, bamboo, (0, -.93, z), (0, PI / 2, 0), bevel=.01, seg=16, parent=g)
    for wx in (-1.02, 1.02):
        plate(.9, .74, mat('#ffb65e', 1, bump=0, vary=.35, scale=4, glow=2.2), (wx, -.915, F + .98), parent=g)
        for x, z, a, b in ((0, .4, 1.0, .07), (0, -.4, 1.0, .07), (-.47, 0, .07, .8), (.47, 0, .07, .8), (0, 0, .035, .74)):
            box((a, .09, b), bamboo, (wx + x, -.95, F + .98 + z), r=.012, parent=g)
        e = empty((wx, -.98, F + 1.42), (-.95, 0, 0), parent=g)
        box((1.0, .04, .74), woven('#c89f5c'), (0, 0, -.37), r=.005, parent=e)
        for x in (-.48, .48):
            cyl(.028, .78, bamboo, (x, -.03, -.37), bevel=0, seg=10, parent=e)
    plate(.62, 1.42, mat('#ffc173', 1, bump=0, vary=.3, scale=4, glow=1.1), (0, -.915, F + .82), parent=g)
    for x in (-.34, .34):
        cyl(.045, 1.5, bamboo, (x, -.95, F + .84), bevel=.01, seg=14, parent=g)
    for i in range(5):
        cyl(.045, .8, bamboo, (0, -1.6 - (4 - i) * .13, .14 + i * .2), (0, PI / 2, 0), bevel=.01, seg=14, parent=g)
    for x in (-.4, .4):
        tube([(x, -2.2, .02), (x, -1.45, F + .06)], .05, bamboo, smooth=False, parent=g)
    for i in range(9):
        x = -1.85 + i * 1.25 / 8
        for sx in (0, 1):
            cyl(.03, .52, bamboo, (x + sx * 2.45, -1.5, F + .34), bevel=0, seg=10, parent=g)
    for sx in (-1, 1):
        cyl(.045, 1.35, bamboo, (sx * 1.225, -1.5, F + .62), (0, PI / 2, 0), bevel=.01, seg=14, parent=g)
    thatch(4.7, 3.6, 1.95, (0, 0, F + 1.62), g, 2)
    return g


def bangka(loc, rot=0, s=1.0):
    """A small outrigger boat."""
    g = empty(loc, (0, 0, rot), s)
    n = 24
    vs, fs = [], []
    for i in range(n + 1):
        t = i / n * 2 - 1
        w = .26 * (1 - abs(t) ** 2.6)
        z = .34 * abs(t) ** 3
        vs += [(t * 1.9, -w, .3 + z), (t * 1.9, -w * .5, .02 + z), (t * 1.9, w * .5, .02 + z), (t * 1.9, w, .3 + z)]
    for i in range(n):
        for j in range(3):
            a = i * 4 + j
            fs.append((a, a + 1, a + 5, a + 4))
    me = bpy.data.meshes.new('hull')
    me.from_pydata(vs, [], fs)
    me.shade_smooth()
    o = link(bpy.data.objects.new('hull', me), mat('#f4efe2', .5, bump=.15, coat=.3), parent=g)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .04
    for sy in (-1, 1):
        tube([(t * 1.92, sy * .27 * (1 - abs(t) ** 2.6), .32 + .34 * abs(t) ** 3) for t in (i / 10 * 2 - 1 for i in range(11))], .025, mat('#e4572e', .5, coat=.3), parent=g)
        tube([(-1.35, sy * .95, .1), (0, sy * 1.0, .04), (1.35, sy * .95, .1)], .04, mat('#c9a35c', .5), parent=g)
    for x in (-.75, .75):
        tube([(x, -.98, .1), (x, -.4, .42), (x, .4, .42), (x, .98, .1)], .026, mat('#c9a35c', .5), parent=g)
    return g


def the_philippines():
    world('#1f8583', '#9ad8cb', .8)
    area((-7, -6, 9), (0, 0, 1), 5, 1200, '#ffe2b8')
    area((8, 9, 5), (0, 0, 1.5), 5, 900, '#ffb765')
    area((3, -9, 4), (0, 0, 1.5), 5, 260, '#ffe2b5')
    sea = link(bpy.data.objects.new('sea', plane_mesh(60)), mat('#17877f', .12, bump=.9, scale=3.4, vary=.2, coat=.4))
    sea.location.z = -.12
    # The beach: a low mound that runs under the water.
    n, k = 64, 14
    vs = [(0, 0, .02)]
    fs = []
    for j in range(1, k + 1):
        r = j / k
        for i in range(n):
            a = i / n * TAU
            w = 1 + .05 * math.sin(a * 3 + 1) + .03 * math.sin(a * 7)
            vs.append((math.cos(a) * 9.6 * r * w, math.sin(a) * 5.3 * r * w, .02 - .5 * max(0, r - .72) ** 1.4 * 2))
    for i in range(n):
        fs.append((0, 1 + i, 1 + (i + 1) % n))
        for j in range(k - 1):
            a, b = 1 + j * n + i, 1 + j * n + (i + 1) % n
            fs.append((a, a + n, b + n, b))
    me = bpy.data.meshes.new('beach')
    me.from_pydata(vs, [], fs)
    me.shade_smooth()
    link(bpy.data.objects.new('beach', me), mat('#eccf9b', .95, bump=.6, scale=12, vary=.1), (0, .4, 0))
    hills(['#3f9b93', '#2b7f77'], 7, y=30, step=8, base=1.4, amp=2.0)
    ball(1.1, mat('#ffdf9e', 1, bump=0, vary=0, glow=2.4), (7.6, 36, 4.6))
    nipa_house((1.15, 1.5, 0), -.08, 1.05)
    palm((-3.7, 2.2, 0), 1.15, .7, 3, 4.6)
    palm((4.75, 2.9, 0), 1.2, -.7, 9, 4.9)
    palm((-5.4, 3.4, 0), .95, -.6, 5, 4.2)
    a, b = (-3.3, -.9, 4.75), (4.8, -.7, 4.75)
    tube([tuple(p + (q - p) * t - (1.0 * t * (1 - t) if i == 2 else 0) for i, (p, q) in enumerate(zip(a, b))) for t in (j / 20 for j in range(21))], .012, mat('iron', .7, bump=0))
    bulbs((-3.3, -.9, 4.75), (4.8, -.7, 4.75), .25, 17, glow=5)
    for t, c1, c2, s in ((.2, '#f7b52a', '#d8432a', .8), (.5, '#e4482e', '#f7c33a', .95), (.8, '#2f9c7c', '#f7c33a', .8)):
        parol((-3.3 + 8.1 * t, -.95, 4.75 - 1.0 * t * (1 - t) - .72 * s), s, c1, c2)
    bangka((-4.6, -2.7, .0), .35, .85)
    app('ph', (-1.7, -2.0, 1.86), 1.12)
    stack(8, (-.5, -2.6, .02), 1, 1.1, '₱'); stack(4, (.05, -2.85, .02), 2, 1.1, '₱'); spill(7, (.85, -2.95, .02), .3, 4, 1.05, '₱')
    for i, (x, y) in enumerate(((3.3, -1.5), (-3.0, -.4), (4.2, -.6))):
        plant((x, y, 0), .85, i + 2, ('clay', 'blue', 'stone')[i])
    view(((0, -12.6, 2.7), (.3, 0, 2.3), 39, (-1, -1.8, 2)), ((-.15, -13.4, 2.8), (.1, 0, 2.6), 62, (-1.4, -2, 2)))


# ---- Mexico ----

def facade(x, w, h, color, trim, parent, base='#8a4030', seed=0, door_x=None, wins=(), balcony=None, y=0):
    """One house in a painted row: a flat top with a cornice, a stone base, tall windows with bars."""
    g = empty((x, y, 0), parent=parent)
    st, t = mat(color, .95, bump=.55, scale=22, vary=.1), mat(trim, .85, bump=.25)
    box((w, 2.6, h), st, (0, 1.3, h / 2), r=.02, parent=g)
    box((w + .01, .08, .62), mat(base, .95, bump=.5, scale=16, vary=.15), (0, -.03, .31), r=.015, parent=g)
    for z, dd, hh in ((h - .1, .2, .14), (h + .02, .28, .1), (h - .36, .06, .05)):
        box((w + (.12 if dd > .1 else 0), dd, hh), t, (0, -dd / 2 + .02, z), r=.02, parent=g)
    if door_x is not None:
        outline(arch_round(1.12, 2.1), .1, t, (door_x, -.04, 0), bevel=.015, parent=g)
        outline(arch_round(.86, 1.94), .06, wood('#6b3a20'), (door_x, -.09, .02), bevel=.008, parent=g)
        for sx in (-1, 1):
            for z in (.36, .84, 1.3):
                box((.3, .04, .36), wood('#8a4d2b'), (door_x + sx * .2, -.13, z), r=.02, parent=g)
        ball(.04, gold(), (door_x + .05, -.17, .95), seg=16, parent=g)
        box((1.3, .4, .1), mat('stone', .9, bump=.4), (door_x, -.18, .05), r=.02, parent=g)
    for wx, wz, ww, wh in wins:
        f = empty((wx, -.02, wz), parent=g)
        box((ww + .26, .1, wh + .26), t, (0, 0, 0), r=.02, parent=f)
        plate(ww, wh, mat('#2c4f58', .12, bump=0, vary=.5, scale=5, coat=.8), (0, -.058, 0), parent=f)
        iron = mat('iron', .5, .5)
        for i in range(6):
            cyl(.016, wh + .06, iron, (-ww / 2 + ww * i / 5, -.17, 0), bevel=0, seg=8, parent=f)
        for z in (-wh / 2 + .03, -.02, wh / 2 - .03):
            box((ww + .08, .03, .03), iron, (0, -.17, z), r=.004, parent=f)
        box((ww + .36, .26, .08), t, (0, -.08, -wh / 2 - .14), r=.02, parent=f)
    if balcony:
        bx, bz, bw = balcony
        box((bw, .6, .1), t, (bx, -.3, bz), r=.02, parent=g)
        for i in range(12):
            cyl(.014, .55, mat('iron', .5, .5), (bx - bw / 2 + .05 + i * (bw - .1) / 11, -.56, bz + .32), bevel=0, seg=8, parent=g)
        box((bw, .04, .04), mat('iron', .5, .5), (bx, -.56, bz + .6), r=.01, parent=g)
        foliage((bx, -.6, bz + .2), .22, 200, mat('leaf', .7, bump=0, vary=.35, scale=30), seed, .11, .7, g)
        q = random.Random(seed)
        for i in range(16):
            ball(.045, mat(q.choice(['#e0457b', '#f08a1d', '#f7d154']), .8, bump=0), (bx + q.uniform(-.4, .4), -.74 + q.uniform(-.05, .05), bz + .25 + q.uniform(-.12, .16)), seg=10, parent=g)
    return g


def arch_round(w, h, n=20):
    s = h - w / 2
    return [(-w / 2, 0), (w / 2, 0)] + [(math.cos(i / n * PI) * w / 2, s + math.sin(i / n * PI) * w / 2) for i in range(n + 1)]


def papel(a, b, sag, seed=0, n=9):
    """Cut-paper flags on a string: each a sheet with a fringe and a pattern cut through it."""
    q = random.Random(seed)
    cs = ['#e0457b', '#f3b72f', '#1f8f73', '#2f7fb0', '#e4572e', '#8a4fa3']
    at = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t - sag * 4 * t * (1 - t))
    tube([at(i / 30) for i in range(31)], .01, mat('iron', .7, bump=0))
    L = math.dist(a, b)
    w = L / n * .88
    h = w * .72
    for i in range(n):
        x, y, z = at((i + .5) / n)
        slope = math.atan2(at((i + .6) / n)[2] - at((i + .4) / n)[2], L / n * .2)
        g = empty((x, y, z), (q.uniform(-.14, .06), -slope, math.atan2(b[1] - a[1], b[0] - a[0])))
        m = mat(cs[(i + seed) % 6], .8, bump=0, vary=.06)
        cu = bpy.data.curves.new('p', 'CURVE')
        cu.dimensions, cu.fill_mode, cu.extrude = '2D', 'BOTH', .003

        def loop(pts):
            s = cu.splines.new('POLY')
            s.points.add(len(pts) - 1)
            for p, (u, v) in zip(s.points, pts):
                p.co = (u, v, 0, 1)
            s.use_cyclic_u = True
        k = 8
        edge = [(-w / 2, 0), (w / 2, 0), (w / 2, -h)]
        for j in range(k):
            x0 = w / 2 - w * j / k
            edge += [(x0 - w / k * (.5 - .5 * math.cos(u / 6 * PI)), -h - math.sin(u / 6 * PI) * w / k * .55) for u in range(1, 7)]
        loop(edge)
        circ = lambda cx, cy, r, kk=14: [(cx + math.cos(u / kk * TAU) * r, cy + math.sin(u / kk * TAU) * r) for u in range(kk)]
        cy = -h * .5
        loop(circ(0, cy, h * .1))
        for u in range(8):
            a2 = u / 8 * TAU
            loop([(math.cos(a2 + p) * r * h, cy + math.sin(a2 + p) * r * h) for p, r in ((0, .15), (.2, .24), (0, .33), (-.2, .24))])
        for sx in (-1, 1):
            for v in range(4):
                loop(circ(sx * w * .4, -h * (.18 + v * .21), h * .05, 8))
            loop(circ(sx * w * .25, -h * .16, h * .045, 8)); loop(circ(sx * w * .25, -h * .84, h * .045, 8))
        link(bpy.data.objects.new('papel', cu), m, (0, 0, -.01), (PI / 2, 0, 0), 1, g)


def agave(loc, s=1.0, seed=0, pot='clay'):
    q = random.Random(seed)
    g = empty(loc, scale=s)
    if pot:
        cyl(.3, .5, mat(pot, .8, bump=.3), (0, 0, .25), r2=.4, bevel=.02, parent=g)
        cyl(.43, .1, mat(pot, .8, bump=.3), (0, 0, .5), bevel=.02, parent=g)
    k = 'agave'
    if k not in kit._images:
        me = bpy.data.meshes.new(k)
        vs, fs = [], []
        for i in range(9):
            t = i / 8
            w = .09 * (1 - t) ** .7 * (1 + .8 * math.sin(t * PI))
            z, y = .95 * t, .25 * t * t
            vs += [(-w, y, z), (0, y + .035 * (1 - t), z - .01), (w, y, z)]
        for i in range(8):
            for j in range(2):
                a = i * 3 + j
                fs.append((a, a + 1, a + 4, a + 3))
        me.from_pydata(vs, [], fs)
        me.shade_smooth()
        me.materials.append(mat('#5fa08a', .55, bump=.1, vary=.25, coat=.2))
        kit._images[k] = me
    for i in range(26):
        t = i / 26
        o = link(bpy.data.objects.new('a', kit._images[k]), None, (0, 0, .5 if pot else 0), (-1.15 + t * 1.05, 0, i * 2.4), q.uniform(.75, 1.0), g)
        o.modifiers.new('s', 'SOLIDIFY').thickness = .02
    return g


def bougainvillea(loc, w, h, seed=0):
    """A vine down a wall, more flower than leaf."""
    q = random.Random(seed)
    g = empty(loc)
    leafs = [mat(c, .75, bump=0, vary=.25, scale=30) for c in ('#d8327c', '#e8559a', '#c42a6c', '#3c8f5c')]
    protos = []
    for m in leafs:
        me = leaf_mesh().copy()
        me.materials.clear()
        me.materials.append(m)
        protos.append(me)
    for i in range(int(w * h * 420)):
        u, v = q.random(), q.random() ** 1.5
        x = (u - .5) * w * (1 - .35 * v) + .12 * math.sin(v * 9 + u * 5)
        if v > .55 + .4 * math.sin(u * 11 + seed) ** 2:
            continue
        link(bpy.data.objects.new('b', q.choice(protos[:3] * 3 + protos[3:])), None, (x, q.uniform(-.24, .03) * (1.1 - v * .6), -v * h), (q.uniform(-1.4, .6), q.uniform(-1, 1), q.uniform(0, 6)), q.uniform(.07, .13), g)
    return g


def mexico():
    daylight('#a9dcd3', '#fbeccd', '#c9a57c', power=1150)
    hills(['#a5d3c2', '#79b69b'], 9, y=20, trees=0, base=1.8, amp=2.4)
    q = random.Random(2)
    s = .5
    for r in range(14):
        for c in range(34):
            box((s * .92, s * .9, .1), mat(q.choice(['#b3a693', '#a59885', '#bdb09c', '#9c9484']), .95, bump=.6, scale=14, vary=.15), (-8.3 + c * s + (r % 2) * s / 2, -6.5 + r * s, q.uniform(-.012, .012)), r=.05, seg=3)
    row = empty((0, 1.1, 0), (0, 0, 0))
    facade(-4.5, 2.7, 3.4, '#2f7f8f', '#fbf3e2', row, '#1f4f5c', 1, None, ((0, 1.75, .8, 1.35),))
    facade(-1.35, 3.6, 4.35, '#e7a63a', '#fbf3e2', row, '#a4502f', 2, .85, ((-.8, 1.55, .85, 1.3), (-.8, 3.3, .7, 1.0)), (.85, 2.75, 1.5))
    facade(-1.35, .01, .01, '#e7a63a', '#fbf3e2', row)
    f = empty((-.5, 1.06, 2.8))
    arched_window(.7, 1.1, (0, 0, 0), f)
    facade(2.05, 3.2, 3.55, '#d2566b', '#fbf3e2', row, '#7d2f3f', 3, -.65, ((.75, 1.6, .85, 1.35),))
    facade(5.0, 2.7, 4.05, '#4d9d7f', '#fbf3e2', row, '#23594a', 4, None, ((-.5, 1.65, .8, 1.35), (.65, 1.65, .8, 1.35), (0, 3.2, .7, .9)))
    # The church behind the street.
    c = empty((3.35, 8.5, 0), scale=1.15)
    pale = mat('#f3e2c4', .95, bump=.4, vary=.08)
    box((1.5, 1.5, 5.4), pale, (-1.6, 0, 2.7), r=.03, parent=c)
    for z in (4.0, 5.4):
        box((1.75, 1.75, .14), pale, (-1.6, 0, z), r=.03, parent=c)
    box((1.15, 1.15, 1.2), pale, (-1.6, 0, 6.0), r=.03, parent=c)
    for z, w, h in ((4.25, .55, .95), (5.55, .42, .85)):
        outline(arch_round(w, h), .06, mat('#5b4636', 1), (-1.6, -.77 if z < 5 else -.6, z), bevel=0, parent=c)
    ball(.6, mat('#2f7fb0', .4, bump=.3, vary=.3, coat=.4), (-1.6, 0, 6.6), (1, 1, 1.05), parent=c)
    cyl(1.35, 1.0, pale, (.8, .6, 4.1), parent=c)
    ball(1.35, mat('#e0a339', .4, bump=.4, vary=.35, coat=.4), (.8, .6, 4.6), (1, 1, 1.05), parent=c)
    cyl(.24, .5, pale, (.8, .6, 6.1), parent=c); ball(.24, mat('#2f7fb0', .4, coat=.4), (.8, .6, 6.35), parent=c)
    papel((-6.3, -.6, 4.75), (-.2, -.2, 4.95), .28, 0, 9); papel((-.2, -.2, 4.95), (6.4, -.6, 4.7), .28, 2, 9)
    bougainvillea((3.05, .98, 3.62), 1.5, 2.2, 3)
    app('mx', (-2.15, -1.75, 1.93), 1.12)
    agave((3.75, .35, .05), .95, 1); agave((-.35, .42, .05), .62, 2, 'blue')
    cactus_at((5.7, .1, .05), .8)
    stack(9, (-.95, -2.35, .05), 1, 1.1); stack(5, (-.42, -2.6, .05), 2, 1.1); spill(7, (.4, -2.75, .05), .3, 4, 1.05)
    view(((0, -12.6, 3.1), (.3, 0, 2.55), 38, (-1, -1.6, 2)), ((-.55, -13.4, 3.1), (-.4, 0, 2.6), 62, (-1.8, -1.7, 2)))


def cactus(loc, s=1.0):
    g = empty(loc, scale=s)
    m = mat('#3f8a5a', .75, bump=.4, scale=20, vary=.2)
    for pts, r in (([(0, 0, 0), (0, 0, 1), (0, 0, 2.1)], .25), ([(0, 0, .8), (.5, 0, .85), (.62, 0, 1.2), (.62, 0, 1.6)], .16), ([(0, 0, 1.1), (-.42, 0, 1.15), (-.54, 0, 1.45), (-.54, 0, 1.75)], .14)):
        tube(pts, r, m, parent=g)
        ball(r, m, pts[-1], seg=32, parent=g)
    q = random.Random(4)
    for i in range(260):
        a, z = q.uniform(0, TAU), q.uniform(.1, 2.2)
        box((.004, .05, .004), mat('cream', .6, bump=0), (math.cos(a) * .26, math.sin(a) * .26, z), (q.uniform(-.4, .4), 0, a - PI / 2), 0, g)
    flower((.62, 0, 1.66), 'pink', 1.6, 1, .08, g)


def cactus_at(loc, s):
    cyl(.42 * s, .55 * s, mat('clay', .8, bump=.3), (loc[0], loc[1], loc[2] + .27 * s), r2=.52 * s, bevel=.02)
    cactus((loc[0], loc[1], loc[2] + .45 * s), s)


if __name__ == '__main__':
    from countries_more import SCENES as MORE
    from countries_north import SCENES as NORTH
    real, size = kit.render, (1160, 1400) if TALL else (1200, 675)  # no page shows them larger
    if TALL:
        sys.argv.remove('--tall')

    def render(path, percent=100):
        r = bpy.context.scene.render
        r.resolution_x, r.resolution_y = size
        real(path.replace('.png', '-tall.png') if TALL else path, percent)
    kit.render = render
    main({'india': india, 'the-philippines': the_philippines, 'mexico': mexico, **MORE, **NORTH}, __file__)
