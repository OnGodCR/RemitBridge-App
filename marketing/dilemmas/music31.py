# Story 31: a kitchen-table tune: fingertips on wood going long-short-short, and one string that keeps asking the same three-note question. You answer
# it high and cheerful ("it was free"), Dad answers it low. When the app's hand goes in the basket the string stops and only the fingertips stay.
# Forty years go by in four steps up. The last three notes are the question again, and this time it lands.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.15, d=1.: put(mus, marimba(q, d), t, g)
def hands(a, b, g=1., gap=.17):  # dha . tin na
    i, t = 0, a
    while t < b-.04:
        k = i % 8
        if k in (0, 3): put(mus, bass(43 if k else 36, .22), t, .26*g)
        if k in (2, 4, 6, 7): put(mus, tap(5 if k % 2 else 9)[:, None]*np.ones(2) if False else marimba(48 if k in (2, 6) else 55, .16), t, .1*g, -.3 if k % 2 else .3)
        i, t = i+1, t+gap
def ask(t, root=57, g=.2, gap=.16): [put(mus, pluck(root+q, 1.2, .35), t+i*gap, g) for i, q in enumerate((0, 3, 7))]
def run(t, notes, gap=.08, g=.11): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
hands(.02, word(13), 1.); ask(.1, 60); ask(word(8), 60); note(word(14), 79, .14)
ask(word(17), 57, .24, .2); boom(word(18), .5); chord(word(22), 'Am', .6)
hands(word(23), word(33), .8); ask(word(26), 72, .16, .1); run(word(28), (76, 79, 84, 88), .08, .12); note(word(32), 84, .12)
boom(word(38), .9); ask(word(39), 45, .26, .2); chord(word(40), 'Dm', .7)
[note(word(41)+i*.3, q, .1) for i, q in enumerate((64, 62, 60))]; run(word(44)+.12, (72, 76, 79), .08, .12)
hands(word(45), word(57), .75); note(word(50), 79, .12); boom(word(58)+.05, 1.); chord(word(59), 'E', .8)
hands(word(61), word(72), .55, .2); run(word(65), (69, 65, 62), .1, .12); note(word(72), 52, .12, 1.4)
ask(word(75), 62, .18); [note(word(80)+i*.12, q, .1) for i, q in enumerate((74, 70))]; [note(word(82)+i*.12, q, .1) for i, q in enumerate((70, 75))]
hands(word(83), word(91), 1.1, .15); [ask(t, q, .2, .07) for t, q in zip((word(83), word(86), word(88), word(89)+.15), (57, 60, 63, 67))]
pulse(word(91), word(98)-.1, ['Am'], .7, True); boom(word(95), .7); boom(word(99)+.03, .8); run(word(99)+.1, (76, 72, 79, 84), .08, .12)
hands(word(100), word(114), .85); boom(word(106)+.05, .6); chord(word(106)+.05, 'C', .8); note(word(109), 79, .1); boom(word(113)+.05, .7)
ask(word(119), 57, .24, .17); run(word(122), (72, 76, 79), .1, .11)
hands(word(124), word(129), .7, .19); [note(word(127)+i*.17, q, .15) for i, q in enumerate((60, 64, 67))]; ask(word(129)+.45, 60, .24, .16); chord(word(129)+.95, 'C', .9)
_t = np.arange(len(mus))/SR; mus *= .013*np.interp(_t, [0, word(57), word(58), word(61), word(74), word(83), len(mus)/SR], [1, .85, .6, .65, .6, 1, 1.])[:, None]; word = _word
