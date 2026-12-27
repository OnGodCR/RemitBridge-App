# Story 28: a boat tune that rocks in threes. The weight is always the same low thud. When the big ship comes in the band is wide and easy, when the little
# boat comes back it's one marimba that slides off the page, and the bug gets the band to go quiet so you can hear it. One last chord, once.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.15, d=1.: put(mus, marimba(q, d), t, g)
def rock3(a, b, roots, g=1., gap=.22):
    i, t = 0, a
    while t < b-.05:
        q = roots[(i//6) % len(roots)]; note(t, q+[0, 7, 12, 16, 12, 7][i % 6]+12, (.16 if i % 3 == 0 else .09)*g, .9)
        if i % 6 == 0: put(mus, marimba(q, 1.8), t, .2*g)
        i, t = i+1, t+gap
def run(t, notes, gap=.08, g=.11): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
rock3(.05, word(6)-.15, [48], 1.); boom(word(6)+.06, 1.1); rock3(word(8), word(16)-.1, [45, 53, 43], .9)
boom(word(17)+.12, 1.4); boom(word(18)+.05, .9); rock3(word(21), word(27)-.1, [45, 52], .7, .26); note(word(25), 76, .1); note(word(26), 72, .1)
pulse(word(27), count-.1, ['Am'], .5, True); countdown('Am'); boom(count+3.14, 1.6); run(count+3.2, (72, 69, 65, 62, 57, 53), .07, .12)
chord(word(30)+.1, 'C', 1.); rock3(word(31), word(47)-.1, [48, 53, 43, 48], 1.); boom(word(40)+.05, .4); chord(word(43)+.05, 'C', .9); run(word(44), (76, 79, 84), .12, .08)
rock3(word(47), word(54)-.05, [57], .6, .26); boom(word(56)+.02, 1.6); run(word(56)+.1, (76, 74, 71, 69, 65, 64), .08, .11); chord(word(61)+.05, 'Am', 1.1); boom(word(61)+.05, .9)
[note(word(62)+i*.075, 72+[0, 2, 4, 7, 9, 12, 14, 16, 19, 21][i], .1, .6) for i in range(10)]; note(word(67)+.14, 57, .16); [note(word(71)+i*.17+.26, 57-i, .13) for i in range(4)]
rock3(word(75), word(90)-.2, [45, 53, 50, 52], .7, .27); chord(word(88), 'E', .5)
note(word(96)+.05, 48, .12, 1.4)
rock3(word(98), word(108)-.1, [48, 53, 55], .9); run(word(107), (67, 72, 76, 79), .1, .11); pulse(word(108), word(111)-.05, ['G'], .6); boom(word(111)+.05, .9)
note(word(112), 71, .12); chord(word(113)+.05, 'C', 1.3); rock3(word(113)+.25, word(113)+1.7, [48], .8)
_t = np.arange(len(mus))/SR; mus *= .013*np.interp(_t, [0, count-.1, count, count+2.9, word(30), word(74), word(75), word(98)], [1, .9, .5, .5, 1, 1, .85, 1.])[:, None]; word = _word
