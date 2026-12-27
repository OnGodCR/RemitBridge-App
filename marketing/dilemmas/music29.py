# Story 29: a tiptoe tune, two notes at a time, for a call where everybody knows what's coming. The pause has no music in it at all. If you lend it there's a
# wedding band that starts over a little higher every year. If you don't, three notes get passed from mom to mom, louder each time, until the phone rings.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.15, d=1.: put(mus, marimba(q, d), t, g)
def run(t, notes, gap=.08, g=.11): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
def tiptoe(a, b, roots, g=1., gap=.26):
    i, t = 0, a
    while t < b-.05:
        q = roots[(i//8) % len(roots)]; k = [12, None, 15, None, 19, 18, 15, None][i % 8]
        if k is not None: note(t, q+k, .14*g, .5)
        if i % 4 == 0: put(mus, marimba(q, .9), t, .17*g)
        i, t = i+1, t+gap
tiptoe(.05, word(10)-.1, [45, 45, 50], 1.); boom(word(9)+.03, .9)
[tick(word(10)+i*.1, .25, 1500) for i in range(5)]; run(word(14), (76, 74, 72, 71, 69, 67), .11, .09)
tiptoe(word(19), word(28)-.3, [48, 53], .9); note(word(25)+.2, 84, .1); note(word(27)+.2, 84, .1)
chord(word(36), 'Am', .5); [note(word(37)+i*.3, 57+i*2, .09, .6) for i in range(5)]; boom(word(41)+.05, 1.2)
[note(t, q, .14) for t, q in ((word(42), 64), (word(42)+.45, 67), (word(44), 72))]; chord(word(44)+.02, 'C', .9)
band(word(45), word(51)-.1, ['F', 'C'], pick=.8, tune=.4, mar=.6, bs=.6)
tiptoe(word(51), word(60)-.1, [45, 50], .8); chord(word(60), 'E', .7); run(word(61), (64, 65, 67, 69, 71, 72, 74, 76), (word(66)-word(61))/7.5, .13)
boom(word(68)+.08, 1.2); tiptoe(word(69), word(71)-.05, [48], .8); run(word(71), (84, 79, 76, 72, 67, 60), .045, .12)
band(word(72), word(82)-.1, ['C', 'G'], pick=.7, mar=.7, bs=.7, dr=.3); boom(word(81)+.12, .7)
pulse(word(82), word(88)-.1, ['Am'], .5); [boom(word(i), .5) for i in (84, 85, 86)]; run(word(88), (67, 71, 74, 79), .05, .12)
band(word(92), word(100)-.1, ['F', 'G', 'Am', 'C'], pick=1., tune=.7, mar=1., bs=.9, dr=.9); boom(word(100)+.08, 1.2)
tiptoe(word(102), word(108)-.1, [45, 41], .8); chord(word(112)+.05, 'Am', .7); note(word(112), 88, .1)
[[note(word(i)+j*.13, q, g, .8) for j, q in enumerate((69, 72, 76))] for i, g in ((117, .08), (121, .12), (124, .18))]; pulse(word(114), word(127)-.1, ['Dm'], .5)
pulse(word(129), count-.1, ['Am'], .7, True); chord(word(129), 'Am', .7); countdown('Am')
_t = np.arange(len(mus))/SR; mus *= .013*np.interp(_t, [0, word(28)-.3, word(28)-.1, word(33), word(36), word(92), word(100), count], [1, 1, 0., 0., 1, .9, .9, 1.])[:, None]; word = _word
