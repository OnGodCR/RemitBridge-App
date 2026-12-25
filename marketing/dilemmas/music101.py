# True or false: a light bounce, the clock, a hit on FALSE, then sneaky while the scissors work.
band(.05, 2.4, ['C', 'F'], pick=1, tune=.6, mar=.9, bs=.9, dr=.7); pulse(2.5, 3.4, ['Dm'], .8, True); countdown('F'); mus[int(3.5*SR):int(6.6*SR)] *= .7
boom(6.62, 1.); pulse(7.7, 9.1, ['Am'], .9); band(9.2, 11.15, ['F', 'C'], pick=.8, mar=.8, bs=.8, dr=.6); chord(11.25, 'Dm', .9); band(11.9, 13.5, ['G'], pno=.8, pick=.5)
band(13.6, 15.6, ['C', 'G'], pick=1, tune=.6, mar=1, bs=.9, dr=.8); chord(15.6, 'C', 1.)
