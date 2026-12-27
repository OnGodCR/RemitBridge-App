# Story 26: a quick little counting tune, plucked, that gets more and more crowded as the numbers pile up, then drops to one clear bell note
# every time the gold card is on screen. The roti gets two low knocks. It stops dead on "done".
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
def run(t, notes, gap=.08, g=.12): [put(mus, marimba(q, .8), t+i*gap, g) for i, q in enumerate(notes)]
one = lambda t, g=.17: (put(mus, marimba(79, 1.2), t, g), put(mus, marimba(84, 1.2), t+.1, g*.7))
band(.05, word(6)-.05, ['G'], pick=.9, tune=.5, bs=.5); run(.42, (55, 59, 62, 67, 71), .13, .1)
run(word(6), (67, 70, 66, 71, 65, 72, 64, 73), .2, .1); pulse(word(6), word(14), ['Dm'], .7, True); one(word(18)+.05); chord(word(22)+.1, 'C', .8)
boom(word(28)+.08, .9); boom(word(29)+.08, 1.2); chord(word(29)+.05, 'G', 1.); one(word(29)+.5)
band(word(30), word(41)-.05, ['C', 'F'], pick=.8, tune=.4, mar=.6, bs=.6); run(word(38), (64, 67, 72), .1, .09); run(word(40), (67, 72, 76), .1, .09)
band(word(41), word(54), ['Am', 'Dm', 'E'], pick=.7, mar=.6, bs=.7, dr=.3); pulse(word(46), word(57), ['E'], .9, True); [boom(word(i)+.1, .6) for i in (46, 49, 53)]; boom(word(57)+.12, 1.2)
one(word(60)+.12); band(word(61), word(70), ['F', 'G', 'C'], pick=.9, tune=.6, mar=.8, bs=.7, dr=.3); run(word(65), (72, 74, 76, 79, 81, 84), .11, .09)
pulse(word(70), word(77), ['Am'], .7); [(put(mus, marimba(q, 1.), word(i)+.05, .16), boom(word(i)+.05, .7)) for i, q in ((72, 57), (75, 53))]; chord(word(80), 'F', .7)
band(word(81), word(97)-.05, ['C', 'G', 'F'], pick=.8, mar=.7, bs=.7, dr=.35); one(word(88)+.1, .13); one(word(95)+.1, .19)
boom(word(101)+.08, 1.2); chord(word(101)+.05, 'G', .9)
band(word(102), word(118)-.05, ['F', 'C', 'G'], pick=1., tune=.6, mar=.8, bs=.8, dr=.5); one(word(108)+.14, .18)
pulse(word(118), word(121), ['G'], .7); run(word(121), (67, 71, 74, 79), .1, .12); one(word(122)+.2, .18); chord(word(124), 'C', 1.1)
mus *= .013; word = _word
