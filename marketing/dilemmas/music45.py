# Story 45: one sneaky tune the whole way, tiptoeing in a minor key and never stopping for the secrets. It only goes quiet when she went to the doctor and
# doesn't want him to worry.
_word = word; word = lambda i: _word(i+cue['words'][0][3])  # from this story's first word
song(.03, word(42)-.05, (0, ['Am', 'F'], dict(dr=.35)), (word(29), ['F', 'G', 'C'], dict(dr=.4, tune=.4)))
[fill(word(i), k) for i, k in ((3, 3), (14, 3), (35, 5))]; fill(word(41), 3, False); boom(word(38), .7)
song(word(55)-.05, cue['dur'], (0, ['C', 'G'], dict(dr=.5, tune=.5)), (word(61), ['Am', 'F'], dict(dr=.35)), (word(95), ['Am', 'E'], dict(dr=.5)), (word(111), ['C', 'F'], dict(dr=.5, tune=.5)))
[fill(word(i), k) for i, k in ((59, 4), (82, 3), (118, 4), (121, 4))]; boom(word(93), .6); boom(word(103), .8); word = _word
