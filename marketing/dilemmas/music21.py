# Story 21: a light tune while the money leaves you, one low note when the note gets to mom with a hole in it. The gold piece has its own three
# notes, sneaking ones: they come when it hides, when the word lands, every time a dollar goes across, and when the tin is opened. The two rates
# are two notes, one a step under the other.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
gold = lambda t, g=.13: [put(mus, marimba(q, .8), t+i*.08, g) for i, q in enumerate((67, 72, 76))]
rate = lambda i, q, g=.18: put(mus, marimba(q, .9), word(i)+.05, g)
band(.05, 1.15, ['C'], pick=.8, tune=.5); boom(1.2, 1.); pulse(1.3, word(11), ['Am'], .7); chord(word(11)+.05, 'Am', .8); chord(word(15), 'E', .6)
band(word(16), word(28)-.05, ['Dm', 'G'], pick=.8, mar=.5, bs=.5); boom(word(21)+.1, .9); gold(word(25), .1)
pulse(word(28), word(33)-.05, ['Am'], .7); gold(word(31)+.05, .12); pulse(word(33), word(38)-.3, ['E'], .8, True); boom(word(38)+.1, 1.3); chord(word(38)+.1, 'C', 1.); gold(word(38)+.25)
band(word(39), word(60)-.05, ['C', 'F'], pick=.95, mar=.7, bs=.7, dr=.35); rate(55, 79); [put(mus, marimba(q, .5), word(56)+i*.1, .1) for i, q in enumerate((72, 74, 76, 79))]
pulse(word(60), word(67)-.05, ['Am', 'F'], .8); boom(word(67)+.1, .9); rate(67, 77)
band(word(68), word(75)-.05, ['Dm', 'G'], pick=.7, bs=.6, dr=.3); [gold(word(i)+.1, .09) for i in (69, 71, 73)]
pulse(word(76), word(80)-.05, ['E'], .8); gold(word(78)+.1, .14); boom(e79 := word(79)+.4, .9)
band(word(80), word(89)-.05, ['Am', 'Dm'], pick=.7, bs=.5, mar=.5); pulse(word(89), word(96)-.05, ['E'], .6); gold(word(91)+.1, .11)
chord(word(97)+.05, 'F', .9); boom(word(97)+.1, .8); band(word(98), word(119)-.05, ['F', 'G', 'C'], pick=.95, tune=.5, mar=.7, bs=.7); rate(107, 79); rate(115, 77)
build(word(119), word(126)-.05, ['Am', 'F', 'G']); boom(word(123)+.15, .9); boom(word(126)+.1, 1.3); chord(word(126)+.05, 'C', 1.1); gold(word(126)+.2)
pulse(word(127), word(129), ['F'], .7); chord(word(129)+.05, 'F', .8); gold(word(129)+.15, .15); chord(word(131), 'G', .8); chord(word(133), 'C', 1.1)
LEVEL = 0.013; mus *= LEVEL
