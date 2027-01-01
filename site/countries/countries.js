// The country pages: two quotes compared as someone types, and a count of store button taps.
(function () {
  var form = document.querySelector('.quotes');
  if (form) {
    var el = function (id) { return document.getElementById(id); };
    var num = function (id) { var t = el(id).value.replace(/[,\s$]/g, ''); return /^\d*\.?\d+$|^\d+\.$/.test(t) ? parseFloat(t) : NaN; };
    var show = function (n) { return form.dataset.sign + Math.round(n).toLocaleString('en-US'); };
    var cards = form.querySelectorAll('.quote'), verdict = el('verdict');
    var work = function () {
      // The formula in packages/formula: the fee comes off first, then the rate applies.
      var out = [0, 1].map(function (i) { var n = (num('sent') - num('fee' + i)) * num('rate' + i); return n > 0 && isFinite(n) ? n : NaN; });
      out.forEach(function (n, i) { el('out' + i).textContent = isNaN(n) ? '–' : show(n); });
      var known = !isNaN(out[0]) && !isNaN(out[1]), gap = Math.abs(out[0] - out[1]);
      var tie = known && Math.round(gap) === 0, best = out[0] > out[1] ? 0 : 1;
      cards.forEach(function (c, i) { c.classList.toggle('best', known && !tie && i === best); });
      verdict.textContent = '';
      if (!known) verdict.textContent = 'Fill in both quotes to compare them.';
      else if (tie) verdict.textContent = 'Both get the same amount to your family.';
      else {
        var b = document.createElement('b');
        b.textContent = show(gap);
        verdict.append('Quote ' + 'AB'[best] + ' gets ', b, ' more to your family.');
      }
    };
    form.addEventListener('input', work);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    work();
  }

  // The year's rates: the week nearest the pointer.
  var plot = document.querySelector('.plot');
  if (plot) {
    var days = JSON.parse(plot.dataset.days), here = document.createElement('span'), tip = document.createElement('b');
    here.className = 'here';
    here.hidden = true;
    here.append(tip);
    plot.append(here);
    plot.addEventListener('pointermove', function (e) {
      var box = plot.getBoundingClientRect(), x = ((e.clientX - box.left) / box.width) * 100;
      var d = days.reduce(function (a, b) { return Math.abs(b[2] - x) < Math.abs(a[2] - x) ? b : a; });
      here.style.left = d[2] + '%';
      here.style.top = d[3] + '%';
      here.className = 'here' + (d[2] < 22 ? ' left' : d[2] > 78 ? ' right' : '');
      tip.textContent = new Date(plot.dataset.year + '-' + d[0] + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ': ' + plot.dataset.sign + Math.round(d[1] * 1000).toLocaleString('en-US');
      here.hidden = false;
    });
    plot.addEventListener('pointerleave', function () { here.hidden = true; });
  }

  // Which page a store button was tapped on, in our own events table (D31). One random id for each
  // tap, so taps can't be joined into a person. Visits are counted by Vercel, like every page.
  if (location.hostname !== 'app.remitbridgelabs.org') return;
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a.appstore, a.play');
    if (!a) return;
    try {
      fetch('https://gmzljjdnwndvqciqicbx.supabase.co/rest/v1/events', {
        method: 'POST',
        keepalive: true,
        headers: { apikey: 'sb_publishable_nL6FCgvhgd7_PkvVG_yNIQ_n6tctgr5', 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify({ install_id: crypto.randomUUID(), name: 'store_tapped', props: { page: document.body.dataset.country, store: a.classList.contains('play') ? 'google' : 'apple' }, platform: 'web' }),
      }).catch(function () {});
    } catch (x) { /* counting must never stop the link */ }
  });
})();
