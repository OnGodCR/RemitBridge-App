# Story 21: a shop bell of a tune. Two notes, one low and one a step up, are the markup: the shirt gets them, then the money gets the same two,
# only the second one comes back a little flat. The gold piece has its own three notes, and they come back when the tin is opened.
_word = word; word = lambda i: _word(i+cue['words'][0][3]+(1 if i > 62 else 0))  # from this story's first word; "exchange-rate" is two numbers
gold = lambda t, g=.13: [put(mus, marimba(q, .8), t+i*.08, g) for i, q in enumerate((67, 72, 76))]
pair = lambda a, b, lo, hi: (put(mus, marimba(lo, .9), word(a), .17), put(mus, marimba(hi, .9), word(b), .17))
pulse(.05, word(7)-.1, ['Am'], .8); chord(word(3), 'Am', .6); band(word(7), word(15)-.05, ['Dm', 'E'], pick=.8, mar=.5, bs=.5)
boom(word(16)+.05, 1.2); chord(word(16)+.05, 'C', 1.); gold(word(16)+.2)
band(word(17), word(32)-.05, ['C', 'F'], pick=.95, mar=.7, bs=.7, dr=.45); pair(26, 31, 60, 67); gold(word(31)+.42)
[put(mus, marimba(q, .5), word(i), .13) for i, q in ((33, 64), (34, 67), (36, 71))]; pulse(word(32), word(37)-.05, ['G'], .7); chord(word(37)+.05, 'C', .9)
band(word(38), word(52)-.05, ['C', 'F'], pick=.95, mar=.7, bs=.7, dr=.45); pair(41, 47, 60, 67); put(mus, marimba(66, .9), word(51), .19)
pulse(word(52), word(59), ['Am', 'F'], .8); gold(word(56), .11); boom(word(59)+.35, .8)
chord(word(60), 'F', .7); chord(word(62), 'G', .8); boom(word(63)+.05, 1.2); chord(word(63)+.05, 'C', 1.1); gold(word(63)+.2)
band(word(64), word(70)-.1, ['Dm', 'G'], pick=.8, mar=.8, bs=.6); [put(mus, marimba(q, .6), word(69)+i*.15, .14) for i, q in enumerate((64, 63))]
pulse(word(70), word(78)-.05, ['E'], .9, True); chord(word(78), 'C', 1.); gold(word(78)+.1, .15)
LEVEL = 0.013; mus *= LEVEL
