/* The four promise cards: each scene plays in steps while it is on screen, holds, then fades back and repeats. */
(() => {
  const root = document.querySelector('.pm');
  if (!root) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const STEPS = ['s1', 's2', 's3', 's4', 's5'];
  const money = n => '$' + Math.round(n).toLocaleString('en-US');

  /* [pause before the step, class to add, wires to draw] */
  const SCENES = {
    launch: [[1100, 's1'], [420, 's2', '.a'], [900, 's3'], [3600]],
    auto: [[700, 's1', '.a'], [1250, 's2', '.b'], [420, 's3', '.c'], [1250, 's4', '.d'], [420, 's5', '.e'], [3400]],
    growth: [[500, 's1'], [1500, 's2'], [4600]]
  };

  root.querySelectorAll('.pm__card').forEach(card => {
    const art = card.querySelector('.pm__art'), scene = SCENES[art.dataset.scene];
    const num = card.querySelector('[data-from]');
    let seen = false;
    new IntersectionObserver(es => {
      seen = es[es.length - 1].isIntersecting;
      art.classList.toggle('play', seen);
    }, { threshold: .3 }).observe(art);
    if (!scene) return;

    const count = () => {
      const a = +num.dataset.from, b = +num.dataset.to, t0 = performance.now(), ms = 1700;
      const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - k) ** 3; num.textContent = money(a + (b - a) * e); if (k < 1) requestAnimationFrame(f); };
      requestAnimationFrame(f);
    };
    const all = on => { art.classList.toggle('s1', on); STEPS.forEach(s => art.classList.toggle(s, on)); art.querySelectorAll('.w1').forEach(w => w.classList.toggle('on', on)); };
    if (calm) { all(true); if (num) num.textContent = money(+num.dataset.to); return; }

    (async () => {
      for (;;) {
        while (!seen || document.hidden) await wait(250);
        for (const [ms, cls, wires] of scene) {
          await wait(ms);
          if (cls) art.classList.add(cls);
          if (wires) art.querySelectorAll(wires).forEach(w => w.classList.add('on'));
          if (cls === 's1' && num) count();
        }
        all(false);
        if (num) num.textContent = money(+num.dataset.from);
        await wait(900);
      }
    })();
  });
})();
