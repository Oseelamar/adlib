/* Drop-downs: hover or click on desktop, tap on tablets, accordion inside the burger menu on phones */
(() => {
  const nav = document.getElementById('nav'), mega = document.getElementById('mega'), pane = mega.firstElementChild;
  const T = [...nav.querySelectorAll('.nav__t')], M = T.map(t => document.getElementById(t.getAttribute('aria-controls')));
  const phone = matchMedia('(max-width:760px)');
  let cur = -1, off = 0, hide = 0;
  const mark = () => { T.forEach((t, k) => t.setAttribute('aria-expanded', k === cur)); M.forEach((m, k) => m.classList.toggle('on', k === cur)); };

  const open = i => {
    clearTimeout(off); clearTimeout(hide);
    if (phone.matches || i === cur) return;
    const gliding = cur > -1 && mega.classList.contains('on');
    mega.hidden = false; cur = i; mark(); nav.classList.add('has-open');
    const m = M[i], w = m.offsetWidth, t = T[i].getBoundingClientRect(), vw = document.documentElement.clientWidth,
      bar = nav.firstElementChild.getBoundingClientRect(), lo = bar.width >= w ? bar.left : 16, hi = bar.width >= w ? bar.right : vw - 16;
    mega.classList.toggle('move', gliding);
    mega.style.left = Math.round(Math.max(lo, Math.min(hi - w, t.left + t.width / 2 - w / 2))) + 'px';
    pane.style.width = w + 'px'; pane.style.height = m.offsetHeight + 'px';
    if (!gliding) mega.offsetWidth;
    mega.classList.add('on');
  };
  const close = () => {
    clearTimeout(off); if (cur < 0 || phone.matches) return;
    T.forEach(t => t.setAttribute('aria-expanded', false)); cur = -1; mega.classList.remove('on', 'move'); nav.classList.remove('has-open');
    hide = setTimeout(() => { mega.hidden = true; mark(); }, 260);
  };
  const later = () => { clearTimeout(off); off = setTimeout(close, 180); };
  const mouse = f => e => { if (e.pointerType === 'mouse' && !phone.matches) f(); };

  T.forEach((t, i) => {
    let at = 0;
    t.addEventListener('pointerenter', mouse(() => { if (cur !== i) at = performance.now(); open(i); }));
    t.addEventListener('pointerleave', mouse(later));
    t.addEventListener('click', () => {
      if (phone.matches) { cur = cur === i ? -1 : i; mark(); M.forEach((m, k) => m.parentNode.classList.toggle('on', k === cur)); return; }
      /* a click straight after hovering must not close what the hover just opened */
      if (cur === i && performance.now() - at > 400) close(); else open(i);
    });
    t.addEventListener('keydown', e => { if (e.key === 'ArrowDown' && !phone.matches) { e.preventDefault(); open(i); M[i].querySelector('a').focus(); } });
  });
  mega.addEventListener('pointerenter', mouse(() => clearTimeout(off)));
  mega.addEventListener('pointerleave', mouse(later));
  [...nav.querySelectorAll('.nav__links>a')].forEach(a => a.addEventListener('pointerenter', mouse(later)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && cur > -1 && !phone.matches) { const t = T[cur]; close(); if (mega.contains(document.activeElement)) t.focus(); } });
  document.addEventListener('pointerdown', e => { if (!nav.contains(e.target)) close(); });
  nav.addEventListener('focusout', e => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) close(); });
  M.forEach((m, i) => m.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; e.preventDefault();
    const A = [...m.querySelectorAll('a')], k = A.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1); (A[k] || T[i]).focus();
  }));

  /* the same menus move into the burger list on phones and back into the panel on wider screens */
  const place = () => {
    cur = -1; mark(); mega.hidden = true; mega.classList.remove('on', 'move'); nav.classList.remove('has-open');
    M.forEach((m, i) => {
      const x = m.parentNode.classList.contains('mmx') ? m.parentNode : null;
      if (phone.matches && !x) { const d = document.createElement('div'); d.className = 'mmx'; d.append(m); T[i].after(d); }
      if (!phone.matches && x) { pane.append(m); x.remove(); }
    });
  };
  place(); phone.addEventListener('change', place);
  addEventListener('resize', () => { if (!phone.matches) close(); });
})();
