/* Teams section, layout B. Desktop: click a panel to open it.
   Phones and tablets: the three panels hold in place and the scroll closes one while it opens the next. */
(() => {
  const box = document.getElementById('tbx'); if (!box) return;
  const pin = box.firstElementChild, P = [...box.querySelectorAll('.tb1__p')].map(el => ({
    el, art: el.querySelector('.tb1__art'), btn: el.querySelector('.tb1__l'), txt: el.querySelector('.tb1__b') }));
  const small = matchMedia('(max-width:1000px)'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = 52, GAP = 6;                       /* closed panel height, gap */
  const HOLD = .2, MOVE = .55, REST = .25;     /* in screen heights */
  const STOPS = [0, HOLD + MOVE + REST / 2, HOLD * 2 + MOVE * 2 + REST];
  let scrub = false, vh = 0, open = 0, W = 0, top = 0, cur = 0, raf = 0, sel = -1, lastW = 0;

  const pick = i => { if (i === sel) return; sel = i;
    P.forEach((p, k) => { p.el.classList.toggle('on', k === i); p.btn.setAttribute('aria-expanded', k === i); }); };
  const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => a + (b - a) * t;

  const draw = () => {
    const a = ease((cur - HOLD) / MOVE), b = ease((cur - HOLD - MOVE - REST) / MOVE), w = [1 - a, a - b, b];
    P.forEach((p, i) => {
      const o = w[i], t = Math.min(1, Math.max(0, (o - .28) / .58));
      p.el.style.height = mix(C, open, o) + 'px';
      p.art.style.transform = `translate(${mix(p.x0, p.x1, o)}px,${mix(p.y0, p.y1, o)}px) scale(${mix(p.s, 1, o)})`;
      p.txt.style.opacity = t; p.txt.style.visibility = t ? 'visible' : 'hidden';
      p.txt.style.transform = `translateY(${(1 - o) * 28}px)`;
    });
    pick(w.indexOf(Math.max(...w)));
  };
  const want = () => Math.min(STOPS[2], Math.max(0, (top - box.getBoundingClientRect().top) / vh));
  const tick = () => {
    const t = want(); cur = calm ? t : cur + (t - cur) * .24;
    if (Math.abs(t - cur) < .0008) cur = t;
    draw(); raf = cur === t ? 0 : requestAnimationFrame(tick);
  };
  const kick = () => { if (scrub && !raf) raf = requestAnimationFrame(tick); };

  const clear = () => { scrub = false; box.classList.remove('scrub', 'tight'); box.removeAttribute('style');
    P.forEach(p => [p.el, p.art, p.txt].forEach(e => ['height', 'transform', 'opacity', 'visibility', 'top'].forEach(k => e.style.removeProperty(k)))); };
  const setup = () => {
    clear();
    if (small.matches) {
      box.classList.add('scrub');
      const H = pin.clientHeight; W = P[0].el.clientWidth; open = H - 2 * (C + GAP);
      const room = () => open - 20 - Math.max(...P.map(p => p.txt.offsetHeight));
      if (room() < 84) box.classList.add('tight');
      if (room() < 60) box.classList.remove('scrub', 'tight');   /* too short (phone on its side): tap to open */
      else {
        scrub = true; vh = innerHeight; top = parseFloat(getComputedStyle(pin).top);
        box.style.setProperty('--pin', H + 'px'); box.style.setProperty('--run', STOPS[2] * vh + 'px');
        P.forEach(p => {
          const r = p.art.getAttribute('width') / p.art.getAttribute('height'), y = open - 20 - p.txt.offsetHeight;
          let h;
          if (W > 640) { h = Math.min(open - 72, 380); p.x1 = W - h * r - 48; p.y1 = (open - h) / 2; }
          else if (y - 64 >= 150) { h = Math.min(y - 64, 270); p.x1 = (W - h * r) / 2; p.y1 = 50 + (y - 64 - h) / 2; }
          else { h = Math.min(y - 24, (W - 200) / r); p.x1 = W - h * r - 20; p.y1 = 14; }
          p.s = 42 / h; p.x0 = W - 42 * r - 18; p.y0 = 5;
          p.art.style.height = h + 'px'; p.txt.style.top = (W > 640 ? Math.max(56, y / 2 + 16) : y) + 'px';
        });
        cur = want(); draw(); return;
      }
      P.forEach(p => p.el.style.setProperty('--h', 300 + p.txt.offsetHeight + 24 + 'px'));
    }
    const k = Math.max(0, sel); sel = -1; pick(k);
  };
  P.forEach((p, i) => p.el.addEventListener('click', e => {
    if (e.target.closest('a')) return;
    if (!scrub) return pick(i);
    if (i !== sel) scrollTo({ top: scrollY + box.getBoundingClientRect().top - top + STOPS[i] * vh + 1, behavior: calm ? 'auto' : 'smooth' });
  }));
  addEventListener('scroll', kick, { passive: true });
  /* a phone's address bar sliding away changes only the height: leave the panels alone then */
  addEventListener('resize', () => { if (innerWidth !== lastW || !small.matches) { lastW = innerWidth; setup(); } });
  lastW = innerWidth; setup(); document.fonts.ready.then(setup);
})();
