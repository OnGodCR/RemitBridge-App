"""One 3D scene for each blog post. README.md says how to render them."""
from kit import *

art = lambda name: os.path.join(ART, name)
PI = math.pi


def evening(seed=1, trees=26, far=14):
    dusk()
    stars(150, seed)
    hills(['#3f9a85', '#27705c', '#17513f'], seed, y=far, trees=trees)


def remitbridge_vs_monito():
    # Two halves of one stage, one color for each app.
    studio('#2f8f74', key=1250)
    for sx, c in ((-1, '#8fd0b8'), (1, '#9dbfe6')):
        sweep(c, 4.4, paint(c, 0), .02).scale = (.5, 1, 1)
        bpy.context.scene.collection.objects[-1].location.x = sx * 20
    for sx, name, a, b_ in ((-1, 'remitbridge', 'green', '#cfeadf'), (1, 'monito', '#33506b', '#d5e3f3')):
        x = sx * 2.35
        cyl(1.75, .3, paint(b_), (x, .3, .17), bevel=.06, seg=128)
        cyl(1.4, .3, paint(a), (x, .3, .45), bevel=.06, seg=128)
        phone(art(f'screen-{name}.png'), (x, .3, 2.42), (-.05, 0, -sx * .26), 1.05)
        # An arch behind each, and coins around the steps.
        tube([(x + math.cos(t) * 1.75, 1.5, 2.45 + math.sin(t) * 1.75) for t in (i / 24 * PI for i in range(25))], .16, paint(a))
        for q_ in (-1, 1):
            cyl(.16, 2.45, paint(a), (x + q_ * 1.75, 1.5, 1.24), bevel=0)
        stack(7, (x + sx * 1.5, -1.25, .02), 1, 1.15); stack(4, (x + sx * .8, -1.5, .02), 2, 1.15); stack(2, (x + sx * 2.2, -1.1, .02), 7, 1.15)
        ball(.34, paint(a, .8), (x - sx * 1.45, -1.05, .36)); ball(.2, paint('paper', .8), (x - sx * .95, -1.4, .22))
        plant((x + sx * 2.45, .9, .02), 1.35, sx + 4, 'paper')
    cyl(.62, .2, paint('paper'), (0, -.95, 1.2), (PI / 2, 0, 0), bevel=.06, seg=96)
    text('vs', .62, mat('ink', .35, coat=.6, bump=0), (0, -1.08, 1.24), depth=.03, bevel=.012)
    cyl(.07, .7, gold(), (0, -.92, .33)); cyl(.4, .07, gold(), (0, -.92, .05), bevel=.02)
    camera((0, -11.4, 3.0), (0, 0, 2.0), 46, (0, -.1, 2))


def bunting(a, b, z0, sag, seed=0):
    q = random.Random(seed)
    cs = ['pink', 'amber', 'green', 'blue', 'clay', 'mint2']
    n = 10
    pts = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z0 - sag * 4 * t * (1 - t)) for t in (i / 40 for i in range(41))]
    tube(pts, .01, mat('iron', .7, bump=0))
    for i in range(n):
        t = (i + .5) / n
        x, y, z = a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z0 - sag * 4 * t * (1 - t)
        w, h = .5, .42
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


def remitly_vs_western_union_mexico():
    # Late afternoon in a Mexican town.
    day('#b88a5c', ('#d8587c', '#ffd2b0'), '#ffe2c4', 3.2, .95, (.95, .15, -.75))
    ball(2.6, mat('#fff0c4', 1, bump=0, vary=0, glow=2.2), (6.5, 46, 9.5), seg=64)
    hills(['#c98a9a', '#9a6a8a'], 3, y=20)
    area((-4, -8, 6), (0, 0, 2), 4, 420, '#fff2e4')
    link(bpy.data.objects.new('sand', plane_mesh(9)), mat('#c99a5f', .95, bump=.5, scale=8, vary=.2), (0, 0, .01))
    pavement(-7, 7, -2.6, -.1, seed=2)
    house((-.75, 1.6, 0), 0, 1.0, '#f0b34f', 'clay', 'blue', True, 1)
    phone(art('screen-remitly.png'), (-3.35, -.9, 1.92), (-.05, 0, .3), 1.05)
    shop('Western Union', (3.25, .45, 0), -.16, .88, '#5d3a26', mat('#e98f7c', .95, bump=.5, scale=20), 'amber', 3, '#7a4a2c')
    bunting((-6, -1.1, 0), (0, -1.0, 0), 4.55, .3, 1); bunting((0, -1.0, 0), (6, -1.1, 0), 4.55, .3, 2)
    # The rest of the town climbs the hill behind, one painted front after another.
    box((44, 6, 2.2), mat('#c9a27a', .95, bump=.5, scale=10, vary=.15), (0, 8.4, 1.1), r=.05)
    for i, (x, y, k, c, sh) in enumerate(((-8.6, 7.4, 1.05, '#e58a9a', 'green'), (-4.4, 7.9, 1.1, '#f3c654', 'blue'), (-.5, 7.4, 1.05, '#4fb0a6', 'white'), (3.4, 7.9, 1.1, '#e77f94', 'green'), (7.4, 7.4, 1.05, '#8fa9dd', 'white'))):
        house((x, y, 2.2), (.12, .04, 0, -.05, -.12)[i], k, c, ('#8f5a45', 'clay')[i % 2], sh, False, i + 4)
    tree((-5.7, 1.4, 0), 1.35, 2); tree((6.0, 1.3, 0), 1.3, 5)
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
    studio('#f3e2bd', z=-.3, fill='#fff3dc')
    table(m=wood('#6d4229', .5))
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
    # A shelf of old account books behind.
    for i, (x, w, c, h) in enumerate(((-5.6, .5, 'green', 2.0), (-5.05, .42, 'clay', 1.75), (-4.55, .56, 'deep', 2.15), (5.6, .5, 'blue', 2.0), (5.08, .44, 'green', 1.7), (4.55, .5, 'clay', 2.1))):
        box((w, 1.2, h), mat(c, .6, bump=.2, scale=50), (x, 2.4, h / 2), (0, (.0, 0, .05, 0, 0, -.06)[i], 0), .04)
        for z in (.25, .32, h - .3):
            box((w + .01, .02, .03), gold(), (x, 1.79, z), (0, (.0, 0, .05, 0, 0, -.06)[i], 0), 0)
    mug((-4.1, .4, 0), 'paper', 1.2)
    book((1.5, 1.05, .24), 'green', (0, 2.3, 0), (0, 0, .1)); book((1.4, 1, .2), 'clay', (.05, 2.3, .24), (0, 0, -.08))
    spill(14, (0, -1.3, 0), .5, 4)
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
    # A street corner as a model on a table, seen from above.
    studio('#f2b8a0', key=1500, fill='#ffe4d6')
    outline(rounded(8.6, 5.6, .7, 20), .5, paint('paper'), (0, .2, .27), (0, 0, 0), bevel=.08)
    outline(rounded(8.3, 5.3, .6, 20), .1, mat('#7dbb68', .95, bump=.5, scale=9, vary=.2), (0, .2, .55), (0, 0, 0), bevel=.03)
    top = .61
    q = random.Random(4)
    grass((-3.95, 3.95, .9, 2.7), 1500, 2, .16)
    for o in bpy.context.scene.collection.objects:
        if o.name.startswith('g.') or o.name == 'g':
            o.location.z = top
    s_ = .56
    for i in range(14):
        for j in range(5):
            box((s_ - .03, s_ - .03, .08), mat(q.choice(['#cfc6b4', '#dad2c2', '#c3baa8']), .95, bump=.4, scale=14, vary=.1), (-3.64 + i * s_, -2.02 + j * s_, top + .02 + q.uniform(-.006, .006)), r=.02, seg=2)
    top += .06
    phone(art('screen-wise.png'), (-2.2, -.35, top + 1.72), (-.05, 0, .2), .95)
    cyl(1.05, .12, paint('#4d6b3a'), (-2.2, -.3, top + .05), bevel=.03, seg=96)
    shop('Western Union', (1.75, .45, top), -.1, .84, '#6b3a2a', brick('#c98a62'), 'amber', 6, '#7a3b2a')
    streetlamp((-3.7, .75, top - .05), .78, 5); tree((-.55, 1.75, top - .05), .95, 6); tree((-3.4, 2.0, top - .05), .85, 3); tree((3.75, 1.7, top - .05), .8, 9)
    cyl(.46, .16, paint('paper'), (-.52, -1.0, top + .72), (PI / 2 - .3, 0, 0), bevel=.05, seg=96)
    text('vs', .46, mat('#7a3b2a', .35, coat=.6, bump=0), (-.52, -1.09, top + .77), (PI / 2 - .3, 0, 0), depth=.03, bevel=.012)
    cyl(.05, .4, gold(), (-.52, -.95, top + .2)); cyl(.28, .06, gold(), (-.52, -.95, top + .03), bevel=.02)
    # A bench and a letter box.
    for i in range(3):
        box((.9, .08, .04), wood('#8f5c38'), (-.45, .35 + i * .1, top + .32), r=.01)
        box((.9, .03, .08), wood('#8f5c38'), (-.45, .62 + i * .02, top + .42 + i * .11), (-.2, 0, 0), .01)
    for x in (-.8, -.1):
        box((.04, .3, .3), mat('iron', .4, .7), (x, .45, top + .15), r=.01)
    box((.36, .32, .66), paint('green', .6), (3.65, -.55, top + .34), r=.1); box((.24, .02, .04), mat('ink', .5, bump=0), (3.65, -.72, top + .52), r=0)
    stack(5, (-3.4, -1.35, top), 1, .8); stack(3, (-2.95, -1.6, top), 2, .8); stack(6, (.55, -1.5, top), 3, .8); spill(7, (-1.2, -1.6, top), .25, 5, .8)
    for i in range(20):
        flower((q.uniform(-3.9, 3.9), q.uniform(1.2, 2.6), top - .06), q.choice(['pink', 'white', 'amber']), 1.2, i, .2)
    camera((0, -11.2, 6.6), (0, .1, 1.6), 49, (0, -.6, 2), 6)


def ria_vs_western_union():
    # Morning light over a meadow.
    day('#7fbf5c', ('#2f93cf', '#bfe8f7'), '#ffe7b0', 4.0, .85)
    hills(['#b9d99a', '#94c67a', '#74b160'], 8, y=16, trees=14)
    for i, (x, z, k) in enumerate(((-9, 9.4, 1.8), (6.5, 10.6, 2.2), (14, 8, 1.6), (-17, 11, 1.6))):
        cloud((x, 34, z), k, i)
    # One road, two ways, the same house at the end.
    grass((-7.5, 7.5, -4.2, 5), 5200, 3, .2, '#5da84a', avoid=[(-.7, .7, -5, -1.2)])
    house((0, 5.2, .0), 0, 1.15, seed=3)
    st = mat('#b3b8a6', .95, bump=.5, vary=.2)
    path([(0, -4.5), (0, -1.6)], .95, st, 1)
    path([(0, -1.6), (-1.7, -.2), (-2.3, 1.4), (-1.3, 3.0), (1.0, 3.5)], .8, st, 2)
    path([(0, -1.6), (1.9, -.2), (2.7, 1.4), (1.9, 3.0), (1.1, 3.6)], .8, st, 3)
    signpost(['Western Union', 'Ria'], (0, -1.2, 0), 1.35, ['cream', 'amber'])
    fence(-7, -2.9, 3.0); fence(2.9, 7, 3.0)
    for i, (x, y, s) in enumerate(((-4.6, 1.2, 1.4), (4.7, 1.0, 1.45), (-3.6, 4.6, 1.2), (3.8, 4.8, 1.2))):
        tree((x, y, 0), s, i + 1)
    q = random.Random(3)
    for i in range(130):
        sx = q.choice((-1, 1))
        flower((sx * q.uniform(.9, 5.5), q.uniform(-3.0, .6), 0), q.choice(['pink', 'white', 'amber', 'clay']), q.uniform(1.1, 1.7), i, .24)
    lantern_post = streetlamp((-2.6, -1.4, 0), .8); streetlamp((2.7, -1.5, 0), .8, side=-1)
    stack(5, (.75, -1.5, 0), 1, .9); stack(3, (.98, -1.95, 0), 2, .9)
    camera((0, -10.6, 2.9), (0, 0, 1.75), 40, (0, -1.2, 1.7))


def monito_alternatives():
    # Six ways in, one door for each.
    world('#ffffff', '#ffeede', .7)
    sites = [('World Bank', '#2c6f8f'), ('MoneyTransfers.com', '#b9583f'), ('RemitFinder', '#d9902f'), ('CompareRemit', '#7a5a9a'), ('Exiap', '#c96a7a'), ('RemitBridge', '#14705a')]
    wall = mat('#8fcab5', .9, bump=.12, scale=20, vary=.03)
    box((30, .3, 9), wall, (0, 1.2, 4.5), r=0)
    q = random.Random(3)
    for i in range(26):
        for j in range(9):
            box((.6, .6, .06), mat('#fbf5e8' if (i + j) % 2 else '#e9b8a4', .3, bump=.03, vary=.05, coat=.5), (-7.5 + i * .6, .8 - j * .6, -.03), r=.008, seg=2)
    box((30, .08, .34), paint('paper'), (0, 1.02, .17), r=.02)
    for i, (name, c) in enumerate(sites):
        x = (i - 2.5) * 1.72
        W, H = 1.12, 2.35
        for dx, w, z, h in ((-W / 2 - .09, .18, H / 2, H), (W / 2 + .09, .18, H / 2, H)):
            box((w, .2, h), paint('paper'), (x + dx, .98, z), r=.02)
        # An arch with a lit window over each door.
        outline([(math.cos(t) * (W / 2 + .18), math.sin(t) * (W / 2 + .18)) for t in (k / 32 * PI for k in range(33))], .2, paint('paper'), (x, .98, H), bevel=.02)
        outline([(math.cos(t) * W / 2 * .92, .05 + math.sin(t) * W / 2 * .88) for t in (k / 32 * PI for k in range(33))], .04, mat('#ffd08a', .6, bump=0, vary=0, glow=1.5), (x, .86, H), bevel=0)
        for t in (PI / 4, PI / 2, PI * .75):
            tube([(x, .83, H + .05), (x + math.cos(t) * W * .46, .83, H + math.sin(t) * W * .45)], .018, paint('paper'), smooth=False)
        box((W, .12, H), paint(c, .5), (x, .92, H / 2), r=.015)
        for sx in (-1, 1):
            for z, k in ((.52, .66), (1.5, .95)):
                box((W * .34, .06, k), paint(c, .5), (x + sx * W * .22, .86, z), r=.035)
        ball(.055, gold(), (x + W * .4, .79, 1.02), seg=24); cyl(.075, .02, gold(), (x + W * .4, .85, 1.02), (PI / 2, 0, 0), bevel=.005)
        # The name on a hanging board, and a mat to stand on.
        box((1.56, .07, .46), paint(c, .5), (x, .74, 3.36), r=.06)
        for sx in (-1, 1):
            tube([(x + sx * .6, .76, 3.56), (x + sx * .6, .9, 3.86)], .012, gold(), smooth=False)
            ball(.035, gold(), (x + sx * .6, .92, 3.87), seg=12)
        text(name, .29, mat('white', .5, bump=0, vary=0), (x, .69, 3.36), width=1.38, depth=.008, bevel=.003)
        box((1.0, .6, .05), mat(c, 1, bump=1, scale=60, vary=.15), (x, .1, .03), r=.02)
        if i % 2 == 0 and i < 5:
            plant((x + .86, .55, 0), .72, i + 2, 'clay' if i % 4 else 'stone')
        lamp((x, .1, 3.0), 10, '#ffdca8', .2)
    remmy((0, -1.0, .82), (0, .05, .12), .55, (.0, .04))
    area((-6, -7, 8), (0, 0, 1.5), 4, 900, '#fff0dc'); area((7, -6, 5), (0, 0, 2), 5, 300, '#dff1ff')
    camera((0, -10.4, 2.4), (0, 0, 1.88), 43, (0, .6, 2))


def check_before_you_send():
    studio('#a9dcc6', z=-.3)
    table('#c79a6b')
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
    text('30', .24, mat('ink', .5, bump=0), (0, -.17, -.24), depth=.004, bevel=0, parent=t)
    box((.03, .012, .34), mat('clay', .4, bump=0), (.0, -.18, .12), (0, 0, 0), .004, t)
    ball(.05, mat('ink', .4, bump=0), (0, -.18, 0), seg=16, parent=t)
    cyl(.09, .16, m, (0, 0, .62), parent=t); cyl(.13, .07, m, (0, 0, .72), parent=t)
    stack(7, (2.0, -.95, 0), 1, 1.15); stack(4, (2.72, -1.2, 0), 2, 1.15); stack(2, (3.4, -.95, 0), 3, 1.15); spill(10, (.9, -1.9, 0), .55, 5, 1.1)
    plant((-4.4, 1.5, 0), 1.7, 4); plant((4.7, 1.6, 0), 1.6, 5, 'stone')
    pencil((-1.9, -2.0, 0), (0, 0, .22))
    camera((0, -10.8, 3.2), (0, 0, 1.75), 46, (0, -.3, 1.9))


def scan_your_receipt():
    # Dark and quiet, so the light from the scan does the talking.
    world('#0d3b31', '#0a2c25', .55)
    sweep('#0f5a48', 6, paint('#0f5a48', .2))
    area((-4.5, -6, 7.5), (-1, 0, 2), 2.5, 620, '#fff0dc'); area((6, 1, 6), (1, 0, 2), 2, 520, '#8ff0d0'); area((-6, 3, 5), (-1, 0, 2), 2, 300, '#8ff0d0')
    lamp((-1.5, -1.4, 1.9), 40, '#6df0c6', .6)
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
    phone(art('app-scan.png'), (1.65, -.1, 2.0), (-.07, 0, -.2), 1.1)
    stack(8, (3.5, -.9, 0), 1, 1.15); stack(5, (4.15, -.5, 0), 2, 1.15); spill(12, (.2, -1.7, 0), .5, 5, 1.1)
    pencil((-3.6, -1.75, 0), (0, 0, .15), 'green')
    # Crumpled receipts.
    q = random.Random(2)
    for x, y, r in ((-3.1, -.75, .3), (3.0, 1.3, .36), (4.6, .6, .3)):
        b = ball(r, mat('paper', .9, bump=1, scale=9, vary=.05), (x, y, r * .85), seg=20)
        for v in b.data.vertices:
            v.co *= q.uniform(.78, 1.12)
        b.data.shade_flat()
    camera((0, -10.8, 3.0), (0, 0, 1.9), 46, (0, -.2, 2))


def compare_on_whatsapp():
    dusk('#3a3560', ('#2a2358', '#f08a7a'), .8)
    stars(130, 14)
    hills(['#8d5f8f', '#5d4680', '#3b2f63'], 14, y=14, trees=20)
    area((0, -6, 7), (0, 0, 2), 5, 260, '#ffd9c4')
    # A kitchen window sill at home: the chat stands on it, big as furniture.
    m = wood('#9a6a43')
    box((16, 7, .3), m, (0, -1.7, -.08), r=.05)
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
    moon((-7.5, 40, 14), 1.6)
    camera((0, -11.6, 2.9), (0, 0, 2.1), 44, (0, -.3, 2))


def meet_remmy():
    day('#79bd5a', ('#2f93cf', '#c4ebf8'), '#fff0cf', 3.8, .9)
    hills(['#a9dba0', '#86c97c', '#68b35f'], 9, y=15, trees=12)
    for i, (x, z, k) in enumerate(((-9.5, 10.5, 2.2), (8.5, 11.5, 2.4), (0, 13.5, 1.6), (18, 9.5, 1.8), (-19, 13, 1.8))):
        cloud((x, 34, z), k, i)
    grass((-7, 7, -3.4, 4), 4600, 6, .2, '#58a64a', avoid=[(-1.2, 1.2, -1.2, .8)])
    remmy((0, -.3, 2.05), (0, .06, .12), 1.45, (.02, .02))
    # Coming home, with lanterns either side and everyone's questions in the air.
    house((-5.2, 3.6, 0), .3, 1.15, seed=2); house((5.4, 4.2, 0), -.3, 1.05, '#e3c9a8', seed=4)
    for x, z, s, c, w in ((-3.25, 3.45, 1, 'paper', 'Is this fee fair?'), (3.2, 3.85, 1, 'mint2', 'Is it a scam?'), (3.3, 2.0, 1, 'amber', 'Which one?')):
        b = bubble(2.9 if len(w) > 11 else 2.3, .95, c, (x, .1, z), (0, 0, .16 if x < 0 else -.16), 1 if x < 0 else -1, .22, .24)
        text(w, .34, mat('ink', .5, bump=0, vary=0), (0, -.13, 0), depth=.012, bevel=.004, parent=b, width=2.5)
    q = random.Random(5)
    for i in range(150):
        x = q.uniform(-5.5, 5.5)
        flower((x, q.uniform(-2.6, 1.6), 0), q.choice(['pink', 'white', 'amber']), q.uniform(1.1, 1.7), i, .24)
    tree((-2.7, 3.5, 0), 1.3, 1); tree((2.7, 3.8, 0), 1.3, 7); pine((-6.6, 1, 0), 1.7, 2); pine((6.7, 1.1, 0), 1.7, 3)
    stack(4, (-1.7, -1.3, 0), 1, .9); stack(2, (1.75, -1.35, 0), 2, .9)
    area((-3, -7, 6), (0, 0, 2), 3, 520, '#ffe6c8')
    camera((0, -11.2, 2.5), (0, 0, 2.1), 44, (0, -1, 2.1))


def nobody_pays_us():
    studio('#f4c9bf', z=-.3, fill='#ffe9e2')
    table(m=paint('#fbf1e6'))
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
        coin((-3.3 + 5.3 * t, -1.95 + .5 * t, .33), (PI / 2, .3 * i, .12), .95)
    house((-3.6, 1.6, 0), .28, .8, seed=2)
    stack(6, (2.1, -.55, 0), 1, 1.05); stack(9, (4.3, -.75, 0), 3, 1.05); stack(3, (3.4, -1.25, 0), 4, 1.05)
    plant((5.2, 1.6, 0), 1.6, 3, 'stone')
    camera((0, -10, 3.1), (0, 0, 1.75), 46, (0, -.8, 1.6))


def what_it_costs_in_a_year():
    # Twelve tiles on three steps: a year of fees, growing by the month.
    studio('#f6c95f', key=1500, warm='#fff6e4', fill='#fff0c8')
    names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    cs = ['green', 'clay', 'blue', 'mid']
    for r in range(3):
        h = .34 + (2 - r) * .85
        box((8.5, 2.12 + (r == 2) * .2, h), paint('paper'), (0, 2.1 - r * 2.0 - (r == 2) * .1, h / 2), r=.09, seg=6)
    for i, name in enumerate(names):
        cx, r = i % 4, i // 4
        x, y = -3.0 + cx * 2.0, 2.1 - r * 2.0
        c, z = cs[(cx + r) % 4], (2 - r) * .85
        outline(rounded(1.82, 1.82, .22, 14), .14, paint(c, .08), (x, y, z + .42), (0, 0, 0), bevel=.05)
        text(name, .42, mat('paper', .4, bump=0, vary=0), (x, y - .62, z + .56), (0, 0, 0), depth=.02, bevel=.008)
        stack(i + 1, (x, y + .24, z + .54), i, 1.35)
    spill(9, (5.0, -2.2, 0), .35, 5, 1.0); stack(3, (5.3, -.9, 0), 4, 1.0); stack(4, (-5.2, -1.9, 0), 8, 1.0); spill(5, (-5.0, -2.8, 0), .2, 6, 1.0)
    pencil((-5.6, .4, 0), (0, 0, 1.2), 'green', 1.9)
    camera((0, -10.2, 8.6), (0, .3, 1.35), 46, (0, -.4, 1.2), 7)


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
    phone(art('app-scam-check.png'), (-2.55, -.7, 1.35), (-.1, .16, .3), .82)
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
    studio('#f7d27a', z=-.3, fill='#fff2cc')
    table(m=paint('#fdf6e8'))
    book((3.0, 2.0, .42), 'green', (-3.0, .9, 0), (0, 0, .1), 'RATES'); book((2.75, 1.9, .36), 'clay', (-2.95, .9, .42), (0, 0, -.06), 'FEES'); book((2.6, 1.8, .4), 'blue', (-3.05, .9, .78), (0, 0, .08), 'SENDING MONEY')
    phone(art('app-learn.png'), (.4, .5, 2.02), (-.08, 0, .05), 1.12)
    for i, (c, k) in enumerate(zip('LEARN', ['green', 'clay', 'amber', 'blue', 'green'])):
        block(c, k, (-1.35 + i * .87, -1.45 + .06 * math.sin(i * 2), 0), random.uniform(-.12, .12))
    # A trophy, puzzle pieces and a path of stepping stones with a flag, as in the Learn tab.
    m = mat('gold', .22, 1, .04, 40, .08)
    g = empty((-3.0, .8, 1.19))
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
    stack(4, (-2.35, -1.2, 0), 1, .95)
    plant((-5.1, 1.4, 0), 1.7, 3, 'stone'); plant((5.4, 2.0, 0), 1.7, 5)
    camera((0, -10, 3.4), (0, 0, 1.75), 46, (0, -.3, 1.6))


def in_your_language():
    # The whole world, out in space, with the app's five languages around it.
    world('#141c44', '#2f3f86', .8)
    stars(420, 5, z=(-24, 30))
    globe((0, .7, 2.65), 2.05, (.3, .12, math.radians(15)), '#2f86b8', '#6cc487')
    area((-6, -6, 8), (0, 0, 2.3), 3, 1500, '#fff0dc'); area((7, 3, 5), (0, 0, 2.3), 3, 900, '#9fb4ff'); area((3, -8, 1), (0, 0, 2), 5, 260, '#ffe4d0')
    for w, c, tc, loc, W_, sd, r in (('English', 'green', 'white', (-3.05, -.6, 3.65), 2.4, 1, .16), ('Español', 'clay', 'paper', (3.05, -.6, 3.75), 2.5, -1, -.16), ('Tagalog', 'amber', 'ink', (-3.2, -.8, 1.35), 2.45, 1, .2), ('Tiếng Việt', '#7a4f9e', 'paper', (3.15, -.8, 1.45), 2.75, -1, -.2)):
        b = bubble(W_, 1.0, c, loc, (0, 0, r), sd, .3, .3)
        text(w, .44, mat(tc, .4, bump=0, vary=0), (0, -.17, 0), depth=.025, bevel=.01, parent=b)
    b = bubble(2.0, 1.1, 'paper', (0, -2.0, 1.0), (-.05, 0, 0), -1, .3, .3)
    im = bpy.data.images.load(art('hindi.png'))
    k = im.size[0] / im.size[1]
    plate(.74 * k, .74, picture(art('hindi.png'), 0, .5, True), (0, -.178, 0), parent=b)
    plane((-1.75, -.9, 4.35), (.2, .5, -1.0), .5); plane((1.95, -1.4, 2.6), (.4, -.3, 1.2), .36, mat('amber', .8, bump=.1))
    moon((9.2, 30, 10.6), 1.3)
    camera((0, -11.2, 2.7), (0, 0, 2.3), 46, (0, -.6, 2.3))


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


def apps_to_check_us_to_india_rates():
    # A departures board at the airport. Everything but the route is still a question.
    studio('#8f7fc0', key=1050, warm='#ffe9d2', fill='#d9d2ff')
    rows, n, w, h = ('US TO INDIA', 'RATE      ?', 'FEE       ?', 'ARRIVES   ?'), 11, .56, .76
    bw, bh, z0 = n * w + .5, len(rows) * h + .55, 3.05
    box((bw + .3, .5, bh + .3), mat('#2a2347', .45, .2, .05, coat=.4), (0, .9, z0), r=.14, seg=6)
    box((bw, .1, bh), mat('#120f22', .7, bump=.05), (0, .63, z0), r=.06)
    tile, lit = mat('#262040', .5, bump=.05, vary=.05, coat=.2), mat('#ffc65c', .5, bump=0, vary=0, glow=.5)
    white, gap = mat('#fbf6ea', .5, bump=0, vary=0, glow=.25), mat('#0a0814', .8, bump=0)
    for r, row in enumerate(rows):
        for c in range(n):
            x, z = (c - (n - 1) / 2) * w, z0 + ((len(rows) - 1) / 2 - r) * h
            box((w - .06, .08, h - .09), tile, (x, .56, z), r=.04)
            if row[c] != ' ':
                text(row[c], .58, lit if r == 0 or row[c] == '?' else white, (x, .512, z), depth=.004, bevel=0, w=700)
            box((w - .06, .012, .016), gap, (x, .505, z), r=0)
    for x in (-2.6, 2.6):
        cyl(.05, 4, mat('iron', .4, .6, 0), (x, .9, 6.7), bevel=0)
    # The traveler's things: a suitcase, a phone resting on it, and the money to send.
    g = empty((4.35, -.7, 0), (0, 0, -.32))
    box((1.75, .85, 2.3), paint('clay', .06), (0, 0, 1.32), r=.2, seg=8, parent=g)
    for i in range(5):
        box((.05, .87, 2.0), paint('#a34a33', .04), (-.6 + i * .3, 0, 1.32), r=.02, parent=g)
    for x in (-.62, .62):
        ball(.14, mat('iron', .4, bump=0), (x, 0, .14), parent=g); cyl(.035, .9, mat('stone', .3, .9, 0), (x * .6, .2, 2.85), bevel=0, parent=g)
    box((.95, .1, .12), mat('iron', .4, bump=0), (0, .2, 3.3), r=.05, parent=g)
    phone(art('screen-remitbridge.png'), (-4.3, -.75, 1.86), (-.12, 0, .3), 1.02)
    cyl(1.05, .1, paint('paper'), (-4.3, -.6, .05), bevel=.04, seg=96)
    for i, (x, y, k) in enumerate(((-2.7, -1.5, 5), (-2.15, -1.75, 3), (2.75, -1.6, 6), (2.2, -1.85, 2))):
        stack(k, (x, y, .02), i, 1.1)
    spill(8, (0, -1.9, 0), .55, 5, 1.05)
    camera((0, -13.1, 3.0), (0, 0, 2.4), 45, (0, .3, 2.6))


def apps_to_check_us_to_mexico_rates():
    # A round of loteria, Mexico's picture bingo, played with what you need to compare a transfer.
    # The pictures are our own, not the ones on the cards people know.
    studio('#c8375a', key=1250, warm='#ffe6cc', fill='#ffd0d6')
    names = (('1', 'EL TELÉFONO', '#8fd0c6'), ('2', 'LA BALANZA', '#f6c95f'), ('3', 'EL PESO', '#7fb2e0'), ('4', 'LA CAMPANA', '#f2a17f'), ('5', 'EL MUNDO', '#b7d48a'))
    W, H = 2.12, 3.5
    spots = ((-4.7, .15, .2), (-2.36, .55, .1), (0, .7, 0), (2.36, .55, -.1), (4.7, .15, -.2))
    slots = []
    for (no, name, sky), (x, y, r) in zip(names, spots):
        g = empty((x, y, .06), (-.2, 0, r))
        outline(rounded(W, H, .14, 12), .07, paint('paper', .3), (0, 0, H / 2), bevel=.018, parent=g)
        outline(rounded(W - .19, H - .19, .08, 10), .02, mat('#1d2f3a', .6, bump=0), (0, -.048, H / 2), bevel=.001, parent=g)
        outline(rounded(W - .235, H - .235, .07, 10), .02, paint('paper', .3), (0, -.055, H / 2), bevel=.001, parent=g)
        outline(rounded(W - .42, H - .98, .06, 10), .014, mat(sky, .7, bump=.05), (0, -.068, H / 2 + .16), bevel=.002, parent=g)
        ink = mat('#1d2f3a', .6, bump=0, vary=0)
        text(no, .27, ink, (-W / 2 + .38, -.08, H - .47), depth=.004, bevel=0, parent=g)
        text(name, .245, ink, (0, -.068, .4), depth=.004, bevel=0, parent=g)
        slots.append(g)
    a, b, c, d, e = slots
    phone(art('compare-mx.png'), (0, -.24, 1.92), (0, 0, .12), .6).parent = a
    # The scales: a post, a beam, and two level pans, because nobody has won yet.
    brass = mat('gold', .25, 1, .05, 40, .1)
    cyl(.32, .08, brass, (0, -.4, 1.0), bevel=.03, parent=b); cyl(.035, 1.55, brass, (0, -.4, 1.8), bevel=0, parent=b)
    ball(.085, brass, (0, -.4, 2.62), parent=b); tube([(-.62, -.4, 2.42), (0, -.4, 2.52), (.62, -.4, 2.42)], .032, brass, parent=b)
    for x in (-.62, .62):
        for k in (-1, 0, 1):
            tube([(x, -.4, 2.42), (x + k * .27, -.4 - (.2 if k == 0 else 0), 1.62)], .008, brass, smooth=False, parent=b)
        cyl(.2, .07, brass, (x, -.4, 1.58), r2=.32, bevel=.02, parent=b)
        stack(3, (x, -.4, 1.62), 3, .55, parent=b)
    coin((0, -.3, 1.98), (PI / 2, 0, .14), 2.15, parent=c)
    # The bell, for a rate alert.
    prof = [(.0, 1.12), (.16, 1.1), (.3, .98), (.36, .7), (.42, .36), (.58, .12), (.62, .0)]
    n, vs, fs = 64, [], []
    for r, z in prof:
        vs += [(math.cos(i / n * TAU) * r, math.sin(i / n * TAU) * r, z) for i in range(n)]
    for j in range(len(prof) - 1):
        fs += [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new('bell'); me.from_pydata(vs, [], fs)
    for q in me.polygons:
        q.use_smooth = True
    bell = link(bpy.data.objects.new('bell', me), brass, (0, -.5, 1.42), (.05, .2, 0), 1.08, d)
    bell.modifiers.new('s', 'SOLIDIFY').thickness = .05
    sub = bell.modifiers.new('u', 'SUBSURF'); sub.levels = sub.render_levels = 2
    ball(.13, brass, (-.02, -.52, 1.36), parent=d); ball(.09, brass, (.25, -.5, 2.68), parent=d)
    globe((0, -.5, 1.98), .68, (-.05, 0, math.radians(188)), '#2f86b8', '#6cc487').parent = e
    # Beans mark the squares, and the coins are what's at stake.
    q = random.Random(4)
    bean = [mat(k, .3, bump=.05, vary=.2, coat=.7) for k in ('#6b2d1f', '#8a4a2a', '#3d2320', '#e9d3ae')]
    for i in range(46):
        x, y = q.uniform(-5.2, 5.2), q.uniform(-2.35, -1.25)
        ball(.115, bean[i % 4], (x, y, .085), (1.5, .95, .75), (0, 0, q.uniform(0, 6)), seg=24)
    stack(5, (-3.4, -1.55, 0), 1, 1.1); stack(3, (-2.75, -1.75, 0), 2, 1.1); stack(6, (3.3, -1.5, 0), 5, 1.1); spill(6, (.1, -1.8, 0), .45, 6, 1.05)
    camera((0, -12.6, 4.2), (0, 0, 1.62), 45, (0, -.2, 1.8), 6)


def apps_to_check_us_to_the_philippines_rates():
    # A balikbayan box, half packed: what families send home besides money.
    studio('#2f9fc4', key=1250, warm='#fff0d6', fill='#d2f0fb')
    kraft, inner = mat('#c79a63', .92, bump=.35, scale=26, vary=.1), mat('#b0834f', .95, bump=.3, scale=26, vary=.1)
    W, D, H, T = 5.0, 2.9, 2.25, .07
    g = empty((0, .7, 0), (0, 0, .1))
    box((W, D, T), inner, (0, 0, T / 2), r=.01, parent=g)
    for y in (-D / 2, D / 2):
        box((W, T, H), kraft, (0, y, H / 2), r=.015, parent=g)
    for x in (-W / 2, W / 2):
        box((T, D, H), kraft, (x, 0, H / 2), r=.015, parent=g)
    for x, r in ((-W / 2, -.62), (W / 2, .62)):
        f = empty((x, 0, H), (0, r, 0), parent=g)
        box((1.15, D, T), kraft, (math.copysign(.575, x), 0, 0), r=.015, parent=f)
    f = empty((0, D / 2, H), (-.3, 0, 0), parent=g); box((W, T, 1.1), inner, (0, 0, .55), r=.015, parent=f)
    # The label. Everything but the route is still a question.
    ink = mat('#17303a', .7, bump=0, vary=0)
    lab = empty((-1.0, -D / 2 - .05, 1.2), parent=g)
    outline(rounded(2.55, 1.5, .06, 8), .02, mat('white', .7, bump=.05), (0, 0, 0), bevel=.004, parent=lab)
    box((2.55, .04, .36), mat('#d84a3a', .6, bump=0), (0, -.004, .55), r=.004, parent=lab)
    text('US TO PHILIPPINES', .225, mat('white', .5, bump=0, vary=0), (0, -.027, .545), depth=.003, bevel=0, parent=lab)
    for i, t in enumerate(('Rate', 'Fee', 'Arrives')):
        z = .2 - i * .32
        text(t, .24, ink, (-1.08, -.014, z), depth=.003, bevel=0, align='LEFT', parent=lab)
        text('?', .27, mat('#d84a3a', .5, bump=0, vary=0), (.98, -.014, z), depth=.003, bevel=0, parent=lab)
        box((1.0, .004, .014), mat('#9db2b8', .6, bump=0), (.32, -.013, z - .05), r=0, parent=lab)
    # Two strips of tape and a sticker that says which way is up.
    box((.34, .012, 1.0), mat('#e9c98f', .25, bump=.03, coat=.6), (1.0, -D / 2 - .042, .5), r=.004, parent=g)
    for x in (1.62, 2.0):
        outline([(-.05, -.3), (.05, -.3), (.05, .08), (.15, .08), (0, .3), (-.15, .08), (-.05, .08)], .01, ink, (x, -D / 2 - .045, 1.0), bevel=.001, parent=g)
    # What's inside, standing up out of the box.
    box((W - .2, D - .2, 1.7), inner, (0, 0, .9), r=.02, parent=g)
    tin = mat('#d9dee0', .25, .9, .03)
    for x, y, c, z in ((-1.95, -.75, '#d8433a', 2.4), (-1.3, -1.0, '#2e7d5a', 2.25), (-1.95, .15, '#e8b13a', 2.75)):
        cyl(.33, .85, mat(c, .4, bump=.02, coat=.5), (x, y, z), bevel=.01, parent=g); cyl(.34, .05, tin, (x, y, z + .43), bevel=.015, parent=g); cyl(.335, .2, mat('paper', .5, bump=0), (x, y, z + .02), bevel=0, parent=g)
    # A folded towel or three, a teddy bear, and a jar of coffee.
    for i, c in enumerate(('#f08c7a', '#f7d77a', '#7cc7b2')):
        box((1.35, 1.0, .26), mat(c, .98, bump=1.1, scale=70, vary=.14, sheen=.6), (1.7, -.7, 1.95 + i * .25), (0, 0, .05 * (i - 1)), r=.12, seg=8, parent=g)
    fur = mat('#a86f42', 1, bump=1.3, scale=55, vary=.2, sheen=.8)
    t = empty((1.65, .35, 2.75), (0, 0, -.2), 1.15, g)
    ball(.55, fur, (0, 0, .1), (1, .9, 1), parent=t); ball(.44, fur, (0, -.05, .82), parent=t)
    for x in (-.32, .32):
        ball(.15, fur, (x, 0, 1.18), (1, .6, 1), parent=t); ball(.05, mat('#1a1512', .15, bump=0, coat=1), (x * .5, -.45, .9), seg=20, parent=t)
        ball(.2, fur, (x * 1.65, -.2, .25), (.8, .8, 1.3), (0, x * 2, 0), parent=t)
    ball(.19, mat('#d9b48a', 1, bump=1, scale=55), (0, -.4, .74), (1, .7, .8), parent=t); ball(.06, mat('#1a1512', .2, bump=0, coat=1), (0, -.55, .82), (1.2, .7, .8), seg=20, parent=t)
    jar = empty((-1.05, .4, 2.75), parent=g)
    cyl(.42, 1.0, mat('#4a2a1a', .35, bump=.4, scale=60, coat=1), (0, 0, 0), bevel=.08, parent=jar); cyl(.36, .2, mat('#d8433a', .4, bump=.02, coat=.4), (0, 0, .6), bevel=.03, parent=jar)
    # The phone rides in the middle, and the money waits by the box.
    p = phone(art('compare-ph.png'), (.2, -.6, 3.15), (-.1, 0, -.04), .98); p.parent = g
    stack(8, (-3.9, -1.2, 0), 2, 1.15); stack(4, (-3.25, -1.65, 0), 3, 1.15); spill(8, (-2.2, -2.0, 0), .4, 4, 1.05); stack(6, (3.6, -1.35, 0), 6, 1.15); spill(5, (2.6, -1.95, 0), .35, 8, 1.05)
    # A parol, the star lantern, at the side.
    star = empty((4.55, .9, 3.6), (0, .0, -.25), 1.0)
    cs = ('#e4483d', '#f4c23c', '#37a871', '#e86aa0', '#3f8fd6')
    pts = [(math.cos(PI / 2 + i * PI / 5) * (1.15 if i % 2 == 0 else .48), math.sin(PI / 2 + i * PI / 5) * (1.15 if i % 2 == 0 else .48)) for i in range(10)]
    for i in range(5):
        k = 2 * i
        outline([(0, 0), pts[k - 1], pts[k], pts[k + 1]], .16, mat(cs[i], .4, bump=.05, vary=.05, glow=.35, coat=.4), (0, 0, 0), bevel=.03, parent=star)
    for i in range(10):
        u, v = pts[i], pts[(i + 1) % 10]
        tube([(u[0], -.1, u[1]), (v[0], -.1, v[1])], .03, gold(), smooth=False, parent=star)
    tube([(math.cos(i / 48 * TAU) * 1.2, 0, math.sin(i / 48 * TAU) * 1.2) for i in range(49)], .035, gold(), parent=star)
    for x in (-.55, .55):
        for j in range(9):
            tube([(x + (j - 4) * .025, 0, -1.05), (x + (j - 4) * .05, .02 * (j % 3), -1.8)], .012, mat(cs[j % 5], .8, bump=0), smooth=False, parent=star)
    tube([(0, 0, 1.15), (0, 0, 5)], .012, mat('iron', .5), smooth=False, parent=star)
    camera((0, -13.4, 4.3), (0, 0, 2.2), 47, (0, -.6, 2.6), 6)


SCENES = {k.replace('_', '-'): v for k, v in dict(
    remitbridge_vs_monito=remitbridge_vs_monito, remitly_vs_western_union_mexico=remitly_vs_western_union_mexico, wise_vs_remitly=wise_vs_remitly,
    moneygram_vs_western_union=moneygram_vs_western_union, xoom_vs_remitly=xoom_vs_remitly, wise_vs_western_union=wise_vs_western_union,
    ria_vs_western_union=ria_vs_western_union, monito_alternatives=monito_alternatives, check_before_you_send=check_before_you_send,
    scan_your_receipt=scan_your_receipt, compare_on_whatsapp=compare_on_whatsapp, meet_remmy=meet_remmy, nobody_pays_us=nobody_pays_us,
    what_it_costs_in_a_year=what_it_costs_in_a_year, scam_check=scam_check, learn_with_games=learn_with_games, in_your_language=in_your_language, remittok=remittok,
    apps_to_check_us_to_india_rates=apps_to_check_us_to_india_rates,
    apps_to_check_us_to_mexico_rates=apps_to_check_us_to_mexico_rates, apps_to_check_us_to_the_philippines_rates=apps_to_check_us_to_the_philippines_rates).items()}

from scenes_searches import SEARCHES  # noqa: E402

SCENES.update(SEARCHES)

if __name__ == '__main__':
    main(SCENES, __file__)
