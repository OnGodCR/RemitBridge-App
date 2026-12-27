# Story 33: sneaking music. Three kids, three voices: the fee is a low bassoon-ish bass step, the rate is a pluck on top of it, the pickup is one high marimba note.
# Each one gets its own bar when it takes its coins, and when the coat opens they play together for the first time. Tiptoe everywhere else.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.15, d=1.: put(mus, marimba(q, d), t, g)
def tiptoe(a, b, roots, g=1., gap=.3):
    i, t = 0, a
    while t < b-.05:
        q = roots[(i//8) % len(roots)]; put(mus, bass(q+[0, 0, 7, 0, 3, 0, 7, 10][i % 8], .16), t, .24*g*(1 if i % 2 == 0 else .55))
        if i % 4 == 2: put(mus, pluck(q+24+[3, 7][(i//4) % 2], .4, .3), t, .1*g, .35)
        i, t = i+1, t+gap
def run(t, notes, gap=.08, g=.11): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
tiptoe(.05, word(12)-.1, [45, 43], 1.); note(word(5)+.1, 72, .1); note(word(7), 76, .1)
boom(word(16)+.08, .9); tiptoe(word(17), word(25)-.1, [45], .8); run(word(20), (76, 75), .12, .12); run(word(22), (81, 80), .12, .12)
boom(word(30)+.08, 1.1); boom(word(31)+.08, 1.3); chord(word(31)+.05, 'Am', 1.)
band(word(32), word(41)-.05, ['C', 'F'], pick=.8, mar=.6, bs=.6); boom(word(37), .6); note(word(40), 79, .12)
tiptoe(word(41), word(47)-.1, [45], .9); [note(t, 57, .16) for t in (word(45)-.06, word(45)+.19, word(46)+.04)]
run(word(49)-.1, (57, 60, 64, 69, 72), .07, .1); tiptoe(word(50), word(66)-.1, [50, 45, 52], .9); note(word(61), 63, .14, 1.4); chord(word(64)+.05, 'C', .6)
[note(t, q, .16) for t, q in ((word(67)+.14, 64), (word(68)+.09, 65), (word(69)+.09, 67), (word(70)+.04, 68))]; boom(word(71), .6)
band(word(72), word(82)-.05, ['F', 'C', 'G'], pick=1., tune=.5, mar=.9, bs=.8, dr=.5)
tiptoe(word(82), word(92)-.1, [45, 50], .8); run(word(84), (60, 67, 76), .08, .1); note(word(90)+.04, 84, .2, 1.4)
band(word(92), word(99)-.05, ['C'], pick=.7, bs=.5); boom(word(98)+.08, .5)
run(word(101)-.1, (57, 60, 64, 69, 72, 76, 81), .06, .13); boom(word(101)+.25, 1.2); pulse(word(102), word(104)-.05, ['E'], .8, True); boom(word(104)+.08, 1.6); chord(word(104)+.05, 'Am', 1.2)
[note(word(108)+i*.09+.28, 60+[0, 2, 4, 5, 7, 9, 11, 12][i], .13) for i in range(8)]; tiptoe(word(105), word(108), [45], .7); chord(word(114)+.05, 'C', 1.1)
band(word(116), word(125)-.05, ['F', 'C'], pick=.8, mar=.6, bs=.6); note(word(126), 71, .12); pulse(word(127), word(130)-.1, ['G'], .5)
run(word(130), (67, 72, 76), .08, .13); run(word(131), (76, 79, 84), .08, .13); chord(word(131)+.15, 'C', 1.)
mus *= .013; word = _word
