/* Reach & data variation: six product views, each with its own loop that runs only while it is on screen. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const ease = k => 1 - (1 - k) ** 3;
  const tween = (dur, f) => new Promise(done => {
    const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / dur); f(ease(k)); k < 1 ? requestAnimationFrame(step) : done(); };
    requestAnimationFrame(step);
  });
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const short = n => n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 1 : 2).replace(/\.?0+$/, '') + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : fmt(n);
  const ring = (el, pct) => { el.style.strokeDashoffset = 100 - pct; };

  const loop = (stage, steps) => {
    let visible = false, running = false;
    const run = async () => {
      if (running) return; running = true;
      while (visible) { for (const s of steps) { if (!visible) break; await s(); } }
      running = false;
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(); }, { threshold: .3 }).observe(stage);
  };

  /* 1 — premium sources tick on one by one */
  {
    const st = $('.stage--r1'), rows = $$('.rs__row', st), n = $('.rs__n', st);
    const set = k => { rows.forEach((r, i) => r.classList.toggle('is-on', i < k)); n.textContent = k; };
    if (calm) set(rows.length);
    else loop(st, [
      async () => { set(0); await wait(400); },
      ...rows.map((_, i) => async () => { set(i + 1); await wait(190); }),
      async () => { await wait(2400); }
    ]);
  }

  /* 2 — the globe turns, reach counts up, regions light in turn */
  {
    const st = $('.stage--r2'), num = $('.rg__num', st), pct = $('.rg__pct', st), cty = $('.rg__c', st);
    const fg = $('.ring__fg', st), dots = $$('.globe__dots circle', st), regs = $$('.rg__regions span', st);
    const reset = () => { num.textContent = '0'; pct.textContent = '0%'; cty.textContent = '0'; ring(fg, 0); dots.forEach(d => d.classList.remove('is-on')); regs.forEach(r => r.classList.remove('is-on')); };
    if (calm) { num.textContent = '500,000,000,000+'; pct.textContent = '95%'; cty.textContent = '250+'; ring(fg, 95); regs.forEach(r => r.classList.add('is-on')); dots.forEach(d => d.classList.add('is-on')); }
    else loop(st, [
      async () => { reset(); await wait(500); },
      async () => {
        ring(fg, 95);
        await tween(1800, k => { num.textContent = fmt(500e9 * k); pct.textContent = Math.round(95 * k) + '%'; cty.textContent = Math.round(250 * k) + (k === 1 ? '+' : ''); });
      },
      async () => {
        let v = 500e9;
        for (let i = 0; i < regs.length; i++) {
          regs[i].classList.add('is-on');
          dots[i % dots.length].classList.add('is-on');
          for (let j = 0; j < 8; j++) { v += 40e6 + Math.random() * 60e6; num.textContent = fmt(v); await wait(110); }
        }
        regs.forEach(r => r.classList.add('is-on'));
        await wait(1800);
      }
    ]);
  }

  /* 3 — supply tiers cycle; channels light up as the full picture builds */
  {
    const st = $('.stage--r3'), tabs = $$('.seg2 span', st), panes = $$('.rt__pane', st), ch = $$('.rt__ch span', st);
    const show = i => { tabs.forEach((t, k) => t.classList.toggle('on', k === i)); panes.forEach((p, k) => p.classList.toggle('on', k === i)); };
    if (calm) { show(0); ch.forEach(c => c.classList.add('is-on')); }
    else loop(st, [
      async () => { ch.forEach(c => c.classList.remove('is-on')); show(0); await wait(400); },
      ...tabs.map((_, i) => async () => {
        show(i);
        const lit = [[3], [4], [0, 1, 2], [5]][i];
        await wait(350); lit.forEach(k => ch[k].classList.add('is-on'));
        await wait(1500);
      }),
      async () => { await wait(1400); }
    ]);
  }

  /* 4 — search, results arrive, segments are added, reach grows */
  {
    const st = $('.stage--r4'), q = $('.ra__q', st), rows = $$('.ra__row', st), size = $('.ra__size', st), bar = $('.ra__foot .rbar i', st), note = $('.ra__note', st);
    const sizes = [18.4e6, 26.1e6, 412e3];
    let total = 0;
    const reset = () => { q.textContent = ''; rows.forEach(r => r.classList.remove('is-in', 'is-added')); total = 0; size.textContent = '0'; bar.style.width = '0'; note.classList.remove('is-on'); };
    const grow = async add => { const from = total; total += add; await tween(700, k => { size.textContent = short(from + add * k); }); bar.style.width = Math.min(100, total / 50e6 * 100) + '%'; };
    if (calm) { q.textContent = 'auto'; rows.forEach(r => r.classList.add('is-in')); rows.slice(0, 3).forEach(r => r.classList.add('is-added')); size.textContent = '44.9M'; bar.style.width = '90%'; note.classList.add('is-on'); }
    else loop(st, [
      async () => { reset(); await wait(500); },
      async () => { for (const c of 'auto intenders') { q.textContent += c; await wait(70); } await wait(250); },
      async () => { for (const r of rows) { r.classList.add('is-in'); await wait(140); } await wait(400); },
      ...sizes.map((s, i) => async () => { rows[i].classList.add('is-added'); await grow(s); await wait(350); }),
      async () => { note.classList.add('is-on'); await wait(3000); }
    ]);
  }

  /* 5 — upload, match, then the channels it unlocks */
  {
    const st = $('.stage--r5'), pctEl = $('.rf__pct', st), up = $('.rf__up i', st), match = $('.rf__match', st), fg = $('.ring__fg', st), m = $('.rf__m', st), ch = $$('.rf__ch span', st);
    const reset = () => { $$('.rf__ids b', st).forEach(e => e.textContent = '0'); pctEl.textContent = '0%'; up.style.transition = 'none'; up.style.width = '0'; match.classList.remove('is-on'); ring(fg, 0); m.textContent = '0%'; ch.forEach(c => c.classList.remove('is-on')); };
    if (calm) { $$('.rf__ids b', st).forEach(e => e.textContent = fmt(+e.dataset.n)); pctEl.textContent = '100%'; up.style.width = '100%'; match.classList.add('is-on'); ring(fg, 81); m.textContent = '81%'; ch.forEach(c => c.classList.add('is-on')); }
    else loop(st, [
      async () => { reset(); await wait(600); up.style.transition = ''; },
      async () => { const ids = $$('.rf__ids b', st); await tween(1500, k => { pctEl.textContent = Math.round(100 * k) + '%'; up.style.width = 100 * k + '%'; ids.forEach(e => e.textContent = fmt(+e.dataset.n * k)); }); pctEl.textContent = 'Uploaded'; await wait(300); },
      async () => { match.classList.add('is-on'); ring(fg, 81); await tween(1200, k => { m.textContent = Math.round(81 * k) + '%'; }); await wait(300); },
      async () => { for (const c of ch) { c.classList.add('is-on'); await wait(220); } await wait(3000); }
    ]);
  }

  /* 6 — DSP rows fill in, then Facebook and Instagram join the same report */
  {
    const st = $('.stage--r6'), rows = $$('.rr__row', st), ti = $('.rr__ti', st), ts = $('.rr__ts', st), note = $('.rr__note', st);
    let I = 0, Sp = 0;
    const money = n => '$' + fmt(n);
    const reset = () => { rows.forEach(r => { r.classList.remove('is-in'); const [a, b] = $$('b', r); a.textContent = '0'; b.textContent = '$0'; }); I = 0; Sp = 0; ti.textContent = '0'; ts.textContent = '$0'; note.classList.remove('is-on'); };
    const add = async r => {
      r.classList.add('is-in');
      const i = +r.dataset.i, s = +r.dataset.s, [a, b] = $$('b', r), i0 = I, s0 = Sp; I += i; Sp += s;
      await tween(650, k => { a.textContent = short(i * k); b.textContent = money(s * k); ti.textContent = short(i0 + i * k); ts.textContent = money(s0 + s * k); });
    };
    if (calm) { rows.forEach(r => { r.classList.add('is-in'); const [a, b] = $$('b', r); a.textContent = short(+r.dataset.i); b.textContent = money(+r.dataset.s); }); ti.textContent = '5.37M'; ts.textContent = '$27,620'; note.classList.add('is-on'); }
    else loop(st, [
      async () => { reset(); await wait(500); },
      ...rows.slice(0, 3).map(r => async () => { await add(r); await wait(150); }),
      async () => { await wait(500); },
      ...rows.slice(3).map(r => async () => { await add(r); await wait(250); }),
      async () => { note.classList.add('is-on'); await wait(3200); }
    ]);
  }
})();
