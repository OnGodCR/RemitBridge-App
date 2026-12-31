"""One 3D scene for each blog post. README.md says how to render them."""
from kit import *

art = lambda name: os.path.join(ART, name)
PI = math.pi


def evening(seed=1, trees=26, far=14):
    dusk()
    stars(150, seed)
    hills(['#3f9a85', '#27705c', '#17513f'], seed, y=far, trees=trees)


def remitbridge_vs_monito():
    studio('#c3e2d6', z=-.3)
    table('#c79a6b')
    for x, a, name in ((-1.75, .22, 'remitbridge'), (1.75, -.22, 'monito')):
        cyl(1.35, .34, mat('cream', .8, bump=.25), (x, .1, .17), bevel=.05, seg=96)
        cyl(1.12, .16, mat('green' if x < 0 else '#33506b', .5, coat=.3), (x, .1, .42), bevel=.03, seg=96)
        phone(art(f'screen-{name}.png'), (x, .1, 2.27), (-.07, 0, a), 1)
    text('vs', .62, mat('green', .35, coat=.6, bump=0), (0, -.5, .36), depth=.09, bevel=.03)
    for i, x in enumerate((-3.5, 3.45)):
        plant((x, 1.0, 0), 1.45, i + 3, ('clay', 'stone')[i])
    stack(6, (-3.35, -.9, 0), 1, 1.2); stack(3, (-2.72, -1.15, 0), 2, 1.2)
    stack(5, (3.3, -.95, 0), 3, 1.2); stack(8, (3.98, -.6, 0), 4, 1.2)
    spill(9, (-.1, -1.75, 0), .9, 5, 1.1)
    envelope((4.6, 1.0, .62), (-.25, 0, -.4), 1.0)
    cloud((-4.4, 5, 4.7), 1.0, 1); cloud((4.6, 5.5, 5.1), .85, 2); cloud((.3, 6, 5.0), .55, 3)
    plane((0, 1.6, 3.5), (.35, .5, -1.1), .8)
    camera((0, -11, 3.2), (0, 0, 1.85), 46, (0, -.1, 2))


def bunting(a, b, z0, sag, seed=0):
    q = random.Random(seed)
    cs = ['pink', 'amber', 'green', 'blue', 'clay', 'mint2']
    n = 13
    pts = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z0 - sag * 4 * t * (1 - t)) for t in (i / 40 for i in range(41))]
    tube(pts, .01, mat('iron', .7, bump=0))
    for i in range(n):
        t = (i + .5) / n
        x, y, z = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z0 - sag * 4 * t * (1 - t)
        w, h = .56, .42
        m = mat(cs[i % 6], .8, bump=0, vary=.05)
        k = 7
        # Cut paper: a frame of strips and a scalloped hem, so the sky shows through it.
        g = empty((x, y - .01, z - .02), (q.uniform(-.12, .12), 0, 0))
        for zz, hh in ((0, .07), (-.17, .05), (-.34, .06)):
            box((w, .008, hh), m, (0, 0, zz - .035), r=0, parent=g)
        for j in range(k):
            xx = -w / 2 + w * (j + .5) / k
            box((.028, .008, h - .04), m, (xx, 0, -h / 2 + .01), r=0, parent=g)
            cyl(w / k / 2 * .96, .008, m, (xx, 0, -h + .02), (PI / 2, 0, 0), bevel=0, seg=20, parent=g)
            ball(.026, m, (xx + w / k / 2, 0, -.11 if j % 2 else -.26), (1, .2, 1), seg=12, parent=g)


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


def remitly_vs_western_union_mexico():
    evening(3)
    g = '#c79a63'
    link(bpy.data.objects.new('sand', plane_mesh(9)), mat('#b98f5e', .95, bump=.5, scale=8, vary=.2), (0, 0, .01))
    pavement(-7, 7, -2.6, -.1, seed=2)
    house((-.75, 1.6, 0), 0, 1.0, '#e8a36b', 'clay', 'blue', True, 1)
    phone(art('screen-remitly.png'), (-3.35, -.9, 1.92), (-.05, 0, .3), 1.05)
    shop('Western Union', (3.25, .45, 0), -.16, .88, '#5d3a26', mat('#e3c08a', .95, bump=.5, scale=20), 'amber', 3, '#7a4a2c')
    bunting((-6, -1.1, 0), (0, -1.0, 0), 4.55, .3, 1); bunting((0, -1.0, 0), (6, -1.1, 0), 4.55, .3, 2)
    cactus((-5.3, .6, 0), 1.15); cactus((5.6, .2, 0), .95)
    stack(5, (-2.0, -1.75, .05), 1, 1.1); stack(9, (-1.4, -1.45, .05), 2, 1.1); spill(12, (-.7, -2.1, .05), .4, 3, 1.05)
    plant((-1.95, .1, 0), .8, 4); plant((1.2, -.7, 0), .6, 5, 'blue')
    bulbs((-6, -.9, 4.0), (6, -.9, 4.0), .25, 24)
    camera((0, -11.6, 2.5), (0, 0, 2.15), 41, (0, -1, 2))


def pan(loc, parent):
    g = empty(loc, parent=parent)
    m = mat('gold', .25, 1, .05, 40, .1)
    cyl(.95, .1, m, (0, 0, 0), r2=1.12, bevel=.03, seg=96, parent=g)
    for a in (PI / 2, PI * 7 / 6, PI * 11 / 6):
        tube([(math.cos(a) * 1.05, math.sin(a) * 1.05, .05), (0, 0, 2.0)], .012, m, smooth=False, parent=g)
    return g


def wise_vs_remitly():
    studio('#c3e2d6', z=-.3)
    table('#a9774d')
    m = mat('gold', .25, 1, .05, 40, .1)
    cyl(1.0, .16, wood('#6b452b'), (0, .3, .08), bevel=.04, seg=96)
    cyl(.7, .14, m, (0, .3, .22), r2=.5, bevel=.03, seg=96)
    cyl(.1, 3.6, m, (0, .3, 1.95), r2=.07, bevel=.02)
    for z, r in ((.45, .17), (1.7, .14), (3.0, .13)):
        ball(r, m, (0, .3, z), (1, 1, .7))
    ball(.17, m, (0, .3, 3.86))
    beam = empty((0, .3, 3.6))
    tube([(-2.6, 0, .02), (-1.3, 0, .16), (0, 0, .02), (1.3, 0, .16), (2.6, 0, .02)], .07, m, parent=beam)
    for sx, name, c, n in ((-1, 'Wise', '#4d6b3a', 0), (1, 'Remitly', '#2c6f8f', 1)):
        z = 1.6
        ball(.1, m, (sx * 2.6, .3, 3.62))
        g = pan((sx * 2.6, .3, z - .02), None)
        phone(art(f'screen-{name.lower()}.png'), (sx * 2.6, .32, z + .74), (-.1, 0, -sx * .18), .4)
        for i, (x, y, k) in enumerate(((-.62, -.25, 5), (.6, -.3, 4), (-.28, -.66, 3), (.27, -.68, 2 + n))):
            stack(k, (sx * 2.6 + x, .3 + y, z + .03), i + n * 7, .78)
        # The name on a plate in front.
        box((2.15, .16, .66), wood('#7a4f30'), (sx * 2.35, -1.2, .33), (-.16, 0, 0), .05)
        text(name, .46, mat('cream', .4, bump=0, coat=.3), (sx * 2.35, -1.32, .35), (PI / 2 - .16, 0, 0), .025, .01)
    plant((-4.8, 1.6, 0), 1.6, 1); plant((4.9, 1.7, 0), 1.5, 2, 'stone')
    book((1.5, 1.05, .24), 'green', (0, 2.3, 0), (0, 0, .1)); book((1.4, 1, .2), 'clay', (.05, 2.3, .24), (0, 0, -.08))
    spill(14, (0, -1.3, 0), .5, 4)
    cloud((-3.6, 6, 5.2), .9, 1); cloud((3.9, 6, 5.3), 1.0, 2)
    camera((0, -11.2, 3.3), (0, 0, 1.8), 45, (0, -.4, 2))


def moneygram_vs_western_union():
    evening(1)
    shop('MoneyGram', (-2.05, 0, 0), .06, seed=1)
    shop('Western Union', (2.05, 0, 0), -.06, seed=4, front='#6b3a2a', stripe='amber', sign='#7a3b2a', wall=brick('#7f8f86'))
    pavement(-7, 7, -3.2, 0)
    streetlamp((-4.6, -1.2, 0)); streetlamp((4.6, -1.2, 0), side=-1)
    bulbs((-4.4, -1.3, 4.35), (4.4, -1.3, 4.35), .3, 22)
    tree((-6, 1, 0), 1.5, 1); tree((6.1, 1.2, 0), 1.5, 4)
    # A bench, a mailbox and a bag of coins someone has just picked up.
    for i in range(3):
        box((1.5, .11, .05), wood('#8f5c38'), (0, -1.0 + i * .13, .46), r=.012)
        box((1.5, .04, .1), wood('#8f5c38'), (0, -.64 + i * .03, .6 + i * .14), (-.2, 0, 0), .012)
    for x in (-.6, .6):
        tube([(x, -1.05, .02), (x, -1.0, .43), (x, -.66, .43), (x, -.55, .98)], .025, mat('iron', .4, .7))
    stack(4, (-.35, -.92, .485), 2, .5); stack(2, (-.12, -.95, .485), 3, .5)
    envelope((.32, -.82, .68), (-.3, 0, .1), .3)
    camera((0, -11, 2.4), (0, 0, 2.15), 42, (0, -.2, 2))


def xoom_vs_remitly():
    studio('#b4dde2', z=-.3, fill='#d8f0f4')
    q = random.Random(2)
    # Two phones on their own islands, sending letters through the clouds.
    for sx, name, c in ((-1, 'xoom', '#8a4f6d'), (1, 'remitly', '#2c6f8f')):
        x = sx * 2.55
        ball(1.75, mat('#4b9a63', .95, bump=.6, scale=10, vary=.25), (x, .3, -.05), (1, .8, .36), seg=96)
        ball(1.6, mat('#8a6240', .95, bump=.9, scale=6, vary=.3), (x, .3, -.45), (1, .8, .55), seg=96)
        phone(art(f'screen-{name}.png'), (x, .15, 2.35), (-.05, 0, -sx * .26), 1.02)
        for i in range(26):
            a = q.uniform(0, TAU); r = q.uniform(.75, 1.4)
            xx, yy = x + math.cos(a) * r, .3 + math.sin(a) * r * .75
            flower((xx, yy, .58 * math.sqrt(max(0, 1 - (r / 1.75) ** 2)) - .02), q.choice(['pink', 'white', 'amber']), q.uniform(.9, 1.3), i, .2)
        stack(4, (x - sx * 1.15, -.65, .3), 3, .9); stack(6, (x + sx * 1.2, -.35, .28), 4, .9)
    pine((-4.0, .8, .1), 1.25, 1); pine((4.05, .9, .1), 1.2, 2); pine((-3.7, 1.5, .1), .9, 3); pine((3.7, 1.6, .1), .95, 5)
    # The route between them.
    for i in range(16):
        t = (i + .5) / 16
        ball(.035, mat('green', .5, bump=0), (-1.45 + 2.9 * t, -.2, 3.0 + 1.3 * 4 * t * (1 - t) - .4), seg=12)
    plane((-.45, -.25, 3.85), (.35, .1, -1.25), .55)
    envelope((.72, -.3, 3.68), (0, .28, -.1), .42)
    text('vs', .6, mat('green', .35, coat=.6, bump=0), (0, -.4, 1.7), depth=.09, bevel=.03)
    for i, (x, y, z, s) in enumerate(((-4.3, 4, 4.9, 1.1), (4.5, 4.5, 4.6, 1.2), (0, 3.4, .5, 1.1), (-.9, 2.6, -.1, .9), (1.0, 2.2, -.2, .9), (-4.9, -.5, .2, .8), (5, -.4, .1, .85), (0, -.9, -.25, .8), (.1, 6, 5.6, .8))):
        cloud((x, y, z), s, i)
    for i in range(5):
        coin((q.uniform(-1.0, 1.0), q.uniform(-.4, .6), 2.35 + i * .16), (q.uniform(.8, 2), q.uniform(-.6, .6), q.uniform(-.6, .6)), .7)
    camera((0, -11.2, 3.0), (0, 0, 2.15), 45, (0, 0, 2.2))


def wise_vs_western_union():
    evening(5)
    pavement(-7, 7, -3.2, 0, seed=3)
    # An app on one side of the street, a counter on the other.
    house((-5.5, 2.6, 0), .25, .95, people=True, seed=2)
    phone(art('screen-wise.png'), (-2.15, -.55, 2.02), (-.05, 0, .16), 1.1)
    cyl(1.25, .16, mat('stone', .9, bump=.4), (-2.15, -.5, .1), bevel=.03, seg=80)
    shop('Western Union', (2.35, .2, 0), -.1, 1.0, '#6b3a2a', None, 'amber', 6, '#7a3b2a')
    text('vs', .6, mat('cream', .35, coat=.6, bump=0), (-.2, -1.3, .4), depth=.09, bevel=.03)
    streetlamp((-3.9, -1.0, 0), 1.05); tree((5.6, 1.6, 0), 1.5, 3); tree((-.6, 2.4, 0), 1.25, 6)
    stack(6, (-3.35, -1.55, .05), 1, 1.1); stack(3, (-2.8, -1.85, .05), 2, 1.1); spill(8, (-1.3, -1.95, .05), .3, 5, 1.05)
    bulbs((-3.2, -.9, 4.4), (4.6, -.9, 4.4), .35, 20)
    grass((-7, -3.9, -.0, 3), 500, 2)
    camera((0, -11, 2.4), (0, 0, 2.1), 42, (0, -.6, 2))


def ria_vs_western_union():
    evening(8, 30, 16)
    # One road, two ways, the same house at the end.
    grass((-7.5, 7.5, -4.2, 5), 5200, 3, .2, avoid=[(-.7, .7, -5, -1.2)])
    house((0, 5.2, .0), 0, 1.15, seed=3)
    st = mat('#b3b8a6', .95, bump=.5, vary=.2)
    path([(0, -4.5), (0, -1.6)], .95, st, 1)
    path([(0, -1.6), (-1.7, -.2), (-2.3, 1.4), (-1.3, 3.0), (1.0, 3.5)], .8, st, 2)
    path([(0, -1.6), (1.9, -.2), (2.7, 1.4), (1.9, 3.0), (1.1, 3.6)], .8, st, 3)
    signpost(['Western Union', 'Ria'], (0, -1.2, 0), 1.35, ['cream', 'cream'])
    fence(-7, -2.9, 3.0); fence(2.9, 7, 3.0)
    for i, (x, y, s) in enumerate(((-4.6, 1.2, 1.4), (4.7, 1.0, 1.45), (-3.6, 4.6, 1.2), (3.8, 4.8, 1.2))):
        tree((x, y, 0), s, i + 1)
    q = random.Random(3)
    for i in range(70):
        sx = q.choice((-1, 1))
        flower((sx * q.uniform(.9, 5.5), q.uniform(-3.0, .6), 0), q.choice(['pink', 'white', 'amber', 'clay']), q.uniform(1.1, 1.7), i, .24)
    lantern_post = streetlamp((-2.6, -1.4, 0), .8); streetlamp((2.7, -1.5, 0), .8, side=-1)
    stack(5, (.75, -1.5, 0), 1, .9); stack(3, (.98, -1.95, 0), 2, .9)
    moon((8.5, 40, 15.5), 1.8)
    camera((0, -10.6, 2.9), (0, 0, 1.75), 40, (0, -1.2, 1.7))


def monito_alternatives():
    evening(11, 30)
    grass((-7, 7, -3.5, 4), 4200, 5, .2)
    signpost(['World Bank', 'MoneyTransfers.com', 'RemitFinder', 'CompareRemit', 'Exiap', 'RemitBridge'], (0, 0, 0), 1.06, ['cream', 'green', 'mint2', 'amber', 'cream', 'green'])
    q = random.Random(6)
    for i in range(80):
        flower((q.uniform(-5.5, 5.5), q.uniform(-2.4, 1.2), 0), q.choice(['pink', 'white', 'amber', 'clay']), q.uniform(1.1, 1.7), i, .24)
    house((-5.1, 4.4, 0), .3, .95, seed=2); house((5.0, 4.8, 0), -.3, .9, '#e3c9a8', 'clay', 'blue', seed=5)
    tree((-3.6, 1.4, 0), 1.35, 1); tree((3.9, 1.6, 0), 1.4, 3); pine((-6, 1.0, 0), 1.6, 2); pine((6.1, 1.2, 0), 1.6, 4)
    for x, y, r in ((-.45, -.2, .24), (.4, -.25, .2), (.05, -.42, .16), (-.7, -.4, .13)):
        ball(r, mat('stone', .95, bump=.7, scale=9, vary=.25), (x, y, r * .5), (1.2, 1, .75), seg=32)
    streetlamp((-2.3, -.9, 0), .95, 80); stack(5, (1.25, -1.0, 0), 2, .9); stack(2, (1.75, -1.3, 0), 2, .9)
    lamp((0, -3.2, 3.4), 120, '#ffd9ae', .5)
    path([(-3, -4), (-.8, -1.6), (.8, -.9), (3.2, 1.4), (4.6, 3)], .8, mat('#b3b8a6', .95, bump=.5, vary=.2), 1)
    camera((0, -10.8, 2.7), (0, 0, 2.15), 42, (0, -.1, 2.1))


def check_before_you_send():
    studio('#c3e2d6', z=-.3)
    table('#b98a5e')
    phone(art('screen-remitbridge.png'), (0, .2, 1.98), (-.1, 0, .1), 1.1)
    # A magnifying glass over "They get".
    g = empty((.5, -.72, 1.72), (.05, -.7, -.05))
    m = mat('gold', .25, 1, .05, 40, .1)
    tube([(math.cos(a) * .72, 0, math.sin(a) * .72) for a in (i / 24 * TAU for i in range(24))], .07, m, cyclic=True, parent=g)
    cyl(.7, .03, mat('white', .3, bump=0, vary=0, coat=1), (0, .02, 0), (PI / 2, 0, 0), bevel=0, seg=96, parent=g)
    text('?', 1.0, mat('green', .4, bump=0, vary=0), (0, -.01, 0), (PI / 2, .7, 0), .012, .004, 800, parent=g)
    cyl(.07, .22, m, (0, 0, -.88), parent=g)
    cyl(.1, 1.15, wood('#5c3522'), (0, 0, -1.5), r2=.12, bevel=.04, parent=g)
    envelope((-2.65, .3, .72), (-.25, 0, .3), 1.2)
    for i in range(3):
        box((1.05, .02, .5), mat('mint2', .85, bump=.1), (-2.75 + i * .1, .42 - i * .03, 1.18 + i * .05), (-.25, .06 * i - .06, .3), .01)
    mug((2.95, .5, 0), 'green', 1.35)
    # A wind-up timer: thirty seconds.
    t = empty((-3.05, -1.35, .55), (-.12, 0, .35))
    cyl(.55, .3, mat('clay', .35, coat=.5), rot=(PI / 2, 0, 0), bevel=.05, seg=96, parent=t)
    cyl(.46, .02, mat('paper', .7, bump=0), (0, -.155, 0), (PI / 2, 0, 0), bevel=0, seg=96, parent=t)
    for i in range(60):
        a = i / 60 * TAU
        k = .07 if i % 5 == 0 else .035
        box((.012 if i % 5 else .02, .006, k), mat('ink', .6, bump=0), (math.sin(a) * (.43 - k / 2), -.168, math.cos(a) * (.43 - k / 2)), (0, a, 0), 0, t)
    text('30', .3, mat('ink', .5, bump=0), (0, -.17, -.12), depth=.004, bevel=0, parent=t)
    box((.03, .012, .33), mat('clay', .4, bump=0), (.0, -.18, -.0), (0, PI, 0), .004, t)
    ball(.05, mat('ink', .4, bump=0), (0, -.18, 0), seg=16, parent=t)
    cyl(.09, .16, m, (0, 0, .62), parent=t); cyl(.13, .07, m, (0, 0, .72), parent=t)
    stack(7, (2.0, -.95, 0), 1, 1.15); stack(4, (2.72, -1.2, 0), 2, 1.15); stack(2, (3.4, -.95, 0), 3, 1.15); spill(10, (.9, -1.9, 0), .55, 5, 1.1)
    plant((-4.4, 1.5, 0), 1.7, 4); plant((4.7, 1.6, 0), 1.6, 5, 'stone')
    pencil((-1.9, -2.0, 0), (0, 0, .22)); cloud((-3.4, 6, 5.1), .9, 1); cloud((3.7, 6, 4.9), 1.1, 2)
    camera((0, -10.8, 3.2), (0, 0, 1.75), 46, (0, -.3, 1.9))


def scan_your_receipt():
    studio('#c3e2d6', z=-.3)
    table('#c79a6b')
    # The paper stands up, curling at the top, with the app's corners around it.
    def bend(u, v):
        return -.28 * math.sin((v - .1) * PI) * .6 + .5 * max(0, v - .78) ** 1.4 * 3 - .25 * max(0, .16 - v) * 3
    g = empty((-1.55, .3, 2.0), (-.06, 0, .2))
    o = plate(2.0, 3.74, picture(art('receipt.png'), 0, .85), bend=bend, nx=4, ny=60, parent=g)
    o.modifiers.new('s', 'SOLIDIFY').thickness = .012
    c = mat('#39c79c', .4, bump=0, vary=0, glow=1.2)
    for sx in (-1, 1):
        for sz in (-1, 1):
            X, Z = sx * 1.28, sz * 1.95
            tube([(X - sx * .5, -.35, Z), (X - sx * .12, -.35, Z), (X, -.35, Z - sz * .12), (X, -.35, Z - sz * .5)], .045, c, parent=g)
    box((2.5, .015, .035), mat('#6df0c6', .4, bump=0, vary=0, glow=6), (0, -.36, -.15), r=.005, parent=g)
    phone('screens/scan.webp', (1.65, -.1, 2.0), (-.07, 0, -.2), 1.1)
    stack(8, (3.5, -.9, 0), 1, 1.15); stack(5, (4.15, -.5, 0), 2, 1.15); spill(12, (.2, -1.7, 0), .5, 5, 1.1)
    mug((-3.95, .1, 0), 'clay', 1.3); pencil((-3.6, -1.75, 0), (0, 0, .15), 'green')
    # Crumpled receipts.
    q = random.Random(2)
    for x, y, r in ((-3.1, -.75, .3), (3.0, 1.3, .36), (4.6, .6, .3)):
        b = ball(r, mat('paper', .9, bump=1, scale=9, vary=.05), (x, y, r * .85), seg=20)
        for v in b.data.vertices:
            v.co *= q.uniform(.78, 1.12)
        b.data.shade_flat()
    plant((-4.9, 1.7, 0), 1.6, 4, 'stone'); plant((5.0, 2.0, 0), 1.6, 6)
    cloud((3.8, 6, 5.2), 1, 2); cloud((-4.3, 6, 5.1), .9, 4)
    camera((0, -10.8, 3.0), (0, 0, 1.9), 46, (0, -.2, 2))


def compare_on_whatsapp():
    evening(14)
    # A kitchen window sill at home: the chat stands on it, big as furniture.
    m = wood('#9a6a43')
    box((16, 3.6, .3), m, (0, 0, -.08), r=.05)
    for x in (-5.35, 5.35):
        box((.36, .4, 9), mat('white', .6), (x, 1.5, 4), r=.04)
    b = bubble(4.3, 1.45, 'green', (1.35, 0, 3.0), (-.04, 0, -.12), 1)
    text('500 to India', .64, mat('white', .4, bump=0, vary=0), (0, -.2, 0), depth=.03, bevel=.012, parent=b)
    b = bubble(4.6, 1.5, 'paper', (-.95, -.35, 1.18), (-.04, 0, .1), -1)
    text('Here’s who gets', .5, mat('ink', .5, bump=0, vary=0), (0, -.2, .3), depth=.02, bevel=.006, parent=b)
    text('the most there', .5, mat('ink', .5, bump=0, vary=0), (0, -.2, -.3), depth=.02, bevel=.006, parent=b)
    plant((-4.2, .4, 0), 1.7, 2); plant((4.55, .5, 0), 1.5, 3, 'stone')
    mug((2.75, -.55, 0), 'clay', 1.2)
    # Marigolds in a brass bowl, and a clay lamp.
    cyl(.5, .3, mat('gold', .25, 1, .05, 40, .1), (3.75, -.75, .15), r2=.62, bevel=.03, seg=80)
    q = random.Random(4)
    for i in range(22):
        a, r = q.uniform(0, TAU), .5 * math.sqrt(q.random())
        c = (3.75 + math.cos(a) * r, -.75 + math.sin(a) * r, .36 + .12 * (1 - r * 2) + q.uniform(0, .05))
        for k in range(3):
            for j in range(9):
                t = j / 9 * TAU + k
                ball(.05 - k * .008, mat('amber' if i % 3 else '#e07b2e', .8, bump=0, vary=.1), (c[0] + math.cos(t) * (.09 - k * .03), c[1] + math.sin(t) * (.09 - k * .03), c[2] + k * .03), seg=8)
    cyl(.2, .14, mat('clay', .8, bump=.3), (-3.95, -1.0, .14), r2=.3, bevel=.03)
    ball(.07, mat('#ffb765', .5, bump=0, vary=0, glow=12), (-3.95, -1.06, .38), (.7, .7, 1.7), seg=20)
    lamp((-3.95, -1.25, .5), 14)
    house((-1.2, 9, 0), .2, 1.2, seed=3); house((5.6, 10, 0), -.2, 1.1, '#e3c9a8', seed=5); tree((2.6, 8.5, 0), 1.6, 3)
    bulbs((-5.2, 1.0, 5.1), (5.2, 1.0, 5.1), .4, 20)
    area((-3, -7, 6), (0, 0, 1.8), 4, 420, '#ffe2c0')
    moon((-9, 40, 17), 1.7)
    camera((0, -11.6, 2.9), (0, 0, 2.1), 44, (0, -.3, 2))


def meet_remmy():
    evening(9)
    grass((-7, 7, -3.4, 4), 4600, 6, .2, avoid=[(-1.2, 1.2, -1.2, .8)])
    remmy((0, -.3, 2.05), (0, .06, .12), 1.45, (.02, .02))
    # Coming home, with lanterns either side and everyone's questions in the air.
    house((-5.2, 3.6, 0), .3, 1.15, seed=2); house((5.4, 4.2, 0), -.3, 1.05, '#e3c9a8', seed=4)
    for x, z, s, c, w in ((-2.95, 3.45, 1, 'paper', 'Is this fee fair?'), (2.95, 3.75, 1, 'mint2', 'Is it a scam?'), (3.05, 1.8, 1, 'amber', 'Which one?')):
        b = bubble(2.35 if len(w) > 11 else 1.9, .8, c, (x, .1, z), (0, 0, .16 if x < 0 else -.16), 1 if x < 0 else -1, .22, .24)
        text(w, .25, mat('ink', .5, bump=0, vary=0), (0, -.13, 0), depth=.012, bevel=.004, parent=b, width=2.0)
    q = random.Random(5)
    for i in range(80):
        x = q.uniform(-5.5, 5.5)
        flower((x, q.uniform(-2.6, 1.6), 0), q.choice(['pink', 'white', 'amber']), q.uniform(1.1, 1.7), i, .24)
    for i in range(40):
        ball(.022, mat('#ffe9a8', .5, bump=0, vary=0, glow=14), (q.uniform(-5, 5), q.uniform(-2, 2), q.uniform(.3, 3.6)), seg=8)
    tree((-2.7, 3.5, 0), 1.3, 1); tree((2.7, 3.8, 0), 1.3, 7); pine((-6.6, 1, 0), 1.7, 2); pine((6.7, 1.1, 0), 1.7, 3)
    stack(4, (-1.7, -1.3, 0), 1, .9); stack(2, (1.75, -1.35, 0), 2, .9)
    area((-3, -7, 6), (0, 0, 2), 3, 520, '#ffe6c8')
    moon((7, 40, 16.5), 1.7)
    camera((0, -11.2, 2.5), (0, 0, 2.1), 44, (0, -1, 2.1))


def nobody_pays_us():
    studio('#c3e2d6', z=-.3)
    table('#a9774d')
    # Our tip jar for companies. It's empty, and a spider has moved in.
    g = mat('mint2', .1)
    prof = [(1.15, 0), (1.25, .12), (1.25, 2.3), (1.18, 2.55), (.95, 2.75), (.95, 3.0)]
    me = bpy.data.meshes.new('jar')
    n = 96
    vs = [(r * math.cos(i / n * TAU), r * math.sin(i / n * TAU), z) for r, z in prof for i in range(n)]
    me.from_pydata(vs, [], [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(len(prof) - 1) for i in range(n)])
    me.shade_smooth()
    link(bpy.data.objects.new('jar', me), glass('#e3f4ee'), (0, .2, .04))
    cyl(1.15, .08, glass('#cfe9e0'), (0, .2, .05), bevel=.02, seg=96)
    for z, r in ((3.04, .97), (2.86, .985), (2.7, 1.0)):
        tube([(math.cos(a) * r, .2 + math.sin(a) * r, z) for a in (i / 32 * TAU for i in range(32))], .035, mat('#bfe3d8', .08, bump=0, vary=0, coat=1), cyclic=True)
    box((2.0, .03, 1.2), mat('paper', .85, bump=.15), (0, -1.16, 1.32), r=.02)
    text('From companies', .2, mat('ink', .6, bump=0), (0, -1.185, 1.68), depth=.004, bevel=0)
    text('$0', .66, mat('green', .5, bump=0), (0, -1.185, 1.18), depth=.012, bevel=.004, w=800)
    w = mat('white', .9, bump=0, vary=0)
    c = (.42, .1, 2.56)
    for i in range(7):
        a = PI * .55 + i * .2 * PI / 1.6
        tube([c, (c[0] + math.cos(a) * -.55 + .25, .1, c[2] + math.sin(a) * .3)], .004, w, smooth=False)
    tube([(.3, .1, 2.6), (.3, .1, 1.95)], .004, w, smooth=False)
    ball(.06, mat('ink', .5, bump=0), (.3, .1, 1.92), seg=16); ball(.035, mat('ink', .5, bump=0), (.3, .08, 1.84), seg=16)
    for s in (-1, 1):
        for k in range(4):
            tube([(.3, .1, 1.92), (.3 + s * (.1 + k * .01), .08, 1.97 - k * .035), (.3 + s * .15, .06, 1.88 - k * .05)], .006, mat('ink', .5, bump=0))
    # The family's money goes past the jar and into the envelope home.
    envelope((3.1, .5, .82), (-.22, 0, -.3), 1.5)
    for i in range(9):
        t = i / 8
        coin((-3.6 + 5.6 * t, -1.95 + .5 * t, .33), (PI / 2, .3 * i, .12), .95)
    house((-3.35, 1.0, 0), .28, .82, seed=2)
    stack(6, (2.1, -.55, 0), 1, 1.05); stack(9, (4.3, -.75, 0), 3, 1.05); stack(3, (3.4, -1.25, 0), 4, 1.05)
    plant((5.2, 1.6, 0), 1.6, 3, 'stone'); cloud((-4, 6, 5.2), 1, 2); cloud((3.6, 6, 5.3), 1, 4)
    camera((0, -10, 3.1), (0, 0, 1.75), 46, (0, -.8, 1.6))


def what_it_costs_in_a_year():
    studio('#c3e2d6', z=-.3)
    table('#c79a6b')
    # Twelve months on a shelf calendar, with the cost piling up in front of it.
    m = wood('#8f5c38')
    box((9.4, .55, .72), m, (0, .4, .36), r=.04)
    names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    cs = ['green', 'clay', 'amber', 'blue']
    for i, name in enumerate(names):
        x = -4.2 + i * .764
        box((.68, .3, .62), mat('paper', .75, bump=.2), (x, .4, 1.03), (0, 0, random.uniform(-.04, .04)), .05)
        box((.68, .31, .16), mat(cs[i % 4], .5), (x, .399, 1.27), r=.05)
        text(name, .23, mat('ink', .5, bump=0), (x, .235, .96), depth=.008, bevel=.002)
        stack(1 + int(i * .75), (x, -.55, 0), i, 1.05)
    phone('screens/yearly-cost.webp', (0, 1.75, 2.75), (-.08, 0, 0), 1.1)
    box((2.6, .9, .85), m, (0, 1.75, .42), r=.05)
    # Things the coins could have been.
    house((-3.35, 2.2, 0), .3, .92, seed=2)
    book((1.9, 1.3, .3), 'green', (3.3, 2.0, 0), (0, 0, -.15), 'SCHOOL'); book((1.75, 1.25, .26), 'clay', (3.35, 2.0, .3), (0, 0, .06), 'BOOKS'); book((1.6, 1.15, .28), 'blue', (3.25, 2.0, .56), (0, 0, -.05))
    ball(.27, mat('#c0392b', .3, coat=.6, bump=.05), (3.3, 1.85, 1.08), (1, 1, .92)); tube([(3.3, 1.85, 1.28), (3.34, 1.85, 1.45)], .02, m)
    plant((5.15, 1.7, 0), 1.6, 3); plant((-5.4, 1.5, 0), 1.5, 5, 'stone')
    spill(10, (4.6, -1.3, 0), .3, 5, 1.05); cloud((-3.8, 6, 5.6), 1, 2); cloud((4, 6, 5.5), 1, 4)
    camera((0, -10.4, 3.6), (0, 0, 1.75), 45, (0, .2, 1.4))


def scam_check():
    dusk(None, ('#0a3440', '#2f8a92'), .8)
    # Under the water: a tempting message on a hook.
    q = random.Random(2)
    link(bpy.data.objects.new('bed', plane_mesh(40)), mat('#4d8f7f', 1, bump=.9, scale=3, vary=.25), (0, 0, -.2))
    hills(['#2f8a90', '#2a7a7c', '#3f8577'], 4, y=6, step=5, base=.5, amp=.9)
    st = mat('#dfe7e4', .2, .95, .02)
    tube([(0, .1, 9), (0, .1, 4.95)], .018, mat('paper', .6, bump=0), smooth=False)
    tube([(math.cos(a) * .17, .1, 4.8 + math.sin(a) * .17) for a in (i / 16 * TAU for i in range(16))], .04, st, cyclic=True)
    tube([(0, .1, 4.65), (0, .1, 2.3), (-.18, .1, 1.45), (-.85, .1, 1.05), (-1.5, .1, 1.45), (-1.6, .1, 2.1)], .085, st)
    cyl(.1, .42, st, (-1.6, .1, 2.28), r2=.0, bevel=0); cyl(.07, .3, st, (-1.47, .1, 2.12), (0, .9, 0), r2=.0, bevel=0)
    b = bubble(4.7, 1.75, 'paper', (.35, -.35, 3.2), (-.03, .05, .06), 1)
    text('You won $10,000!', .46, mat('ink', .5, bump=0, vary=0), (0, -.2, .32), depth=.02, bevel=.006, parent=b)
    text('Just send $200 first.', .36, mat('#c0392b', .5, bump=0, vary=0), (0, -.2, -.32), depth=.02, bevel=.006, parent=b)
    # A small fish that has read it and isn't biting.
    def fish(loc, rot, s, c):
        g = empty(loc, rot, s)
        m = mat(c, .35, bump=.25, scale=30, vary=.15, coat=.5)
        ball(.5, m, scale=(1.25, .55, .85), parent=g)
        outline([(.5, 0), (1.05, .42), (.92, 0), (1.05, -.42)], .06, m, bevel=.03, parent=g)
        outline([(-.15, .35), (.35, .32), (.3, .66), (.05, .7)], .04, m, bevel=.02, parent=g)
        outline([(0, -.02), (.32, .12), (.34, -.18)], .04, mat(c, .35, vary=.3, coat=.5), (0, -.3, -.1), bevel=.02, parent=g)
        for y in (-.24, .24):
            ball(.115, mat('white', .2, bump=0, coat=1), (-.36, y, .1), seg=24, parent=g)
            ball(.06, mat('ink', .1, bump=0, coat=1), (-.43, y * 1.25, .1), seg=16, parent=g)
        return g
    fish((2.7, -.9, 1.45), (0, .1, .15), 1.0, 'amber'); fish((-3.7, .8, 3.6), (0, 0, PI - .2), .7, 'pink'); fish((4.2, 1.6, 3.9), (0, -.1, .1), .55, 'mint2'); fish((-4.4, 1.5, 2.6), (0, .1, PI), .45, 'amber')
    b = bubble(1.3, .85, 'green', (3.75, -.6, 2.75), (0, 0, -.1), -1, .24, .26)
    text('No.', .4, mat('white', .5, bump=0, vary=0), (0, -.14, 0), depth=.015, bevel=.005, parent=b)
    for i in range(70):
        x, y, z = q.choice(((3.0, -.9, 1.9), (-3.9, .8, 3.8), (0, 2, 1), (-2.2, 0, .4)))
        ball(q.uniform(.02, .085), mat('#d8fff6', .05, bump=0, vary=0, coat=1), (x + q.gauss(0, .5), y + q.gauss(0, .5), z + q.uniform(0, 3)), seg=14)
    # Weeds, coral and rocks on the sea bed.
    for i in range(46):
        x, y = q.choice((-1, 1)) * q.uniform(1.4, 6), q.uniform(-1.6, 3)
        h, w = q.uniform(.8, 2.4), q.uniform(-.2, .2)
        tube([(x, y, -.2), (x + w + .12, y, h * .35), (x + w - .12, y, h * .7), (x + w * 2, y, h)], .07, mat(q.choice(['leaf', 'leaf2', 'mid']), .6, bump=.1, vary=.3), radii=[1, .9, .7, .15])
    for x, y, s, c in ((-3.4, -.6, 1, 'pink'), (4.7, .1, 1.1, 'clay'), (-5, .6, 1.2, 'amber')):
        for i in range(16):
            a, t = q.uniform(0, TAU), q.uniform(.15, .7)
            p = [(x, y, -.2), (x + math.cos(a) * t * .5 * s, y + math.sin(a) * t * .4, .3 * s), (x + math.cos(a) * t * s, y + math.sin(a) * t * .6, q.uniform(.6, 1.1) * s)]
            tube(p, .07 * s, mat(c, .7, bump=.5, scale=30), radii=[1.2, .9, .7]); ball(.065 * s, mat(c, .7, bump=.5, scale=30), p[-1], seg=16)
    for i in range(26):
        r = q.uniform(.12, .5)
        ball(r, mat('stone', .95, bump=.8, scale=7, vary=.3), (q.uniform(-6, 6), q.uniform(-1.8, 2.6), -.2 + r * .3), (1.3, 1, .7), seg=28)
    phone('screens/scam-check.webp', (-2.55, -.7, 1.35), (-.1, .16, .3), .82)
    spill(12, (.6, -1.5, -.18), .6, 5, .95); stack(3, (1.6, -1.2, -.2), 2, .95)
    area((1, -2, 11), (0, 0, 1), 3, 900, '#c9fff2')
    area((-2, -8, 5), (0, 0, 2), 4, 480, '#fff0dc')
    camera((0, -10.2, 2.4), (0, 0, 2.3), 44, (0, -.6, 2.4))


def block(ch, color, loc, rot=0, s=.8):
    g = empty(loc, (0, 0, rot))
    box((s, s, s), wood('#d9b182', .8), (0, 0, s / 2), r=.05, parent=g)
    outline(rounded(s * .74, s * .74, .07), .01, mat(color, .5), (0, -s / 2 - .002, s / 2), bevel=.006, parent=g)
    text(ch, s * .58, mat('paper', .5, bump=0), (0, -s / 2 - .01, s / 2), depth=.012, bevel=.004, w=800, parent=g)


def learn_with_games():
    studio('#c3e2d6', z=-.3)
    table('#c79a6b')
    book((3.0, 2.0, .42), 'green', (-2.6, .9, 0), (0, 0, .1), 'EXCHANGE RATES'); book((2.75, 1.9, .36), 'clay', (-2.55, .9, .42), (0, 0, -.06), 'FEES'); book((2.6, 1.8, .4), 'blue', (-2.65, .9, .78), (0, 0, .08), 'SENDING MONEY')
    phone('screens/learn.webp', (.75, .5, 2.02), (-.08, 0, .05), 1.12)
    for i, (c, k) in enumerate(zip('LEARN', ['green', 'clay', 'amber', 'blue', 'green'])):
        block(c, k, (-1.75 + i * .87, -1.45 + .06 * math.sin(i * 2), 0), random.uniform(-.12, .12))
    # A trophy, puzzle pieces and a path of stepping stones with a flag, as in the Learn tab.
    m = mat('gold', .22, 1, .04, 40, .08)
    g = empty((-2.6, .8, 1.19))
    cyl(.4, .14, wood('#5c3522'), (0, 0, .07), parent=g); cyl(.09, .45, m, (0, 0, .33), r2=.06, parent=g)
    ball(.4, m, (0, 0, .8), (1, 1, .85), parent=g); cyl(.36, .4, m, (0, 0, 1.0), r2=.45, seg=80, parent=g)
    for sx in (-1, 1):
        tube([(sx * .38, 0, 1.12), (sx * .68, 0, 1.05), (sx * .62, 0, .75), (sx * .33, 0, .68)], .04, m, parent=g)
    outline([(math.sin(i / 10 * TAU) * (.2 if i % 2 == 0 else .09), math.cos(i / 10 * TAU) * (.2 if i % 2 == 0 else .09)) for i in range(10)], .04, mat('paper', .4), (0, -.41, .98), bevel=.012, parent=g)

    def puzzle(loc, rot, c, s=.7):
        pts = []
        for side in range(4):
            a = side * PI / 2
            sgn = 1 if side % 2 == 0 else -1
            edge = [(-.5, .5), (-.12, .5)] + [(math.cos(PI * 1.2 - t * PI * 1.4) * .15, .5 + sgn * (.14 + math.sin(PI * 1.2 - t * PI * 1.4) * .15)) for t in (i / 12 for i in range(13))] + [(.12, .5)]
            pts += [(x * math.cos(-a) - y * math.sin(-a), x * math.sin(-a) + y * math.cos(-a)) for x, y in edge]
        outline([(x * s, y * s) for x, y in pts], .12, mat(c, .4, coat=.4), loc, rot, bevel=.03)
    puzzle((3.1, -1.0, .1), (0, 0, .3), 'green'); puzzle((3.95, -.6, .1), (0, 0, 1.0), 'amber'); puzzle((4.5, -1.3, .1), (0, 0, .1), 'pink'); puzzle((3.45, -.75, .33), (.1, .1, 2.2), 'blue')
    for i, (x, y) in enumerate(((2.35, .3), (2.95, .8), (3.6, .55), (4.2, 1.0))):
        cyl(.33, .2, mat('green' if i < 3 else 'mint2', .5, coat=.3), (x, y, .1), bevel=.05); cyl(.24, .03, mat('paper', .7), (x, y, .21), bevel=.01)
    tube([(4.2, 1.0, .2), (4.2, 1.0, 1.9)], .03, wood('#8f5c38'), smooth=False)
    plate(.95, .55, mat('green', .7, sheen=.4), (4.69, 1.0, 1.6), bend=lambda u, v: math.sin(u * 7) * .07, nx=24, ny=2).modifiers.new('s', 'SOLIDIFY').thickness = .02
    remmy((3.1, .75, 1.35), (0, .08, -.25), .62, (-.02, -.02), wink=True)
    pencil((-4.1, -1.2, 0), (0, 0, -.5)); pencil((-4.6, -1.35, 0), (0, 0, -.35), 'green')
    stack(4, (-3.6, -.6, 0), 1, .95)
    plant((-5.1, 1.4, 0), 1.7, 3, 'stone'); plant((5.4, 2.0, 0), 1.7, 5); cloud((-3.5, 6, 5.3), 1, 2); cloud((4, 6, 5.2), 1, 4)
    camera((0, -10, 3.4), (0, 0, 1.75), 46, (0, -.3, 1.6))


def in_your_language():
    studio('#c3e2d6', z=-.3)
    table('#b98a5e')
    # A desk globe with a home on it, and the app's five languages around it.
    m = mat('gold', .25, 1, .05, 40, .1)
    globe((0, .7, 2.45), 1.5, (.35, .2, math.radians(-75 + 90)))
    tube([(math.cos(a) * 1.72, .7, 2.45 + math.sin(a) * 1.72) for a in (-PI * .62 + i / 30 * PI * 1.12 for i in range(31))], .055, m)
    cyl(.09, .55, m, (-.4, .7, .5)); cyl(.95, .16, wood('#5c3522'), (-.2, .7, .08), bevel=.05, seg=96); cyl(.6, .1, m, (-.2, .7, .2), r2=.35, bevel=.02, seg=96)
    for w, c, tc, loc, W_, sd, r in (('English', 'green', 'white', (-3.05, .1, 3.5), 2.5, 1, .16), ('Español', 'clay', 'paper', (3.05, .1, 3.75), 2.6, -1, -.16), ('Tagalog', 'amber', 'ink', (-3.35, -.35, 1.45), 2.5, 1, .2), ('Tiếng Việt', 'blue', 'paper', (3.35, -.35, 2.05), 3.0, -1, -.2)):
        b = bubble(W_, 1.0, c, loc, (0, 0, r), sd, .3, .3)
        text(w, .46, mat(tc, .4, bump=0, vary=0), (0, -.17, 0), depth=.025, bevel=.01, parent=b)
    b = bubble(2.0, 1.15, 'mid', (0, -1.35, .95), (-.05, 0, 0), -1, .3, .3)
    im = bpy.data.images.load(art('hindi.png'))
    k = im.size[0] / im.size[1]
    plate(.78 * k, .78, picture(art('hindi.png'), 0, .5, True), (0, -.178, 0), parent=b)
    stack(5, (2.0, -1.15, 0), 1, 1.0); stack(3, (2.6, -1.45, 0), 2, 1.0); mug((-1.95, -1.0, 0), 'clay', 1.0); envelope((4.1, .6, .55), (-.25, 0, -.35), .95)
    plant((-4.9, 1.6, 0), 1.7, 4, 'stone'); plant((5.2, 1.9, 0), 1.7, 6); book((1.7, 1.2, .3), 'green', (-3.3, 1.5, 0), (0, 0, .1)); book((1.6, 1.1, .26), 'pink', (-3.3, 1.5, .3), (0, 0, -.1))
    cloud((-4, 6, 5.5), 1, 2); cloud((4.2, 6, 5.6), 1, 4)
    camera((0, -10.2, 3.1), (0, 0, 2.05), 45, (0, -.4, 2.2))


def remittok():
    dusk(None, ('#07211f', '#0f3f38'), .6)
    # A little cinema, with a phone for a screen.
    box((16, 8, .3), wood('#7a4a2c'), (0, .5, -.15), r=.04)
    for i in range(9):
        box((.02, 8, .32), mat('dark', 1, bump=0), (-6 + i * 1.5, .5, -.145), r=0)
    red = mat('#8f2f2a', .9, bump=.15, scale=60, sheen=.8, vary=.1)
    plate(16, 8, mat('#0d3a33', .9, bump=.2, vary=.2), (0, 3.2, 3.6))
    for sx in (-1, 1):
        plate(4.4, 6.4, red, (sx * 4.7, 2.2, 3.1), bend=lambda u, v: math.sin(u * 46) * .16, nx=140, ny=4)
        for z in (1.6,):
            tube([(sx * 2.6, 2.0, 2.4), (sx * 3.4, 1.9, z), (sx * 6.6, 2.0, 2.3)], .07, gold())
    for i in range(9):
        x = -5.2 + i * 1.3
        pts = [(-.68, 0), (.68, 0)] + [(math.cos(t) * .68, -.12 - math.sin(t) * .62) for t in (j / 12 * PI for j in range(13))]
        outline(pts, .16, red, (x, 1.8, 5.35), bevel=.06)
        tube([(x + math.cos(t) * .68, 1.68, 5.23 - math.sin(t) * .62) for t in (j / 12 * PI for j in range(13))], .035, gold())
    phone(None, (0, .6, 2.35), (-.04, 0, 0), 1.25, m=picture('videos/2026-12-25-1.jpg', 1.1, .3), crop=(.09, 0, .91, 1))
    cyl(1.7, .2, wood('#5c3522'), (0, .6, .1), bevel=.04, seg=96)
    # Bulbs all round the stage.
    for i in range(21):
        a = PI + i / 20 * PI
        ball(.06, mat('#ffcf94', .4, bump=0, vary=0, glow=5), (math.cos(a) * 1.6, .6 + math.sin(a) * 1.6, .24), seg=16)
    # Popcorn.
    g = empty((-2.65, -.9, 0), (0, 0, .15))
    n = 14
    for i in range(n):
        a0, a1 = i / n * TAU, (i + 1) / n * TAU
        me = bpy.data.meshes.new('b')
        me.from_pydata([(math.cos(a0) * .48, math.sin(a0) * .48, 0), (math.cos(a1) * .48, math.sin(a1) * .48, 0), (math.cos(a1) * .68, math.sin(a1) * .68, 1.35), (math.cos(a0) * .68, math.sin(a0) * .68, 1.35)], [], [(0, 1, 2, 3)])
        link(bpy.data.objects.new('b', me), mat('green' if i % 2 else 'paper', .6, bump=.1), parent=g).modifiers.new('s', 'SOLIDIFY').thickness = .02
    q = random.Random(3)

    def corn(p, parent=None):
        for _ in range(5):
            ball(.075 * q.uniform(.8, 1.3), mat('#f6e6bd', .85, bump=.3, vary=.1), (p[0] + q.uniform(-.06, .06), p[1] + q.uniform(-.06, .06), p[2] + q.uniform(-.05, .05)), seg=12, parent=parent)
    for i in range(95):
        a, r = q.uniform(0, TAU), .62 * math.sqrt(q.random())
        corn((math.cos(a) * r, math.sin(a) * r, 1.35 + .28 * (1 - r) + q.uniform(-.04, .08)), g)
    for i in range(14):
        corn((-2.2 + q.gauss(0, .7), -1.7 + q.gauss(0, .2), .08))
    # A clapperboard.
    g = empty((2.7, -.75, .82), (-.15, 0, -.28))
    box((2.0, .08, 1.35), mat('#17211f', .6), (0, 0, 0), r=.03, parent=g)
    for part, rot, z in ((0, 0, .8), (1, -.24, .98)):
        h = empty((-.98, 0, z), (0, rot, 0), parent=g)
        box((2.0, .1, .22), mat('#17211f', .6), (.98, 0, 0), r=.02, parent=h)
        for i in range(5):
            outline([(-.16, -.11), (.04, -.11), (.16, .11), (-.04, .11)], .11, mat('paper', .6, bump=0), (.25 + i * .37, 0, 0), bevel=.002, parent=h)
    text('RemitTok', .34, mat('paper', .6, bump=0), (0, -.05, .22), depth=.004, bevel=0, parent=g)
    box((1.7, .01, .015), mat('paper', .6, bump=0), (0, -.045, -.05), r=0, parent=g)
    text('Scene 1', .2, mat('mint2', .6, bump=0), (-.4, -.05, -.28), depth=.004, bevel=0, parent=g); text('Take 1', .2, mat('mint2', .6, bump=0), (.5, -.05, -.28), depth=.004, bevel=0, parent=g)
    # Hearts and comments floating off the screen.
    def heart(loc, s, r):
        pts = [(16 * math.sin(t) ** 3 / 17, (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 17) for t in (i / 60 * TAU for i in range(60))]
        outline([(x * s, y * s) for x, y in pts], .1, mat('#e0584f', .3, coat=.7, bump=.03), loc, (PI / 2, r, 0), bevel=.018)
    heart((1.75, .1, 3.3), .24, .2); heart((2.2, .5, 4.0), .17, -.2); heart((1.6, .2, 4.35), .12, .3); heart((-1.8, .2, 3.9), .16, -.2)
    b = bubble(1.15, .7, 'green', (-1.95, .1, 3.05), (0, 0, .2), 1, .2, .2)
    for i in range(3):
        ball(.07, mat('white', .4, bump=0), (-.24 + i * .24, -.13, 0), seg=16, parent=b)
    for x, tx in ((-5, -1), (5, 1)):
        area((x, -4, 7), (tx * .3, .6, 2), .8, 520, '#ffe0b8')
    area((0, -8, 5), (0, 0, 2), 4, 300, '#d8fff2')
    camera((0, -10, 2.7), (0, 0, 2.35), 44, (0, .2, 2.3))


SCENES = {k.replace('_', '-'): v for k, v in dict(
    remitbridge_vs_monito=remitbridge_vs_monito, remitly_vs_western_union_mexico=remitly_vs_western_union_mexico, wise_vs_remitly=wise_vs_remitly,
    moneygram_vs_western_union=moneygram_vs_western_union, xoom_vs_remitly=xoom_vs_remitly, wise_vs_western_union=wise_vs_western_union,
    ria_vs_western_union=ria_vs_western_union, monito_alternatives=monito_alternatives, check_before_you_send=check_before_you_send,
    scan_your_receipt=scan_your_receipt, compare_on_whatsapp=compare_on_whatsapp, meet_remmy=meet_remmy, nobody_pays_us=nobody_pays_us,
    what_it_costs_in_a_year=what_it_costs_in_a_year, scam_check=scam_check, learn_with_games=learn_with_games, in_your_language=in_your_language, remittok=remittok).items()}

if __name__ == '__main__':
    main(SCENES, __file__)
