// The blog's search box and filters, and the contents list that follows the page. Without this
// script the box stays hidden and every post is still there.
const find = document.querySelector('.find');
if (find) {
  find.hidden = false;
  const box = find.querySelector('input');
  const buttons = [...find.querySelectorAll('button')];
  const rows = [...document.querySelectorAll('.list li')];
  let kind = '';
  const show = () => {
    const words = box.value.toLowerCase().split(/\s+/).filter(Boolean);
    for (const row of rows) {
      const text = row.querySelector('b').textContent.toLowerCase();
      row.hidden = Boolean(kind && row.dataset.kind !== kind) || !words.every((w) => text.includes(w));
    }
    for (const section of document.querySelectorAll('.list section:not(.get)')) section.hidden = !section.querySelector('li:not([hidden])');
    document.querySelector('.none').hidden = rows.some((row) => !row.hidden);
  };
  box.addEventListener('input', show);
  for (const button of buttons) {
    button.addEventListener('click', () => {
      kind = button.dataset.kind;
      for (const b of buttons) b.setAttribute('aria-pressed', String(b === button));
      show();
    });
  }
}

const links = [...document.querySelectorAll('.toc a')];
if (links.length) {
  const heads = links.map((a) => document.getElementById(a.hash.slice(1)));
  const mark = () => {
    let now = 0;
    heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 160) now = i; });
    links.forEach((a, i) => a.classList.toggle('on', i === now));
  };
  addEventListener('scroll', mark, { passive: true });
  mark();
}
