# Story 25: the money goes out to a light tune, the good news comes in like a small brass band, hangs up, and leaves one low note in an empty
# room. Then the washing line gets going, a bit quicker and higher with every row, and at the end both tunes go past each other the other way.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
def run(t, notes, gap=.09, g=.14): [put(mus, marimba(q, .8), t+i*gap, g) for i, q in enumerate(notes)]
band(.05, word(11)-.05, ['F', 'C'], pick=.8, tune=.5, bs=.5); run(.25, (60, 64, 67, 72, 76), .16, .1); chord(word(8), 'Am', .5)
pulse(word(11), word(16)-.05, ['G'], .7)
band(word(16), word(23), ['C'], pick=1.1, tune=.8, mar=1., bs=.8, dr=.6); boom(word(20)+.05, .9); run(word(20)+.1, (67, 72, 76, 79))
put(mus, marimba(48, 1.), word(23)+.05, .2); put(mus, marimba(48, 1.), word(26), .15); band(word(28), word(35)-.05, ['F'], pick=.9, mar=.7, bs=.6)
band(word(35), word(42)-.05, ['C', 'G'], pick=.9, bs=.6, mar=.5); run(word(36), (60, 64, 67, 72), .22, .1); run(word(40)+.1, (62, 65, 69, 74), .17, .1)
chord(word(42), 'Am', .6); [put(mus, marimba(q, 1.), word(i), .12) for i, q in ((44, 69), (46, 64), (51, 60))]; boom(word(52)+.15, .5)
run(word(54), (72, 76, 79), .16, .1); put(mus, marimba(59, 1.), word(57)+.35, .14)
pulse(word(58), word(73)-.03, ['Dm', 'G'], .75); run(word(73), (60, 64, 67)); run(word(79)-.05, (60, 62, 64, 67, 69, 72, 76), .06)
band(word(73), word(80)-.05, ['C'], pick=.8, mar=.7, bs=.6, dr=.3); band(word(80), word(89)-.05, ['F', 'G'], pick=.9, mar=.7, bs=.7, dr=.4); run(word(83), (60, 64, 67, 72), .25, .1); run(word(86)+.15, (62, 67, 71, 74), .22, .1)
[run(word(89)+i*.17, [q+2*i for q in (60, 64, 67, 72)], .05, .11) for i in range(5)]; pulse(word(89), word(93), ['G'], .9, True); boom(word(93)+.1, 1.2); chord(word(93)+.1, 'C', .9)
chord(word(95), 'Am', .6); [put(mus, marimba(q, 1.), word(i), .12) for i, q in ((97, 69), (100, 64))]
band(word(101), cue['dur'], ['F', 'C'], pick=1., tune=.6, bs=.8, mar=.6, dr=.6); run(word(102), (60, 64, 67, 72, 76, 79), .07); run(word(102), (79, 76, 72, 67, 64, 60), .07)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(23), word(28), word(58), word(79), word(95), word(101), word(103)+.3], [.95, .8, .85, .8, .9, .75, .9, 1.15])[:, None]
word = _word
