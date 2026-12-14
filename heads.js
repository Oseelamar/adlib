/* Headings marked data-rise: words are wrapped, measured into lines, and each line rises in turn the first time you reach it.
   data-rise="250" waits that many milliseconds first. The original markup goes back once the movement ends. */
(() => {
  const H = [...document.querySelectorAll('[data-rise]')];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { H.forEach(h => h.classList.add('ready')); return; }
  const LINE = 130, WORD = 38;
  const box = node => { const w = document.createElement('span'), i = document.createElement('span'); w.className = 'hrise'; i.append(node); w.append(i); return w; };
  const split = el => [...el.childNodes].forEach(n => {
    if (n.nodeType === 3) {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => { if (t) f.append(/\S/.test(t) ? box(document.createTextNode(t)) : document.createTextNode(t)); });
      n.replaceWith(f);
    } else if (n.nodeType === 1 && n.tagName !== 'BR') {
      if (getComputedStyle(n).display.includes('flex')) { const m = document.createComment(''); n.before(m); m.replaceWith(box(n)); }
      else split(n);
    }
  });
  H.forEach(h => { h._was = h.innerHTML; split(h); h.classList.add('ready'); });
  const play = h => {
    let top = null, line = -1, k = 0, last = 0; const wait = +h.dataset.rise || 0, W = [...h.querySelectorAll('.hrise')];
    W.map(w => w.getBoundingClientRect()).forEach((r, i) => {
      const mid = r.top + r.height / 2;
      if (top === null || Math.abs(mid - top) > r.height * .45) { line++; k = 0; top = mid; }
      last = wait + line * LINE + k++ * WORD; W[i].style.setProperty('--w', last + 'ms');
    });
    h.classList.add('play');
    setTimeout(() => { h.innerHTML = h._was; h.classList.remove('play'); }, last + 1300);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); play(e.target); } }), { rootMargin: '0px 0px -14% 0px', threshold: .2 });
  Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(r => setTimeout(r, 900))]).then(() => H.forEach(h => io.observe(h)));
})();
