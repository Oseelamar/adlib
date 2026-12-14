/* AdLib v2: entrance, scroll reveals, sticky nav, tabs, the walking parade */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* hero entrance, then the DSP Sync toggles switch on one by one */
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('loaded')));
  $$('.float--sync div').forEach((row, i) => setTimeout(() => row.classList.add('is-on'), calm ? 0 : 1300 + i * 180));

  /* nav tucks into a floating bar once you scroll */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('is-stuck', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $('#burger').addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    $('#burger').setAttribute('aria-expanded', open);
  });
  $$('#navLinks a').forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); $('#burger').setAttribute('aria-expanded', false); }));

  /* scroll-in entrance for every section */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* switches and ticks inside a UI card turn on in sequence */
  const playUi = ui => {
    const items = $$('.sync div, .ticks li', ui);
    items.forEach(el => el.classList.remove('is-on'));
    items.forEach((el, i) => setTimeout(() => el.classList.add('is-on'), calm ? 0 : 260 + i * 150));
  };

  /* accessible tabs with arrow keys */
  const tabs = (list, onPick) => {
    const btns = $$('[role=tab]', list);
    const pick = (i, focus) => {
      btns.forEach((b, k) => { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      if (focus) btns[i].focus();
      onPick(i);
    };
    btns.forEach((b, i) => {
      b.addEventListener('click', () => pick(i));
      b.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); pick((i + d + btns.length) % btns.length, true); }
      });
    });
    return pick;
  };

  /* platform: copy on the left, matching product card on the right (only on pages that still have it) */
  if ($('#ptabs')) {
  const texts = $$('.ptext'), uis = $$('.ui');
  let pIdx = 0, userPicked = false;
  const pickPlatform = tabs($('#ptabs'), i => {
    pIdx = i;
    texts.forEach((t, k) => t.classList.toggle('on', k === i));
    uis.forEach((u, k) => u.classList.toggle('on', k === i));
    playUi(uis[i]);
    const b = $$('#ptabs [role=tab]')[i];
    b.parentElement.scrollTo({ left: b.offsetLeft - 16, behavior: calm ? 'auto' : 'smooth' });
  });
  $('#ptabs').addEventListener('click', () => { userPicked = true; }, true);

  /* the panel plays its first card when it scrolls in, then steps through until someone picks a tab */
  const panel = $('.panel');
  let timer;
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (!e.isIntersecting) return;
    if (!panel.dataset.seen) { panel.dataset.seen = 1; playUi(uis[0]); }
    if (!calm) timer = setInterval(() => { if (!userPicked) pickPlatform((pIdx + 1) % uis.length); else clearInterval(timer); }, 6000);
  }, { threshold: .45 }).observe(panel);

  /* the wave loop behind the panel plays only while it is on screen, and stays still for reduced motion */
  const wave = $('#waveBg');
  if (wave && !calm) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { wave.preload = 'auto'; wave.play().catch(() => {}); }
      else wave.pause();
    }, { rootMargin: '200px 0px' }).observe(wave);
  }

  }

  /* white-label card: try a brand colour */
  $$('#brandUi .swatches button').forEach(b => b.addEventListener('click', () => {
    $$('#brandUi .swatches button').forEach(x => x.classList.toggle('on', x === b));
    $('#brandUi').style.setProperty('--c', b.style.getPropertyValue('--c'));
    userPicked = true;
  }));

  /* audiences */
  const tpanels = $$('.tpanel');
  if ($('#ttabs')) tabs($('#ttabs'), i => tpanels.forEach((p, k) => p.classList.toggle('on', k === i)));

  /* the parade really walks as you scroll past it, and walks back when you scroll up */
  const cv = $('#parade');
  if (cv && window.AdlibWalk) {
    AdlibWalk.init(cv, { cycles: innerWidth < 760 ? 1.4 : 2.6 }).then(w => {
      const tick = () => {
        if (calm) return w.set(.5);
        const r = cv.getBoundingClientRect();
        w.set((innerHeight - r.top) / (innerHeight + r.height));
      };
      let raf = 0;
      addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); }, { passive: true });
      addEventListener('resize', () => { w.resize(); tick(); });
      tick();
    });
  }
})();
