# Story 25: the good news comes in like a small brass band, hangs up, and leaves one low note in an empty room. Then the washing line gets
# going, a bit quicker and higher with every row, and at the end both tunes go past each other in opposite directions.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # count from the story's own first word
def run(t, notes, gap=.09, g=.14): [put(mus, marimba(q, .8), t+i*gap, g) for i, q in enumerate(notes)]
band(.05, word(7), ['C'], pick=1.1, tune=.8, mar=1., bs=.8, dr=.7); boom(word(4)+.05, .9); run(word(4)+.1, (67, 72, 76, 79))
put(mus, marimba(48, 1.), word(7)+.05, .2); put(mus, marimba(48, 1.), word(8), .15); band(word(12), word(18)-.05, ['F'], pick=.9, mar=.7, bs=.6)
chord(word(18), 'Am', .6); [put(mus, marimba(q, 1.), word(i), .12) for i, q in ((21, 69), (23, 64), (26, 60))]; boom(word(27)+.15, .5)
run(word(29), (72, 76, 79), .16, .1); put(mus, marimba(59, 1.), word(32)+.35, .14)
pulse(word(33), word(40)-.03, ['Dm', 'G'], .75); run(word(40), (60, 64, 67)); run(word(44)-.05, (60, 62, 64, 67, 69, 72, 76), .06); band(word(44), word(45)-.05, ['C'], pick=.9, mar=.8, bs=.7, dr=.5)
[run(word(45+i), [q+2*i for q in (60, 64, 67, 72)], .05, .12) for i in range(5)]; pulse(word(45), word(49), ['F', 'G'], .9, True); boom(word(49)+.1, 1.2); chord(word(49)+.1, 'C', .9)
chord(word(51), 'Am', .6); [put(mus, marimba(q, 1.), word(i), .12) for i, q in ((52, 69), (53, 64))]
band(word(54), cue['dur'], ['F', 'C'], pick=1., tune=.6, bs=.8, mar=.6, dr=.6); run(word(56), (60, 64, 67, 72, 76, 79), .07); run(word(56), (79, 76, 72, 67, 64, 60), .07)
LEVEL = 0.014; _t = np.arange(len(mus))/SR; mus *= LEVEL*np.interp(_t, [0, word(7), word(12), word(33), word(44), word(51), word(54), word(57)+.3], [1, .8, .85, .8, .9, .75, .9, 1.2])[:, None]
word = _word
