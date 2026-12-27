# Story 32: a slow highlife guitar, two lines answering each other, one for him and one for her, and they never get to play at the same time until the end.
# A is his line, low. B is hers, high. When he stretches the pill the note bends up a step every time. Then only the clock.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.15, d=1.: put(mus, marimba(q, d), t, g)
def his(a, b, g=1., gap=.24):
    i, t, s = 0, a, (48, 55, 60, 55, 53, 57, 60, 57)
    while t < b-.05: put(mus, pluck(s[i % 8], .9, .3), t, .2*g, -.35); i % 4 == 0 and put(mus, bass(s[i % 8]-12, .4), t, .18*g); i, t = i+1, t+gap
def hers(a, b, g=1., gap=.24):
    i, t, s = 0, a, (72, 76, 79, 76, 77, 81, 79, 74)
    while t < b-.05: put(mus, pluck(s[i % 8], .7, .4), t, .12*g, .35); i, t = i+1, t+gap
def run(t, notes, gap=.08, g=.11): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
his(.02, word(9)-.1, 1.); hers(.14, word(9)-.1, .8); boom(word(13), .6); chord(word(14), 'Am', .7)
his(word(15), word(22)-.1, .9); chord(word(17), 'C', .6); [note(t+.42, q, .12) for t, q in zip((word(24), word(26), word(27)), (67, 64, 60))]
his(word(29), word(47)-.15, .85); note(word(36), 76, .12); run(word(43), (67, 71, 74), .1, .1)
boom(word(48)+.05, .6); boom(word(52), .9); hers(word(53), word(60)-.1, .8); boom(word(60)+.05, 1.1); hers(word(61), word(64)-.1, .6); run(word(64), (79, 76, 72, 67, 60), .08, .12); note(word(66), 57, .14, 1.4)
boom(word(68), 1.1); chord(word(68), 'C', .9); his(word(69), word(76)-.1, 1.); run(word(70)+.05, (60, 64, 67, 72, 76, 79), .1, .09)
hers(word(76), word(83), .8, .26); chord(word(83), 'Am', .7); note(word(87)+.1, 72, .12); note(word(90), 71, .12, 1.4)
boom(word(92), 1.1); chord(word(92), 'F', .9); hers(word(93), word(96)-.1, 1.1)
his(word(96), word(102)-.1, .8); [run(t, (q, q+2, q+4), .06, .13) for t, q in zip((word(102), word(108), word(110), word(111), word(112)), (57, 58, 59, 60, 61))]
pulse(word(113), count-.1, ['Am', 'E'], .7, True); countdown('Am')
_t = np.arange(len(mus))/SR; mus *= .013*np.interp(_t, [0, word(47), word(113), count-.1, count, len(mus)/SR], [1, .85, .9, .8, .45, .45])[:, None]; word = _word
