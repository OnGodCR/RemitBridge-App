# Story 45: a tiptoe tune, plucked low, that stops whenever somebody says it's a secret. Mom's washing machine goes round in threes; when it's Dad's turn
# the same tune comes back lower, and at the end both go at once and neither of them notices.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.13, d=1.: put(mus, marimba(q, d), t, g)
def run(t, notes, gap=.09, g=.12): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
def tip(a, b, r=57, g=.2, gap=.24):  # on tiptoe
    i, t = 0, a
    while t < b-.05: put(mus, pluck(r+(0, 7, 3, 7, 0, 8, 3, 7)[i % 8], .6, .35), t, g*(1 if i % 4 == 0 else .7), -.25 if i % 2 else .25); i, t = i+1, t+gap
def spin(a, b, r=60, g=.12, gap=.13):  # the drum going round
    i, t = 0, a
    while t < b-.04: note(t, r+(0, 4, 7, 12, 7, 4)[i % 6], g, .5); i, t = i+1, t+gap
tip(.03, word(7)-.05); run(word(3), (72, 75), .14, .1); band(word(7), word(16)-.1, ['Am', 'F'], pick=.8, mar=.5, bs=.7); run(word(14), (79, 76), .1, .12)
tip(word(16), word(20)-.1, 57, .16); chord(word(20), 'Am', .4); note(word(23)+.35, 80, .1, 1.2); pulse(word(24), word(28)-.05, ['E'], .7, True); boom(word(28)+.05, .7)
band(word(29), word(35)-.05, ['F', 'G'], pick=.8, mar=.7, bs=.7); run(word(35), (67, 72, 76, 79, 84), .08, .14); chord(word(35), 'C', .6)
boom(word(38), .9); spin(word(38)+.1, word(42)-.1, 60); run(word(41), (71, 68, 65), .1, .11); band(word(42), word(55)-.1, ['Am', 'Dm', 'F'], pno=.8, half=True, pick=.4)
band(word(55), word(61)-.1, ['C', 'G'], pick=1, tune=.5, mar=.8, bs=.8, dr=.5); run(word(59), (67, 72, 76, 79), .08)
tip(word(61), word(68), 52, .2); note(word(69), 84, .1, 1.5); tip(word(69)+.2, word(75)-.05, 57, .22); band(word(75), word(84)-.1, ['Am', 'F'], pick=.8, mar=.5, bs=.7); run(word(82), (79, 76), .1, .12)
chord(word(85), 'Dm', .4); note(word(88)+.3, 80, .1, 1.2); spin(word(89), word(95)-.1, 57, .14); boom(word(93), .9)
pulse(word(95), word(103)-.05, ['Am', 'E'], .8, True); boom(word(98), .9); boom(word(103), 1.1); chord(word(103)+.05, 'Am', .6)
tip(word(104), word(111)-.1, 60, .17); band(word(111), word(118)-.05, ['C', 'F'], pick=1, tune=.6, mar=.8, bs=.8, dr=.5); spin(word(118), cue['dur']-.35, 60, .12); run(word(121), (72, 76, 79, 84), .07, .12)
_t = np.arange(len(mus))/SR; mus *= .014*np.interp(_t, [0, word(20), word(24), word(38), word(61), word(75), word(98), word(111), len(mus)/SR], [.95, .7, .8, 1, .85, .9, .95, 1, 1.])[:, None]; word = _word
