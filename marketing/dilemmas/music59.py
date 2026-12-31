# Story 59: a slow waltz for a phone call. It never quite gets to the last note, the way "soon" doesn't, until her head comes through the curtain.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
note = lambda t, q, g=.13, d=1.: put(mus, marimba(q, d), t, g)
def run(t, notes, gap=.09, g=.12): [note(t+i*gap, q, g, .8) for i, q in enumerate(notes)]
SONG = (67, 72, 76, 74, 71, 67, 69, 72, 77, 76, 72)  # and then it should come home to 72, low and long
def hum(t, n=11, gap=.3, g=.12): [note(t+i*gap, q, g, 1.4) for i, q in enumerate(SONG[:n])]
band(.03, word(6)-.08, ['C', 'F'], pno=.8, half=True, pick=.5); hum(.1, 5)
for i in (6, 11, 12, 13, 15): note(word(i), 84, .08, .5); note(word(i)+.1, 84, .06, .5)
band(word(6), word(16)-.1, ['C', 'G'], pick=1, mar=.7, bs=.8, dr=.4); chord(word(16), 'Am', .5); run(word(20), (72, 76, 79), .1, .13)
band(word(21), word(24)-.05, ['F'], pick=.7, mar=.4, bs=.6); chord(word(24), 'G', .5); run(word(24), (79, 83), .12, .12)
band(word(26), word(36), ['Am', 'F', 'Dm'], pno=.8, half=True, pick=.5, bs=.5); [note(word(i), q, .13, 1.6) for i, q in ((29, 79), (33, 76), (36, 71))]; run(word(36)+.18, (67, 62), .16, .1)
pulse(word(37), word(39)-.04, ['E'], .8, True); chord(word(39), 'C', .6); run(word(39), (72, 76, 79), .08, .12)
band(word(43), word(50)-.1, ['F', 'G'], pick=1, mar=.8, bs=.8, dr=.5); run(word(45), (60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79), .11, .08)
pulse(word(50), word(58)-.05, ['Am', 'E'], .7, True); boom(word(58)+.05, .7)
band(word(59), word(70)-.08, ['C', 'F', 'G'], pick=1, tune=.4, mar=.7, bs=.8, dr=.4); chord(word(70), 'C', .7); run(word(70), (72, 76, 79, 84), .08, .13)
band(word(72), word(75)-.1, ['Am', 'F'], pno=.8, half=True, pick=.3); hum(word(72)+.1, 6, .34, .1)
band(word(75), word(80)-.08, ['C', 'F'], pno=1, half=True, pick=.5, bs=.6); note(word(77), 84, .12, 2.)
band(word(80), word(85)-.1, ['Dm', 'Am'], pno=1, half=True, pick=.3); note(word(83), 76, .13, 2.)
band(word(85), word(95)-.1, ['F', 'Am', 'G'], pno=.9, half=True, pick=.5, bs=.5); note(word(94), 79, .12, 1.6)
band(word(95), word(102)-.05, ['C', 'F'], pno=.6, pick=.9, tune=.4, mar=.7, bs=.8, dr=.4); band(word(102), word(111)-.08, ['C', 'F', 'G'], pick=1, tune=.8, mar=1, bs=.9, dr=.8)
band(word(111), word(116)-.05, ['F', 'G'], pno=.8, pick=.7, mar=.6, bs=.7); chord(word(116)+.05, 'G', .6)
run(word(117), (76, 74), .22, .14); chord(word(120), 'C', .8); note(word(120), 72, .17, 2.4); note(word(120)+.02, 60, .14, 2.4)
_t = np.arange(len(mus))/SR; mus *= .014*np.interp(_t, [0, word(6), word(21), word(37), word(50), word(59), word(72), word(80), word(95), word(102), word(117), len(mus)/SR], [.9, .95, .8, .85, .85, .95, .75, .8, .9, 1.05, 1, 1.])[:, None]; word = _word
