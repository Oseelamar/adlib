/* Phones: the six "Every screen" features share one pinned frame. Scrolling moves to the next: its product card swipes up, its icon and text follow. */
(() => {
  const sec = document.querySelector('.is-reach2'); if (!sec || sec.dataset.phone !== 'pin' || !CSS.supports('overflow', 'clip')) return; // very old phones keep the stacked cards
  const grid = sec.querySelector('.rgrid'), cells = [...grid.querySelectorAll('.rcell')];
  const caps = cells.map(c => c.querySelector('.cap')), stages = cells.map((_, i) => sec.querySelector('.stage--r' + (i + 1)));
  const mq = matchMedia('(max-width: 760px) and (orientation: portrait)');
  let pin, win, reel, slots, box, on = false, cur = -1, raf = 0;

  const build = () => {
    pin = document.createElement('div'); pin.className = 'rpin';
    pin.innerHTML = '<div class="rpin__caps"></div><div class="rpin__win"><div class="rpin__grad" aria-hidden="true"></div><div class="rpin__reel" aria-hidden="true"></div></div>';
    box = pin.firstChild; win = pin.lastChild; reel = win.lastChild;
    slots = cells.map((_, i) => { const s = document.createElement('div'); s.className = 'rpin__slot'; s.style.top = i * 100 + '%'; s.style.bottom = -i * 100 + '%'; reel.append(s); return s; });
    window.adlGradMount && window.adlGradMount(win.firstChild, 'violet');
  };
  /* every product card fits the same window; a tall one is eased down on small phones */
  const fit = () => {
    if (!on) return;
    const room = win.clientHeight - 24;
    stages.forEach(s => {
      let f = 1;
      for (let k = 0; k < 4; k++) { s.style.setProperty('--fit', f); const h = s.offsetHeight * f; if (h <= room + 1) break; f *= room / h; }
    });
  };
  const show = i => {
    if (i === cur) return; cur = i;
    caps.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('was', k < i); });
    reel.style.setProperty('--at', i);
  };
  const read = () => {
    raf = 0; if (!on) return;
    const step = parseFloat(getComputedStyle(grid).getPropertyValue('--pin-step'));
    const gone = 78 - grid.getBoundingClientRect().top;
    show(Math.max(0, Math.min(cells.length - 1, Math.floor(gone / step + .12))));
  };
  const onScroll = () => { raf = raf || requestAnimationFrame(read); };

  const apply = () => {
    if (mq.matches === on) return; on = mq.matches;
    if (on) {
      if (!pin) { build(); new ResizeObserver(fit).observe(win); }
      grid.append(pin); caps.forEach(c => box.append(c)); stages.forEach((s, i) => slots[i].append(s));
      sec.classList.add('is-pin'); grid.removeAttribute('aria-hidden');
      addEventListener('scroll', onScroll, { passive: true }); cur = -1; read(); fit();
    } else {
      removeEventListener('scroll', onScroll); sec.classList.remove('is-pin'); grid.setAttribute('aria-hidden', 'true');
      caps.forEach((c, i) => { c.classList.remove('on', 'was'); cells[i].append(c); });
      stages.forEach((s, i) => { s.style.removeProperty('--fit'); if (pin.contains(s)) cells[i].prepend(s); });
      pin.remove();
    }
  };
  apply(); mq.addEventListener('change', apply);
  document.fonts && document.fonts.ready.then(fit);
})();
