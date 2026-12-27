# Story 34: a walking tune, left right left right. One bag is one step. The goose is two notes that don't go together, and it interrupts every time. The six
# trips are the same little run, played six times, each one lower and more tired. At the end the duckling gets the goose's two notes, high up, and they're nice.
note = lambda t, q, g=.15, d=1.: put(mus, marimba(q, d), t, g)
def honk(t, g=1.): [put(mus, bass(q, .22), t+i*.0, .3*g) for i, q in enumerate((53, 54))]; [put(mus, pluck(q, .3, .5), t, .16*g) for q in (65, 66)]
def walk(a, b, roots, g=1., gap=.26):
    i, t = 0, a
    while t < b-.05:
        q = roots[(i//8) % len(roots)]; put(mus, bass(q+(0 if i % 2 == 0 else 7), .2), t, .22*g)
        if i % 2: put(mus, pluck(q+24+[4, 7, 12, 7][(i//2) % 4], .4, .35), t, .11*g, .3)
        if i % 8 in (0, 3, 6): note(t, q+24+[12, 16, 19][(i % 8)//3], .09*g, .7)
        i, t = i+1, t+gap
def run(t, notes, gap=.08, g=.11): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
walk(.05, word(11)-.15, [48, 41], 1.); boom(word(11)-.03, 1.); honk(word(12)+.35, 1.); honk(word(13)+.2, .8); boom(word(14)+.08, .9)
[honk(word(i)+.08, .9) for i in (16, 17, 18, 20)]
walk(word(21), word(29)-.1, [48, 43], .9); note(word(25), 45, .16); note(word(28), 79, .12)
[run(word(32) if i == 0 else word(34)+(i-1)*.27, (72-2*i, 76-2*i, 79-2*i), .06, .12) for i in range(6)]
walk(word(37), word(50)-.1, [45, 41, 40], .7); note(word(50), 76, .12); countdown('Am'); mus[int(count*SR):int((count+3.1)*SR)] *= .55
boom(word(52)+.07, 1.4); chord(word(52)+.03, 'C', 1.2); run(word(52)+.3, (72, 76, 79, 84, 88), .07, .13)
walk(word(54)+.05, word(62)-.1, [48, 41], .9); honk(word(62)+.1, .8); walk(word(64), word(66)-.1, [43], .9)
_d0 = word(69); _dt = (word(79)-.35-_d0)/6
[(run(_d0+i*_dt, (79-3*i, 76-3*i, 72-3*i), .07, .13), honk(_d0+(i+.55)*_dt, .6)) for i in range(6)]
boom(word(79)+.08, 1.5); chord(word(79)+.03, 'Am', 1.1); pulse(word(81), word(86)-.1, ['Am'], .5); note(word(85), 76, .12)
note(word(86), 64, .12, 1.4); note(word(88), 62, .11, 1.4); chord(word(90), 'F', .55); note(word(95), 57, .13, 1.5)
walk(word(96), word(111)-.1, [41, 48, 43], .8); [note(word(102)+i*.045, 72+[0, 2, 4, 5, 7, 9, 11][i % 7], .06, .4) for i in range(14)]
walk(word(111), word(122)-.1, [48], .7); [note(word(122)+i*.16, q, .13, .7) for i, q in enumerate((84, 88, 84, 91))]
walk(word(124), word(132), [48, 43], 1.1, .24); [run(word(124)+i*.48+.29, (84, 88), .07, .1) for i in range(3)]; chord(word(132)+.05, 'C', 1.2); run(word(132)+.1, (84, 88, 91), .1, .11)
mus *= .013
