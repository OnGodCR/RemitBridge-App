// The landing page's movement (DECISIONS.md D236). Runs only when the first script on the page
// has put "motion" on <html>. motion.css says what each step looks like; this only says when.
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('motion')) return;
  window.remitMotion = true;
  var all = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  // Things that rise in as you reach them. Neighbours in a list arrive one after another.
  var waiting = all('.landing section:not(.hero) :is(h2, .lead, .card, .tool-row > li, .trailer, .qa, .badges, .scene, .fact, .door, .delete, .band, .rooms > li, .way, .tip, .world, .stat, .honest > div)');
  waiting.forEach(function (el) {
    if (el.matches('.card, .tool-row > li, .scene, .fact, .door, .rooms > li, .way, .tip, .stat')) el.style.setProperty('--i', Array.prototype.indexOf.call(el.parentNode.children, el) % 5);
    el.classList.add('rise');
  });

  // Milliseconds to wait before each step; after the last, a rest and then the start again.
  var demos = [
    ['.d-compare', [2200, 220, 220, 600, 500, 1500, 350], 4200],
    ['.d-scan', [600, 800, 900, 800], 4200],
    ['.d-chat', [600, 900, 1500], 5200],
    ['.d-remmy', [600, 700, 1500, 500, 600], 5200],
    ['.d-learn', [1800, 350, 2200, 350], 3000],
  ].map(function (d) {
    return { el: document.querySelector(d[0]), waits: d[1], rest: d[2], step: 0, timer: 0, on: false };
  }).filter(function (d) { return d.el; });
  var paused = false;

  function next(d) {
    clearTimeout(d.timer);
    if (!d.on || paused) return;
    var last = d.step >= d.waits.length;
    d.timer = setTimeout(function () {
      if (last) {
        for (var i = 1; i <= d.waits.length; i++) d.el.classList.remove('s' + i);
        d.step = 0;
      } else d.el.classList.add('s' + ++d.step);
      next(d);
    }, last ? d.rest : d.waits[d.step]);
  }

  // Measured, not observed: a scroll event or an IntersectionObserver can stay silent in some
  // in-app browsers, which would leave the page blank, so a slow check backs the listener up.
  var header = document.querySelector('header');
  function look() {
    var h = window.innerHeight;
    header.classList.toggle('scrolled', window.scrollY > 8);
    waiting = waiting.filter(function (el) {
      if (el.getBoundingClientRect().top > h * 0.9) return true;
      el.classList.add('in');
      return false;
    });
    demos.forEach(function (d) {
      var r = d.el.getBoundingClientRect(), on = r.top < h * 0.75 && r.bottom > h * 0.2;
      if (on !== d.on) { d.on = on; next(d); }
    });
  }
  var due = false;
  function soon() { if (!due) { due = true; setTimeout(function () { due = false; look(); }, 50); } }
  window.addEventListener('scroll', soon, { passive: true });
  window.addEventListener('resize', soon);
  setInterval(look, 500);
  look();

  // Someone tabbing ahead must not land on something still hidden.
  document.addEventListener('focusin', function (e) { var r = e.target.closest('.rise'); if (r) r.classList.add('in'); });

  var buttons = all('.pause');
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      paused = !paused;
      root.classList.toggle('paused', paused);
      buttons.forEach(function (x) { x.setAttribute('aria-label', paused ? 'Play the animations' : 'Pause the animations'); });
      demos.forEach(next);
    });
  });
})();
