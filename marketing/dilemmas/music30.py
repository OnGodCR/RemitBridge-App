# Story 30: a road song for a jeepney: two plucked notes and a shaker's worth of ticks, bouncing along, and it gets stuck when the money does (the same
# note three times, going nowhere). The helpful man gets the sweetest tune in the video, a bit too sweet. It stops dead when his front falls over.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.15, d=1.: put(mus, marimba(q, d), t, g)
def jeep(a, b, roots, g=1., gap=.19):
    i, t = 0, a
    while t < b-.05:
        q = roots[(i//8) % len(roots)]
        if i % 8 in (0, 3, 6): put(mus, bass(q, .3), t, .24*g)
        if i % 8 in (2, 5, 7): put(mus, pluck(q+[24, 28, 31][(i//2) % 3], .5, .35), t, .13*g, .3)
        if i % 2: tick(t, .05*g, 4200)
        i, t = i+1, t+gap
def sweet(a, b, g=1.):
    i, t, seq = 0, a, (76, 79, 84, 79, 77, 81, 84, 81)
    while t < b-.05: note(t, seq[i % 8], .1*g, 1.1); i % 4 == 0 and put(mus, pluck((60, 65)[(i//4) % 2], 1.1, .3), t, .14*g); i, t = i+1, t+.21
def run(t, notes, gap=.08, g=.11): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
jeep(.02, word(3)-.05, [48], 1.1, .15); boom(word(3), 1.1); [note(word(4)+.25*i, 55, .1) for i in range(5)]; boom(word(12)+.15, .8); chord(word(14), 'Am', .7)
jeep(word(16), word(21)-.05, [48, 53], 1.); [note(word(21)+.05+i*.3, q, .09) for i, q in enumerate((67, 65, 64, 60))]
[note(t, q, .16) for t, q in zip((word(26)+.05, word(28), word(29), word(30), word(32)), (60, 62, 64, 65, 68))]; boom(word(33)+.05, .6)
pulse(word(34), word(46)-.1, ['Am', 'F'], .75, True); boom(word(46)+.06, .7); note(word(50), 84, .1)
sweet(word(51), word(77)-.15, .95); run(word(73), (72, 74, 76, 77, 79, 81), .1, .1)
boom(word(79)+.35, 1.7); chord(word(80)+.05, 'Am', 1.1)
[note(word(82)+i*.17, (57, 56)[i % 2], .12, .6) for i in range(5)]
boom(word(86)+.05, 1.); pulse(word(87), word(92)-.05, ['Dm'], .7); [tick(word(92)+i*.25, .16, 1500) for i in range(5)]; chord(word(97), 'E', .6)
pulse(word(102), word(112)-.05, ['Am', 'Dm'], .85, True); boom(word(109)+.1, .9); [note(word(113+i), q, .14, .8) for i, q in enumerate((69, 68, 65, 64, 60, 57))]; boom(word(118), .8)
jeep(word(119), word(128)-.05, [48, 53, 55], .9); run(word(125)+.1, (72, 76, 79, 84), .09, .1)
pulse(word(128), word(137)-.2, ['Am'], .7, True); boom(word(137)+.08, 1.6)
chord(word(139), 'F', .8); note(word(142), 60, .14); note(word(142)+.17, 60, .14); jeep(word(143), end+.1, [48, 55], 1.1, .16); run(word(143)+.75, (72, 76, 79, 84, 88), .08, .1)
_t = np.arange(len(mus))/SR; mus *= .013*np.interp(_t, [0, word(78), word(79), word(81), word(85), word(119), len(mus)/SR], [1, .9, .35, .6, .85, .9, 1.])[:, None]; word = _word
