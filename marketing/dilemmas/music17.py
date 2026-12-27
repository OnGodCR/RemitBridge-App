# Story 17: a polite little walk for a polite little fee, one low bite for every biscuit, a big chord for the answer, and a shop tune
# that stops dead when the sign flips over.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
band(.05, word(6)-.05, ['C', 'F'], pick=.9, mar=1., bs=.6, dr=.25); band(word(6), word(10)-.05, ['G'], pick=.8, mar=.9, bs=.6); boom(word(9), .6)
pulse(word(10), count-.05, ['Dm', 'E'], .8, True); countdown('Am'); [put(mus, marimba(q, .5), count+i+.85, .22) for i, q in enumerate((52, 50, 48))]
boom(word(18)+.05, 1.3); chord(word(18)+.02, 'C', 1.2); [put(mus, marimba(q, .5), word(19)+.1+i*.09, .12) for i, q in enumerate((79, 76, 72, 67))]
band(word(20), word(25)-.05, ['F', 'C'], pick=.7, tune=.5, mar=.6, bs=.5); put(mus, marimba(60, .8), word(24)+.05, .16)
band(word(25), word(34)-.06, ['C', 'G'], pick=.9, tune=.7, mar=.8, bs=.7, dr=.35); boom(word(34)+.08, 1.); put(mus, marimba(51, 1.), word(34)+.1, .2); pulse(word(36), word(41), ['Am'], .7); boom(word(40)+.05, .7)
pulse(word(42), word(47)-.05, ['Dm', 'E'], .9, True); boom(word(46)+.15, .9); band(word(47), cue['dur'], ['F', 'C'], pick=.8, mar=.8, bs=.7, dr=.3); chord(word(51)+.05, 'C', 1.1)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(10), count, count+2.9, count+3, word(20), word(34), word(47), word(51), word(51)+.2], [1, .9, .5, .5, .95, .8, .9, .85, .9, 1.2])[:, None]
