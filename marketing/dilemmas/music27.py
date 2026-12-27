# Story 27: a late-night clock tune, tick-tock on the marimba. Three pages, three notes. After Monday the band packs up and goes on holiday (a small
# beach tune for the man with the ring), and in the waiting room there's almost nothing: one note a day. It wakes up running with the app.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.15, d=1.: put(mus, marimba(q, d), t, g)
def run(t, notes, gap=.08, g=.11): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
band(.05, word(8)-.05, ['Am'], pick=.8, tune=.3, bs=.6); boom(word(7)+.1, .7)
pulse(word(8), word(15)-.05, ['Dm'], .7); [note(word(i), q) for i, q in ((10, 69), (12, 72), (14, 64))]
band(word(15), word(29)-.05, ['F', 'G'], pick=.8, mar=.5, bs=.6, dr=.3); run(word(18), (60, 64, 67, 72, 76, 79), .06); note(word(28), 84, .1); note(word(28)+.2, 83, .08)
chord(word(29), 'Am', .6); note(word(31), 64); note(word(32)+.1, 62); chord(word(36), 'E', .6)
[note(word(i)+.05, q, .17) for i, q in ((39, 69), (42, 72), (46, 76))]; pulse(word(37), count-.1, ['Am'], .6, True); countdown('Am')
note(word(48)+.05, 60, .12); note(word(51)+.05, 57, .12); boom(word(54)+.1, 1.3); chord(word(54)+.1, 'C', 1.); boom(word(56), .6); boom(word(57), .7)
band(word(58), word(67)-.05, ['C', 'F'], pick=.9, tune=.5, mar=.6, bs=.6); boom(word(61)+.05, .8); run(word(66), (76, 76, 76, 76), .16, .09)
band(word(67), word(74)-.05, ['F', 'C', 'G'], pick=1.1, tune=.8, mar=1., bs=.9, dr=.8); boom(word(74)+.12, 1.2)
[note(word(i)+d, q, .14, 1.4) for i, d, q in ((79, 0, 57), (82, 0, 60), (83, 0, 59), (84, .05, 57))]; [tick(word(76)+i*.5, .3, 1300) for i in range(5)]
run(word(87), (76, 77, 76, 77, 76), .07, .07); run(word(88), (76, 72, 67, 60), .05, .08)
band(word(89), word(106)-.1, ['Am', 'F', 'G'], pick=.8, mar=.6, bs=.6); boom(word(96)+.1, .7); boom(word(106)+.1, 1.1); run(word(106)+.2, (64, 67, 72, 76), .2, .13)
pulse(word(107), word(111)-.05, ['G'], .7); band(word(111), word(124), ['C', 'F', 'G'], pick=1.1, tune=.5, mar=1., bs=1., dr=.9); run(word(114), (60, 64, 67, 72, 76, 79), .06)
boom(word(120), .8); boom(word(122)+.05, .8); chord(word(124)+.25, 'C', 1.1); run(word(124)+.3, (67, 72, 76, 79), .08)
_t = np.arange(len(mus))/SR; mus *= .013*np.interp(_t, [0, count-.1, count, count+2.9, word(50), word(75), word(76), word(89), word(107)], [1, .9, .5, .5, 1, 1, .8, .9, 1.])[:, None]; word = _word
