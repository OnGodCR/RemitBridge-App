# Story 13: a sunny little shop tune that is a bit too nice. It stops for the count, sulks for two lines, comes back even nicer
# while he fills his pocket, and drops out so she can ask her question.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from this story's first word
band(.05, word(6)-.05, ['C', 'G'], pick=1, tune=.6, mar=.9, bs=.8, dr=.6); countdown('Am'); boom(word(9), 1.1)
pulse(word(10), word(14)-.08, ['Dm', 'Am'], .7); band(word(14), word(24)-.08, ['C', 'F'], pick=.9, tune=.6, mar=.9, bs=.8, dr=.6)
pulse(word(24), word(30), ['Am', 'Dm'], .8); tick(word(30)+.08, .8, 1900); band(word(32), word(45)-.08, ['F', 'C', 'G'], pick=.9, tune=.5, mar=.9, bs=.8, dr=.5)
riser(word(48), word(51)+.05, .5); boom(word(51)+.08, 1.2); pulse(word(52), word(55), ['Am'], .5); boom(word(58)+.05, 1.); chord(word(58)+.05, 'C', 1.)
_t = np.arange(len(mus))/SR; mus *= np.interp(_t, [0, count-.1, count, count+3, word(9)+.5, word(58), word(58)+.1], [.8, .8, .5, .8, .8, .8, 1.1])[:, None]
mus *= .015  # quiet enough that music.py's level counts only the loud moments, as in music9.py
