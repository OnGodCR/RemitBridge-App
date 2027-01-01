"""Scenes for the posts picked from real searches (January 2027). scenes.py renders them with the rest."""
from kit import *

art = lambda name: os.path.join(ART, name)
PI = math.pi
ink = lambda: mat('#1d2624', .6, bump=0, vary=0)


def best_apps_to_compare_money_transfer_rates():
    # A running track, before the gun. The lanes are in alphabetical order, because nobody has won.
    day(None, ('#4a9fe0', '#e4f3fb'), '#fff2d8', 3.4, .9, (.8, .12, -.5))
    clay = mat('#c9543a', .95, bump=.35, scale=90, vary=.1)
    line = mat('white', .8, bump=.1, vary=.03)
    names = ('compareremit', 'monito', 'panrate', 'remitbridge', 'remitfinder', 'remitrate', 'remitto')
    n, w = len(names), 1.62
    box((n * w + .6, 40, .2), clay, (0, 4, -.1), r=0)
    link(bpy.data.objects.new('ground', plane_mesh(60)), mat('#58a84e', .95, bump=.4, scale=5, vary=.2), (0, 0, -.08))
    for i in range(n + 1):
        box((.07, 40, .012), line, ((i - n / 2) * w, 4, .004), r=0)
    box((n * w, .1, .014), line, (0, .55, .006), r=0)
    for i, name in enumerate(names):
        x = (i - (n - 1) / 2) * w
        phone(art(f'screen-{name}.png'), (x, 1.1, 1.62), (-.06, 0, 0), .8)
        text(str(i + 1), .95, line, (x, -1.0, .01), (0, 0, 0), depth=.004, bevel=0, w=800)
        # A starting block behind each one.
        box((.5, .7, .07), mat('#39424a', .4, .7, .05), (x, 1.5, .05), r=.02)
        box((.44, .09, .5), paint('amber'), (x, 1.5, .3), (.5, 0, 0), r=.03)
    # Coins are the prize, waiting on the grass.
    for sx in (-1, 1):
        stack(6, (sx * 6.55, -.6, 0), 2, 1.2); stack(3, (sx * 7.1, -.9, 0), 4, 1.2)
        for j in range(3):
            g = empty((sx * (6.5 + j * .1), 1.3 + j * 2.4, 0))
            cyl(.26, .62, paint('#f08a2c'), (0, 0, .35), r2=.05, bevel=.01, parent=g); cyl(.19, .13, mat('white', .6, bump=0), (0, 0, .36), r2=.145, bevel=0, parent=g)
            box((.62, .62, .06), paint('#f08a2c'), (0, 0, .03), r=.03, parent=g)
    # The stand, with flags along the top.
    seats = ('#2f7fc0', '#f0b53c', '#e9e4d6', '#2f9a72')
    for r in range(6):
        y, z = 15 + r * 1.0, .35 + r * .55
        box((26, 1.0, z * 2), mat('#d8d4c8', .9, bump=.1), (0, y, 0), r=.02)
        q = random.Random(r)
        for k in range(34):
            box((.5, .1, .44), mat(seats[(k // 6 + r // 2) % 4], .5, bump=0, vary=.05), ((k - 16.5) * .74, y + .25, z + .25), (-.12, 0, 0), r=.05)
    for k in range(9):
        x = (k - 4) * 3.0
        cyl(.04, 2.4, mat('white', .5), (x, 21, 4.9), bevel=0)
        c = ('#e2543f', '#f0b53c', '#2f7fc0', '#2f9a72')[k % 4]
        plate(1.2, .7, mat(c, .8, bump=0, vary=.04), (x + .6, 21, 5.7), bend=lambda u, v, k=k: math.sin(u * 6 + k) * .1, nx=24, ny=2)
    for i, (x, z, s) in enumerate(((-9, 11, 1.7), (-2.5, 12.6, 1.3), (6.5, 11.2, 1.9), (13, 12.8, 1.2))):
        cloud((x, 32, z), s, i)
    for sx in (-1, 1):
        for j in range(3):
            tree((sx * (10.2 + j * 1.9), 9 + j * 2.5, 0), 1.3, j + 3)
    camera((0, -11.6, 4.0), (0, 1.5, 1.6), 41, (0, 1.0, 1.7), 7)


def best_exchange_rate_for_us_dollars():
    # A vending machine for currencies. The price of each is still a question.
    studio('#f3e7cf', key=1350, warm='#fff3e0', fill='#ffe9d6')
    red, dark, chrome = paint('#c8302c', .8), mat('#1c1414', .6, bump=0), mat('#d9dcd9', .18, 1, .02)
    g = empty((-.35, .4, 0), (0, 0, .2))
    box((4.7, 2.3, 5.5), red, (0, 0, 2.95), r=.32, seg=10, parent=g)
    for x in (-1.9, 1.9):
        for y in (-.7, .7):
            cyl(.16, .24, dark, (x, y, .12), parent=g)
    F = -1.15
    # The sign across the top.
    box((4.1, .12, .74), mat('#fff3d9', .5, bump=0, vary=0, glow=.55), (0, F - .02, 5.14), r=.1, parent=g)
    text('BEST RATE ?', .46, mat('#c8302c', .5, bump=0, vary=0), (0, F - .1, 5.14), depth=.012, bevel=.004, w=800, parent=g)
    # The window, a lit box with shelves set into the front.
    wx, wz, ww, wh = -.62, 3.05, 2.95, 3.1
    box((ww + .22, .1, wh + .22), chrome, (wx, F - .02, wz), r=.08, parent=g)
    box((ww, .06, wh), mat('#fff0d6', .8, bump=0, vary=.02, glow=.35), (wx, F - .06, wz), r=.03, parent=g)
    signs = ('₹', '₱', '₫', '€', '£', '¥', '₦', '$', '₹')
    cs = ('#f2b84b', '#63b5a0', '#e98a73')
    for r in range(3):
        z = wz + 1.0 - r * 1.0
        box((ww - .06, .42, .06), chrome, (wx, F - .26, z - .44), r=.015, parent=g)
        for c in range(3):
            x = wx + (c - 1) * .94
            for k in range(3):
                coin((x, F - .17 - k * .09 + .06, z - .05), (PI / 2, 0, 0), 1.16, signs[r * 3 + c], g)
            text(signs[r * 3 + c], .5, mat('#6b3d0c', .5, bump=0, vary=0), (x, F - .345, z - .05), depth=.004, bevel=0, w=800, parent=g)
            box((.56, .03, .17), mat(cs[r], .5, bump=0, vary=0), (x, F - .48, z - .44), r=.02, parent=g)
            text('?', .17, mat('white', .5, bump=0, vary=0), (x, F - .5, z - .44), depth=.003, bevel=0, parent=g)
    box((ww, .02, wh), glass(), (wx, F - .52, wz), r=0, parent=g)
    for x in (wx - ww / 2 - .05, wx + ww / 2 + .05):
        box((.1, .5, wh + .22), chrome, (x, F - .28, wz), r=.03, parent=g)
    for z in (wz - wh / 2 - .05, wz + wh / 2 + .05):
        box((ww + .22, .5, .1), chrome, (wx, F - .28, z), r=.03, parent=g)
    # Keys, a slot for the dollars, and a note going in.
    px = 1.62
    box((.98, .1, 3.3), mat('#8f1f1d', .4, bump=0, coat=.5), (px, F - .02, 3.05), r=.1, parent=g)
    box((.76, .06, .44), mat('#10201c', .3, bump=0, coat=.8), (px, F - .09, 4.3), r=.05, parent=g)
    text('$1 = ?', .2, mat('#8df0c0', .5, bump=0, vary=0, glow=2.2), (px, F - .125, 4.3), depth=.002, bevel=0, parent=g)
    for i in range(12):
        box((.19, .09, .19), paint('#fbf1dc', .6), (px + (i % 3 - 1) * .26, F - .1, 3.82 - i // 3 * .26), r=.05, parent=g)
    box((.78, .12, .16), chrome, (px, F - .1, 2.55), r=.04, parent=g)
    box((.62, .06, .05), dark, (px, F - .17, 2.55), r=.01, parent=g)
    note = plate(.56, 1.1, mat('#8cbf9b', .8, bump=.15, scale=60, vary=.06), (px, F - .58, 2.42), (1.25, 0, 0), bend=lambda u, v: -.12 * (1 - v) ** 2, nx=2, ny=16, parent=g)
    note.modifiers.new('s', 'SOLIDIFY').thickness = .012
    text('$', .42, mat('#2c6b47', .8, bump=0, vary=0), (px, F - .66, 2.42), (.32, 0, 0), depth=.003, bevel=0, parent=g)
    # The tray, with coins already in it.
    box((3.1, .1, .78), chrome, (wx, F - .03, .82), r=.08, parent=g)
    box((2.86, .08, .56), dark, (wx, F - .07, .82), r=.06, parent=g)
    for i, s in enumerate(('₹', '₱', '€', '₫', '£')):
        h = empty((wx - 1.14 + i * .57, F - .24 - (i % 2) * .05, .76), (-.25, .1 * (i - 2), 0), parent=g)
        coin((0, 0, 0), (PI / 2, 0, 0), .98, s, h); text(s, .42, mat('#6b3d0c', .5, bump=0, vary=0), (0, -.045, 0), depth=.004, bevel=0, w=800, parent=h)
    # What came out, a phone to check it with, and a plant for company.
    for i, (x, y, k, s) in enumerate(((-4.1, -1.4, 7, '₹'), (-3.45, -1.8, 4, '₱'), (-4.6, -1.95, 2, '€'), (4.75, -1.75, 5, '₫'), (5.35, -1.2, 8, '£'))):
        stack(k, (x, y, 0), i, 1.15, s)
    for s, c, sd in (('₹', (-2.3, -2.5, 0), 4), ('₱', (1.5, -2.6, 0), 7), ('€', (3.5, -2.5, 0), 2)):
        spill(4, c, .4, sd, 1.1, s)
    phone(art('screen-remitbridge.png'), (3.75, -.35, 1.83), (-.1, 0, -.3), 1.02)
    plant((-4.5, .9, 0), 2.1, 6, '#c8302c')
    camera((0, -13.2, 3.5), (-.1, 0, 2.62), 46, (0, -.9, 2.8), 7)


def is_western_unions_exchange_rate_good():
    # Two piles of coins against a wooden ruler. The gap at the top is what the rate takes.
    studio('#9aa544', key=1350, warm='#fff4d6', fill='#f0f4c8')
    ruler, tick = wood('#d9ad6d', 1.3), mat('#3a2a18', .7, bump=0, vary=0)
    g = empty((0, 1.0, 0))
    box((1.0, .16, 5.6), ruler, (0, 0, 2.95), r=.04, parent=g)
    box((2.0, .9, .18), wood('#8f6234', 1.2), (0, 0, .09), r=.05, parent=g)
    for i in range(51):
        z, big = .3 + i * .1, i % 10 == 0
        L = .5 if big else .34 if i % 5 == 0 else .2
        box((L, .012, .018 if big else .012), tick, (.48 - L / 2, -.085, z), r=0, parent=g)
        if big and i:
            text(str(i), .26, tick, (-.2, -.086, z), depth=.003, bevel=0, parent=g)
    S, h = 2.7, .072 * 2.7
    hi, lo = 24, 22   # a small gap: more would say something about the company on the phone
    for x, n, sd in ((-2.15, hi, 1), (2.15, lo, 2)):
        cyl(1.15, .16, paint('paper'), (x, .55, .08), bevel=.05, seg=96)
        stack(n, (x, .55, .16), sd, S)
    zt, zl = .16 + hi * h, .16 + lo * h
    brass, red = gold(), paint('#d8432f', .6)
    # A brass line across at the full height, and the gap under it.
    cyl(.03, 6.9, brass, (0, .55, zt + .06), (0, PI / 2, 0), bevel=0)
    for x in (-3.45, 3.45):
        ball(.075, brass, (x, .55, zt + .06), seg=24)
    for z in (zt - .02, zl + .07):
        box((.34, .07, .05), red, (3.22, .4, z), r=.015)
    box((.055, .07, zt - zl - .05), red, (3.37, .4, (zt + zl) / 2 + .02), r=.015)
    for i in range(7):
        box((.18, .05, .035), red, (1.35 + i * .28, .3, zt + .0), r=.01)
    t = empty((4.42, .25, (zt + zl) / 2 + .03), (0, 0, -.16))
    box((1.72, .07, .58), red, (0, 0, 0), r=.07, parent=t)
    text('The gap', .33, mat('white', .5, bump=0, vary=0), (0, -.045, 0), depth=.006, bevel=.002, parent=t)
    # Little signs at the foot of each pile.
    for x, a in ((-2.15, 'Mid-market rate'), (2.15, 'Your rate')):
        s = empty((x, -.95, .0), (-.22, 0, 0))
        box((2.35, .07, .6), mat('#23302a', .7, bump=.05), (0, 0, .33), r=.05, parent=s)
        text(a, .27, mat('paper', .6, bump=0, vary=0), (0, -.042, .33), depth=.004, bevel=0, width=2.05, parent=s)
    p = phone(art('screen-western-union.png'), (-4.95, -.3, 1.83), (-.1, 0, .28), 1.02)
    # A tape measure, and a pencil.
    m = empty((4.85, -1.15, 0), (0, 0, -.35))
    box((1.25, .62, 1.2), paint('#f2c230', .7), (0, 0, .62), r=.22, seg=8, parent=m)
    cyl(.36, .05, mat('#23302a', .5, bump=0), (0, -.32, .66), (PI / 2, 0, 0), parent=m)
    box((1.9, .42, .02), mat('#f7e07a', .5, bump=0, vary=.03), (-1.5, 0, .05), r=0, parent=m)
    for i in range(18):
        box((.014, .3 if i % 4 == 0 else .17, .004), tick, (-.62 - i * .1, -.06 - (.0 if i % 4 == 0 else .065), .063), r=0, parent=m)
    box((.05, .46, .17), mat('#c9ccc4', .25, 1), (-2.47, 0, .05), r=.01, parent=m)
    pencil((-3.5, -2.1, 0), (0, 0, .1), 'clay', 1.7); spill(7, (.2, -1.9, 0), .5, 9, 1.05)
    camera((0, -13.9, 4.0), (0, 0, 2.5), 45, (0, .2, 2.6), 7)


def pig(loc, rot=0, s=1.0, color='#f08fa0', parent=None):
    """A china piggy bank facing -Y and a little to one side."""
    g = empty(loc, (0, 0, rot), s, parent)
    m, deep = mat(color, .16, bump=0, vary=.02, coat=1), mat('#5a1f2c', .5, bump=0, vary=0)
    ball(1, m, (0, .25, 1.18), (1, 1.18, .92), seg=72, parent=g)
    ball(.62, m, (0, -.72, 1.34), (1, .8, .92), seg=64, parent=g)
    cyl(.3, .34, m, (0, -1.28, 1.24), (PI / 2, 0, 0), r2=.27, bevel=.07, parent=g)
    for x in (-.1, .1):
        ball(.052, deep, (x, -1.45, 1.25), (1, .4, 1.35), seg=20, parent=g)
    for sx in (-1, 1):
        ball(.075, mat('#1a1214', .12, bump=0, coat=1), (sx * .27, -1.17, 1.56), seg=24, parent=g)
        ball(.022, mat('white', .2, bump=0, glow=1), (sx * .27 - .02, -1.24, 1.59), seg=12, parent=g)
        ball(.24, m, (sx * .42, -.6, 1.86), (.75, .32, 1.1), (.35, sx * .45, 0), seg=32, parent=g)
        ball(.15, mat('#e56a80', .4, bump=0, vary=0, coat=.6), (sx * .425, -.665, 1.85), (.72, .25, 1.05), (.35, sx * .45, 0), seg=24, parent=g)
        for y in (-.38, .85):
            cyl(.25, .55, m, (sx * .5, y, .27), r2=.3, bevel=.06, parent=g)
    tube([(.0, 1.38, 1.3), (.12, 1.55, 1.42), (-.06, 1.62, 1.55), (-.12, 1.58, 1.38), (.06, 1.66, 1.32)], .045, m, parent=g)
    box((.1, .62, .05), deep, (0, .2, 2.095), r=.02, parent=g)
    return g


def cheapest_way_to_send_money_abroad():
    # The same dollars, three ways. The pig gets fatter as less is taken out on the way.
    studio('#f7b7c3', key=1350, warm='#fff0e6', fill='#ffdbe6')
    for x, y, s, c, name, n, sd in ((-4.05, .2, 1.0, '#7fc4b4', 'Bank wire', 3, 1), (-.55, .1, 1.2, '#f6c65a', 'Cash', 6, 4), (3.4, 0, 1.4, '#ef7f93', 'Online', 10, 7)):
        cyl(1.28 * s, .16, paint('white', .5), (x, y + .15 * s, .08), bevel=.05, seg=128)
        pig((x, y, .16), .32, s, c)
        # A coin going in, and the rest waiting to.
        coin((x - .06 * s, y + .2 * s, .16 + 2.27 * s), (PI / 2, .1, .32 + PI / 2), .95 * s)
        t = empty((x, y - 1.95 * s - .25, 0), (-.2, 0, 0))
        w = {'Bank wire': 1.75, 'Cash': 1.2, 'Online': 1.4}[name]
        box((w, .08, .56), wood('#a9713f', 1.4), (0, 0, .3), r=.04, parent=t)
        text(name, .31, mat('white', .6, bump=0, vary=0), (0, -.05, .3), depth=.006, bevel=.001, parent=t)
    # Coins beside each, and the fee jar they all pass.
    stack(3, (-5.6, -1.2, 0), 1, 1.15); stack(5, (1.15, -1.75, 0), 3, 1.15); stack(4, (-2.45, -1.6, 0), 2, 1.15)
    stack(6, (5.45, -1.15, 0), 5, 1.2); stack(4, (5.1, -1.8, 0), 8, 1.2)
    spill(5, (4.9, -2.9, 0), .3, 3, 1.1); spill(3, (-4.9, -2.3, 0), .25, 6, 1.1); spill(4, (-1.9, -2.7, 0), .3, 9, 1.1)
    # A paper plane on its way out, with its trail.
    plane((-1.75, 1.2, 4.75), (.35, .35, -1.15), .62)
    pts = [(-4.6 + i * .2, 1.3, 3.75 + .55 * math.sin(i * .32) + i * .035) for i in range(13)]
    for i, p in enumerate(pts):
        ball(.035, mat('white', .6, bump=0, glow=.3), p, seg=12)
    camera((0, -13.6, 4.2), (0, 0, 1.98), 46, (0, -.6, 2.0), 7)


def international_wire_or_money_transfer_app():
    # A bank and a phone, the same size, on a winter morning.
    world('#8db9e6', '#f6ece6', .8)
    snow = mat('#f3f6fb', .9, bump=.5, scale=6, vary=.03, sheen=.3)
    link(bpy.data.objects.new('ground', plane_mesh(60)), snow)
    sun((1.02, .1, -.72), 2.6, '#ffe0c0', .05)
    area((6, -7, 6), (0, 0, 1), 6, 380, '#cfe0ff')
    hills(['#dfe8f5', '#c9d8ec', '#eef3fa'], 4, y=18, trees=0)
    stone, trim = mat('#cdbfa8', .85, bump=.2, scale=14, vary=.08), mat('#e6dac4', .75, bump=.12, vary=.04)
    b = empty((-2.9, 1.3, 0), (0, 0, .2))
    for i in range(4):
        box((5.0 - i * .3, 3.1 - i * .3, .14), trim, (0, 0, .07 + i * .14), r=.02, parent=b)
    box((4.0, 2.0, 2.7), stone, (0, .3, 1.9), r=.03, parent=b)
    warm = mat('#ffc27a', .6, bump=0, vary=0, glow=2.4)
    for x in (-1.35, 1.35):
        box((.62, .06, 1.3), warm, (x, -.72, 1.85), r=.02, parent=b)
        for k in (-.2, 0, .2):
            box((.03, .05, 1.3), trim, (x + k, -.76, 1.85), r=0, parent=b)
        for k in (-.3, .15):
            box((.62, .05, .03), trim, (x, -.76, 1.85 + k), r=0, parent=b)
    box((.95, .08, 1.75), mat('#5b3320', .5, bump=.15, coat=.4), (0, -.72, 1.43), r=.02, parent=b)
    box((.02, .1, 1.7), mat('#2e1a10', .6, bump=0), (0, -.74, 1.43), r=0, parent=b)
    for x in (-.1, .1):
        ball(.04, gold(), (x, -.79, 1.4), seg=16, parent=b)
    for i in range(4):
        x = (-1.75, -.72, .72, 1.75)[i]
        cyl(.2, 2.35, trim, (x, -1.05, 1.82), r2=.17, bevel=.01, seg=40, parent=b)
        for k in range(16):
            a = k / 16 * TAU
            box((.025, .025, 2.2), stone, (x + math.cos(a) * .185, -1.05 + math.sin(a) * .185, 1.82), (0, 0, a), r=0, parent=b)
        box((.52, .52, .12), trim, (x, -1.05, .62), r=.03, parent=b); box((.5, .5, .14), trim, (x, -1.05, 3.04), r=.03, parent=b)
    box((4.5, 2.7, .46), trim, (0, -.05, 3.34), r=.03, parent=b)
    text('BANK', .36, mat('#4a3c28', .6, bump=0, vary=0), (0, -1.41, 3.34), depth=.02, bevel=.004, w=800, parent=b)
    outline([(-2.3, 0), (2.3, 0), (0, .95)], 2.5, stone, (0, -.05, 3.57), bevel=.03, parent=b)
    for sx in (-1, 1):
        L = math.hypot(2.5, 1.03)
        box((L, 2.9, .17), trim, (sx * 1.2, -.05, 4.1), (0, sx * math.atan2(1.03, 2.5), 0), r=.03, parent=b)
        box((L, 2.95, .2), snow, (sx * 1.2, -.05, 4.25), (0, sx * math.atan2(1.03, 2.5), 0), r=.09, seg=6, parent=b)
    coin((0, -1.37, 3.95), (PI / 2, 0, 0), .95, '$', b)
    lamp((-2.9, -1.2, 1.0), 40, r=.3)
    # The phone stands in the snow, as tall as the bank.
    phone(art('screen-transfer-app.png'), (3.15, .5, 2.42), (-.05, 0, -.2), 1.4)
    ball(1.5, snow, (3.15, .55, -.95), (1.25, .8, .8))
    lamp((3.0, -1.6, 1.6), 30, '#ffd9b8', .4)
    # Pines under snow, a lamp, and a path to each door.
    q = random.Random(5)
    for i, (x, y, s) in enumerate(((-7.0, 3.2, 1.5), (-6.1, .9, 1.1), (6.6, 3.0, 1.55), (5.9, .9, 1.0), (.55, 4.6, 1.35), (8.6, 5.5, 1.8), (-9.0, 5.8, 1.8))):
        pine((x, y, 0), s, i, '#2b6a58')
        for k in range(5):
            r = (.62 - k * .11) * s
            ball(r * .8, snow, (x, y, (.75 + k * .42) * s + .1 * s), (1, 1, .33), seg=24)
    streetlamp((.45, .2, 0), .95, 45)
    for x0, x1, y0, y1, k in ((-.55, -2.45, -4.0, -1.3, 5), (.75, 2.95, -4.0, -1.5, 5)):
        for i in range(k):  # two rows of stepping stones, well apart
            t = i / (k - 1)
            cyl(.34, .07, mat('#9aa6b8', .9, bump=.3), (x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, .01), bevel=.025, seg=40)
    stack(7, (1.45, -1.35, 0), 2, 1.15); stack(4, (1.05, -1.75, 0), 5, 1.15); stack(5, (-.75, -1.5, 0), 3, 1.15)
    flake = ball(.03, mat('white', .8, bump=0, vary=0, glow=.6), (0, -400, 0), seg=8)
    scatter(flake, [((q.uniform(-9, 9), q.uniform(-5, 8), q.uniform(.3, 8)), (0, 0, 0), q.uniform(.5, 1.5)) for _ in range(260)])
    camera((0, -12.2, 3.3), (0, 0, 2.25), 45, (0, -.2, 2.3), 5)


def is_remitly_safe():
    # A vault, open. What's inside still has questions to answer.
    world('#2b3038', '#14171c', .5)
    steel, darks = mat('#8f979f', .28, 1, .05, 60, .05), mat('#3b4149', .42, .85, .08, 30, .08)
    floor = mat('#2a2e35', .35, .1, .08, 12, .1, coat=.3)
    box((40, 20, .2), floor, (0, 4, -.1), r=0)
    # The wall, built around a round hole.
    R, zc, yw = 2.62, 2.75, 1.5
    n = 96
    for ro, ri, d, m, y in ((3.0, R, .5, steel, yw - .2), (3.35, 3.0, .24, darks, yw - .05)):
        bm = bmesh.new()
        rings = [[bm.verts.new((math.cos(i / n * TAU) * r, yy, math.sin(i / n * TAU) * r)) for i in range(n)] for r, yy in ((ri, -d / 2), (ro, -d / 2), (ro, d / 2), (ri, d / 2))]
        for j in range(4):
            A, B = rings[j], rings[(j + 1) % 4]
            for i in range(n):
                bm.faces.new((A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        ob = link(bpy.data.objects.new('ring', from_bm(bm)), m, (0, y, zc))
        mo = ob.modifiers.new('b', 'BEVEL'); mo.width, mo.segments, mo.angle_limit = .035, 3, math.radians(40)
    for i in range(24):
        a = i / 24 * TAU
        cyl(.075, .1, steel, (math.cos(a) * 3.17, yw - .2, zc + math.sin(a) * 3.17), (PI / 2, 0, 0), bevel=.02, seg=24)
    wall = mat('#474e58', .6, .3, .15, 8, .08)
    for i in range(n):  # wedges from the ring out to a big square, so the hole stays open
        a0, a1 = i / n * TAU, (i + 1) / n * TAU
        far = lambda a: (math.cos(a) * 26, math.sin(a) * 26)
        me = bpy.data.meshes.new('w')
        me.from_pydata([(math.cos(a0) * 3.2, 0, math.sin(a0) * 3.2), (far(a0)[0], 0, far(a0)[1]), (far(a1)[0], 0, far(a1)[1]), (math.cos(a1) * 3.2, 0, math.sin(a1) * 3.2)], [], [(0, 1, 2, 3)])
        link(bpy.data.objects.new('w', me), wall, (0, yw, zc))
    # Inside: deposit boxes, warm light, and the phone on a stand.
    brass = mat('#c99a4a', .3, 1, .06, 40, .12)
    box((8, .1, 8), mat('#6a4a24', .5, .6, .1), (0, 5.2, 3), r=0)
    for i in range(9):
        for j in range(8):
            x, z = (i - 4) * .74, .4 + j * .66
            box((.68, .12, .6), brass, (x, 5.1, z), r=.03)
            cyl(.05, .05, darks, (x + .18, 5.02, z), (PI / 2, 0, 0), bevel=.01, seg=20); box((.26, .02, .1), mat('paper', .7, bump=0), (x - .12, 5.03, z + .1), r=.01)
    box((6.4, 3.5, .1), mat('#7a5a34', .4, .2, .1, coat=.3), (0, 3.4, .3), r=0)
    cyl(1.0, .5, brass, (0, 2.75, .58), bevel=.05, seg=96); cyl(.82, .14, paint('#3a2a1a'), (0, 2.75, .88), bevel=.04, seg=96)
    phone(art('screen-remitly.png'), (0, 2.7, 2.72), (-.04, 0, 0), 1.0)
    for sx in (-1, 1):
        for k in range(3):
            stack(6 + k * 3, (sx * (1.25 + k * .4), 2.6 + k * .25, .35), k + 3, 1.05)
    lamp((-1.6, 2.6, 4.6), 170, '#ffc078', .35); lamp((1.6, 2.6, 4.6), 170, '#ffc078', .35); lamp((0, 1.9, 1.0), 35, '#ffdba8', .3)
    # The door, swung open to the left.
    d = empty((-3.1, 1.0, zc), (0, 0, 1.12))
    for r, h, y, m in ((2.56, .42, 0, steel), (2.3, .3, -.3, darks), (1.95, .2, -.5, steel)):
        cyl(r, h, m, (-2.6, y, 0), (PI / 2, 0, 0), bevel=.05, seg=128, parent=d)
    for i in range(12):
        a = i / 12 * TAU + .13
        cyl(.12, .5, mat('#d6dadd', .15, 1, .02), (-2.6 + math.cos(a) * 2.62, 0, math.sin(a) * 2.62), (0, PI / 2 - a, 0), bevel=.03, seg=32, parent=d)
    for k in range(5):
        a = k / 5 * TAU + .3
        tube([(-2.6, -.78, 0), (-2.6 + math.cos(a) * 1.05, -.78, math.sin(a) * 1.05)], .055, brass, smooth=False, parent=d); ball(.13, brass, (-2.6 + math.cos(a) * 1.1, -.78, math.sin(a) * 1.1), seg=28, parent=d)
    tube([(-2.6 + math.cos(t) * .8, -.78, math.sin(t) * .8) for t in (j / 40 * TAU for j in range(40))], .05, brass, cyclic=True, parent=d)
    cyl(.3, .34, brass, (-2.6, -.7, 0), (PI / 2, 0, 0), bevel=.05, parent=d)
    # A clipboard with what to check.
    c = empty((3.9, -.4, 1.5), (-.16, 0, -.3))
    box((2.35, .09, 3.0), wood('#8a5a37', 1.2), (0, 0, 0), r=.08, parent=c)
    box((2.1, .02, 2.62), mat('#fbf8f0', .8, bump=.08), (0, -.06, -.1), r=.01, parent=c)
    box((.9, .12, .24), steel, (0, -.08, 1.36), r=.05, parent=c)
    for i, t in enumerate(('Licensed?', 'Complaints?', 'Who’s asking?')):
        z = .72 - i * .72
        box((.27, .02, .27), mat('#c43d33', .6, bump=0, vary=0), (-.78, -.074, z), r=.03, parent=c); box((.2, .02, .2), mat('#fbf8f0', .8, bump=0), (-.78, -.08, z), r=.02, parent=c)
        text(t, .25, ink(), (-.52, -.074, z), depth=.003, bevel=0, align='LEFT', width=1.46, parent=c)
    stack(5, (2.3, -1.35, 0), 4, 1.15); spill(5, (1.5, -1.9, 0), .35, 2, 1.05)
    area((-4, -8, 8), (-2, 0, 2), 4, 620, '#dfe8ff'); area((6, -7, 5), (3.5, 0, 1.5), 3, 330, '#ffe8cf'); area((0, -6, .6), (0, 2, 2.5), 5, 90, '#9fb4d8')
    area((1.5, -6, 5.5), (-4.2, -1, 2.7), 2.5, 420, '#cfdcff')
    camera((-.2, -13.2, 3.0), (-.2, 0, 2.6), 43, (0, 2.4, 2.7), 4)


SEARCHES = {f.__name__.replace('_', '-'): f for f in (
    best_apps_to_compare_money_transfer_rates, best_exchange_rate_for_us_dollars, is_western_unions_exchange_rate_good,
    cheapest_way_to_send_money_abroad, international_wire_or_money_transfer_app, is_remitly_safe)}
