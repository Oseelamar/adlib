/* Phones: the six "Every screen" features share one pinned frame. The product cards ride a reel that follows the scroll,
   pausing on each card; the icon and text change as each one settles. */
(() => {
  const sec = document.querySelector('.is-reach2');
  if (!sec || sec.dataset.phone !== 'pin' || !CSS.supports('overflow', 'clip')) return; // very old phones keep the stacked cards
  const grid = sec.querySelector('.rgrid'), cells = [...grid.querySelectorAll('.rcell')];
  const caps = cells.map(c => c.querySelector('.cap')), stages = cells.map((_, i) => sec.querySelector('.stage--r' + (i + 1)));
  const panels = stages.map(s => s.querySelector('.rpanel')), notes = stages.map(s => s.querySelector('.rnote'));
  const mq = matchMedia('(max-width: 760px) and (orientation: portrait)');
  const PAD = 14, TOP = 78, BOTTOM = 18;
  let last = 0, pin, box, win, reel, slots, on = false, cap = -1, shown = 0, goal = 0, raf = 0, lastW = 0;

  const build = () => {
    pin = document.createElement('div'); pin.className = 'rpin';
    pin.innerHTML = '<div class="rpin__caps"></div><div class="rpin__win"><div class="rpin__reel" aria-hidden="true"></div></div>';
    box = pin.firstChild; win = pin.lastChild; reel = win.firstChild;
    slots = cells.map((_, i) => { const s = document.createElement('div'); s.className = 'rpin__slot'; s.style.top = i * 100 + '%'; reel.append(s); return s; });
  };
  const screenH = () => { const p = document.createElement('div'); p.style.cssText = 'position:fixed;top:0;height:100vh;height:100svh;visibility:hidden'; document.body.append(p); const h = p.offsetHeight; p.remove(); return h; };

  /* one height for every card, equal space all round it, and the whole frame fits the screen */
  const layout = () => {
    if (!on) return;
    const W = win.clientWidth, room = screenH() - TOP - BOTTOM - box.offsetHeight - 6;
    let f = 1, P = 0;
    for (let k = 0; k < 4; k++) {
      const cw = (W - PAD * 2) / f;
      stages.forEach(s => { s.style.setProperty('--cw', cw + 'px'); s.style.setProperty('--fit', f); s.style.removeProperty('--ph'); });
      P = Math.max(...panels.map(p => p.offsetHeight));
      const nf = Math.min(1, (room - PAD * 2) / P);
      if (Math.abs(nf - f) < .005) break; f = nf;
    }
    stages.forEach(s => s.style.setProperty('--ph', P + 'px'));
    const H = box.offsetHeight + P * f + PAD * 2 + 6;
    grid.style.setProperty('--pin-h', H + 'px');
    grid.style.setProperty('--pin-top', TOP + Math.max(0, (room + box.offsetHeight + 6 - H) / 2) + 'px');
    tick();
  };

  const setCap = i => {
    if (i === cap) return; cap = i;
    caps.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('was', k < i); });
  };
  /* where the reel should be: still for the first part of each step, then an eased glide to the next card */
  const target = () => {
    const step = parseFloat(getComputedStyle(grid).getPropertyValue('--pin-step'));
    const q = Math.max(0, (parseFloat(grid.style.getPropertyValue('--pin-top')) || TOP) - grid.getBoundingClientRect().top) / step;
    const k = Math.floor(q), t = Math.min(1, Math.max(0, (q - k - .3) / .7)), s = t * t * (3 - 2 * t);
    return Math.min(cells.length - 1, k + s);
  };
  const paint = () => { reel.style.transform = `translate3d(0,${-shown * 100}%,0)`; setCap(Math.round(shown)); };
  const tick = () => {
    raf = 0; if (!on) return;
    goal = target();
    const now = performance.now(), dt = Math.min(64, now - (last || now - 16)); last = now;
    shown += (goal - shown) * (1 - Math.exp(-dt / 70)); // same glide at any frame rate
    if (Math.abs(goal - shown) < .001) { shown = goal; last = 0; } else raf = requestAnimationFrame(tick);
    paint();
  };
  const onScroll = () => { raf = raf || requestAnimationFrame(tick); };

  const apply = () => {
    if (mq.matches === on) return; on = mq.matches;
    if (on) {
      if (!pin) { build(); new ResizeObserver(() => { if (win.clientWidth !== lastW) { lastW = win.clientWidth; layout(); } }).observe(win); }
      grid.append(pin); caps.forEach(c => box.append(c)); stages.forEach((s, i) => slots[i].append(s));
      notes.forEach((n, i) => n && panels[i].append(n));
      sec.classList.add('is-pin'); grid.removeAttribute('aria-hidden');
      addEventListener('scroll', onScroll, { passive: true });
      shown = goal = 0; cap = -1; lastW = 0; layout(); shown = target(); paint();
    } else {
      removeEventListener('scroll', onScroll); sec.classList.remove('is-pin'); grid.setAttribute('aria-hidden', 'true');
      grid.style.removeProperty('--pin-h'); grid.style.removeProperty('--pin-top');
      notes.forEach((n, i) => n && panels[i].after(n));
      caps.forEach((c, i) => { c.classList.remove('on', 'was'); cells[i].append(c); });
      stages.forEach((s, i) => { ['--cw', '--fit', '--ph'].forEach(v => s.style.removeProperty(v)); if (pin.contains(s)) cells[i].prepend(s); });
      pin.remove();
    }
  };
  apply(); mq.addEventListener('change', apply);
  document.fonts && document.fonts.ready.then(layout);
})();

/* Reclaim cards on phones: dots under the row show which card is in view */
(() => {
  const row = document.querySelector('.pm'); if (!row) return;
  const cards = [...row.children], dots = document.createElement('div');
  dots.className = 'pm__dots';
  dots.innerHTML = cards.map((c, i) => `<button type="button" aria-label="Show card ${i + 1} of ${cards.length}"></button>`).join('');
  row.after(dots);
  const btns = [...dots.children];
  let cur = -1;
  const sync = () => {
    const mid = row.scrollLeft + row.clientWidth / 2;
    let i = 0, best = 1e9;
    cards.forEach((c, k) => { const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid); if (d < best) { best = d; i = k; } });
    if (row.scrollLeft + row.clientWidth >= row.scrollWidth - 4) i = cards.length - 1;
    if (i !== cur) { cur = i; btns.forEach((b, k) => b.setAttribute('aria-current', k === i)); }
  };
  btns.forEach((b, i) => b.addEventListener('click', () => row.scrollTo({ left: cards[i].offsetLeft - (row.clientWidth - cards[i].offsetWidth) / 2, behavior: 'smooth' })));
  row.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  addEventListener('resize', sync); sync();
})();
