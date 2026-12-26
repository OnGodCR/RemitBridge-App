# The mockup: hardly any music, so the tear is the loudest thing in it, then a little walk for the piece that leaves.
cue = {**cue, 'words': []}  # there are captions but no voice, so set the paper sounds as in a silent short
band(.1, 3.0, ['C', 'F'], pick=.7, tune=.4, mar=.6, bs=.6, dr=.4); pulse(3.2, 5.6, ['Am'], .5); band(8.4, 12.2, ['C', 'F'], pick=.6, mar=.6, bs=.5, dr=.3); pulse(12.5, 13.6, ['Am'], .7); chord(13.7, 'C', .8)
