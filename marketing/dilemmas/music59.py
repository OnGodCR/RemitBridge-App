# Story 59: one easy tune for a phone call, the same all the way through every "soon". When she's telling you your room's still there it's only a slow
# piano, a long way back, and the tune comes in again on "that's okay".
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
song(.03, word(72)-.1, (0, ['C', 'F', 'Am', 'G'], dict(pno=.4, dr=.3)), (word(43), ['F', 'G'], dict(pno=.4, dr=.45, tune=.4)), (word(50), ['Am', 'F'], dict(pno=.4, dr=.35)), (word(59), ['C', 'F', 'G'], dict(pno=.4, dr=.4, tune=.4)))
[fill(word(i), k) for i, k in ((4, 3), (24, 4), (47, 5), (70, 4))]; boom(word(58)+.05, .5)
SAD = .4; [chord(word(72)+.2+i*2.4, c, .8) for i, c in enumerate(('F', 'Am', 'F'))]
song(word(93)-.05, cue['dur'], (0, ['C', 'F'], dict(pno=.4, dr=.35)), (word(102), ['C', 'F', 'G'], dict(pno=.3, dr=.5, tune=.6)), (word(117), ['C'], dict(pno=.5, dr=.3)))
[fill(word(i), k) for i, k in ((102, 4), (116, 4), (120, 4))]; word = _word
