# Story 11: a light walk home. The clerk gets a stiff little march, the word unfolds with a run up the marimba, the trip opens up, and the goat gets three silly notes.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # this story counts from its own first word
band(.05, word(12)-.1, ['C', 'F'], pick=.9, bs=.6, mar=.5); pulse(word(12), word(19), ['Dm', 'Am'], .8); boom(word(16)+.05, .7)
[put(mus, marimba(q, .5), word(20)+.05+i*.06, .12) for i, q in enumerate((60, 62, 64, 65, 67, 69, 71, 72, 74, 76))]; boom(word(22)+.1, .9); chord(word(22)+.12, 'G', .7)
[tick(word(23)+i*.3, .35, 1500) for i in range(3)]
band(word(25), word(36)-.05, ['F', 'C'], pick=1, tune=.5, bs=.8, mar=.7, dr=.6); band(word(36), word(46), ['Am', 'F', 'C'], pno=.8, pick=.6, bs=.6, dr=.3)
band(word(46), word(50)-.12, ['F', 'C'], pick=.8, mar=.6, bs=.6); [put(mus, marimba(q, .8), word(50)+.02+i*.16, .15) for i, q in enumerate((55, 54, 48))]
pulse(word(51), word(55)-.1, ['Dm'], .7); boom(word(55)+.03, 1.2); chord(word(55)+.05, 'C', .8)
band(word(56), word(71), ['F', 'G', 'C'], pick=.9, tune=.5, mar=.7, bs=.8, dr=.7); [put(mus, marimba(q, .8), word(71)+.14+i*.16, .15) for i, q in enumerate((55, 54, 48, 60))]; chord(word(71)+.75, 'C', .7)
LEVEL = 0.013; mus *= LEVEL
