# Story 52: a quick little tune that asks the same two notes over and over, going up, like a question. It gets busier the more you text, and then there's
# an hour with only a clock in it. The guy in the pool gets four bars of holiday. When the groceries land the two notes finally come down and answer.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.13, d=1.: put(mus, marimba(q, d), t, g)
def run(t, notes, gap=.09, g=.12): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
def asks(a, b, r=72, g=.12, gap=.5):  # did it? did it? did it?
    t = a
    while t < b-.12: note(t, r, g, .4); note(t+.12, r+5, g, .6); t += gap
band(.03, word(9)-.1, ['C', 'F'], pick=.8, tune=.4, mar=.6, bs=.7); run(word(6), (72, 77), .12, .13)
band(word(9), word(16)-.1, ['Am', 'G'], pick=1, mar=.7, bs=.8, dr=.5); asks(word(10), word(16)-.1, 72, .11, .32)
chord(word(16), 'F', .6); run(word(18), (72, 77, 79, 84), .09, .14)
band(word(19), word(30)-.1, ['C', 'F', 'G'], pick=.7, mar=.5, bs=.7); run(word(29)+.36, (72, 77), .1, .12)
pulse(word(30), word(41)-.08, ['Am', 'F'], .7, True); chord(word(41)+.05, 'C', .6); note(word(41)+.1, 84, .13, 1.4)
band(word(42), word(49), ['Am', 'G'], pick=.9, mar=.6, bs=.8, dr=.4); run(word(49), (72, 77, 72, 77), .1, .14)
boom(word(50)+.02, .7); note(word(57), 60, .1, 1.8); chord(word(58), 'Am', .3); note(word(61)+.1, 81, .08, 1.5)
pulse(word(63), word(68)-.08, ['Dm', 'E'], .8, True); boom(word(68)+.05, .9); band(word(70), word(75)-.05, ['Am', 'E'], pick=1, mar=.6, bs=.8, dr=.5)
band(word(75), word(78)-.12, ['C', 'F'], pick=1, tune=.9, mar=1, bs=.9, dr=.9); run(word(75), (76, 79, 81, 84, 81, 79), .13, .1)
pulse(word(78), word(83)-.05, ['E'], .6, True); note(word(83)+.2, 84, .12, 1.6)
band(word(85), word(94)-.12, ['C', 'F'], pno=.7, pick=.7, mar=.6, bs=.7); boom(word(94)+.04, .8); run(word(94)+.06, (72, 76, 79, 84), .07, .13)
band(word(95), word(101)-.1, ['F', 'C'], pno=.8, half=True, pick=.4)
band(word(101), word(111)-.1, ['Am', 'F', 'C'], pno=1, half=True, pick=.5, bs=.6); run(word(109), (77, 72), .16, .13)
band(word(111), word(118)-.05, ['F', 'G'], pno=.8, pick=1, tune=.6, mar=.8, bs=.8, dr=.5); chord(word(118), 'C', .7); run(word(118)+.5, (77, 72), .16, .14)
_t = np.arange(len(mus))/SR; mus *= .014*np.interp(_t, [0, word(9), word(16), word(19), word(42), word(50), word(63), word(75), word(78), word(95), word(111), len(mus)/SR], [.95, .85, 1, .8, .9, 1, .85, 1.1, .85, .85, 1, 1.])[:, None]; word = _word
