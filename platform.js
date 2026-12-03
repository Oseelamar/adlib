/* Platform section: each product view runs its own calm loop, only while it is on screen. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* a loop runs while its cell is visible; leaving the screen pauses it at the next step */
  const loop = (cell, steps) => {
    let visible = false, running = false;
    const run = async () => {
      if (running) return; running = true;
      while (visible) { for (const s of steps) { if (!visible) break; await s(); } }
      running = false;
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(); }, { threshold: .35 }).observe(cell);
  };

  const cells = $$('.cell');

  /* 1 — DSPs sync one after another; campaign channels switch on */
  {
    const rows = $$('.stage--1 .li').filter(r => $('.st', r));
    rows.forEach(r => { $('.st', r).innerHTML = '<span class="st__sync gpill">Syncing…</span><span class="st__done"><i class="ck"></i>Synced</span>'; });
    const tags = $$('.stage--1 .tag');
    const reset = () => { rows.forEach(r => r.classList.remove('li--on', 'is-sync', 'is-done')); tags.forEach(t => t.classList.remove('is-on')); };
    if (calm) { rows.forEach(r => r.classList.add('is-done')); rows[1].classList.add('li--on'); tags.forEach(t => t.classList.add('is-on')); }
    else loop($('.stage--1'), [
      async () => { reset(); await wait(500); },
      ...rows.map((r, i) => async () => {
        r.classList.add('li--on', 'is-sync');
        if (tags[i]) tags[i].classList.add('is-on');
        await wait(1500);
        r.classList.remove('li--on', 'is-sync'); r.classList.add('is-done');
        await wait(250);
      }),
      async () => { await wait(2200); }
    ]);
  }

  /* 2 — managed steps complete in turn */
  {
    const items = $$('.stage--2 .steps li');
    const set = n => items.forEach((li, i) => { li.className = i < n ? 'done' : i === n ? 'run' : 'next'; });
    if (calm) set(2);
    else loop($('.stage--2'), [
      async () => { set(0); await wait(1400); },
      async () => { set(1); await wait(1400); },
      async () => { set(2); await wait(1400); },
      async () => { set(3); await wait(1400); },
      async () => { set(4); await wait(2400); }
    ]);
  }

  /* 3 — the request types out, then 201 Created lands */
  {
    const lines = $$('.stage--3 .ln'), card = $('.glowcard--api'), ms = $('.stage--3 .ms');
    if (calm) { lines.forEach(l => l.classList.add('is-on')); card.classList.add('is-on'); }
    else loop($('.stage--3'), [
      async () => { lines.forEach(l => l.classList.remove('is-on')); card.classList.remove('is-on'); await wait(600); },
      ...lines.map(l => async () => { l.classList.add('is-on'); await wait(320); }),
      async () => { await wait(500); ms.textContent = 140 + Math.round(Math.random() * 90); card.classList.add('is-on'); await wait(3200); }
    ]);
  }

  /* 4 — the white-label dashboard tries on brand colours */
  {
    const br = $('.pp--browser'), sws = $$('.glowcard--brand .sw');
    const colours = sws.map(s => s.style.getPropertyValue('--c'));
    const pick = i => { br.style.setProperty('--bc', colours[i]); sws.forEach((s, k) => s.classList.toggle('on', k === i)); };
    if (calm) { pick(2); br.classList.add('is-grow'); }
    else loop($('.stage--4'), [
      ...colours.map((_, i) => async () => {
        br.classList.remove('is-grow'); pick(i); await wait(120); br.classList.add('is-grow'); await wait(2400);
      })
    ]);
  }

  /* 5 — invoice goes out, comes back paid */
  {
    const stat = $('.stage--5 .stat'), toast = $('.toast3'), amt = $('.inv__amt');
    const count = async () => {
      const end = 12400, t0 = performance.now(), dur = 900;
      await new Promise(done => { const f = t => { const k = Math.min(1, (t - t0) / dur); const e = 1 - (1 - k) ** 3;
        amt.textContent = '$' + (end * e).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); });
    };
    if (calm) { stat.dataset.s = 'paid'; toast.classList.add('is-on'); }
    else loop($('.stage--5'), [
      async () => { stat.dataset.s = 'sent'; toast.classList.remove('is-on'); await count(); await wait(1500); },
      async () => { stat.dataset.s = 'paid'; await wait(500); toast.classList.add('is-on'); await wait(3000); }
    ]);
  }

  /* 6 — workflow switches flip on, focus follows */
  {
    const nodes = $$('.stage--6 .node');
    const reset = () => nodes.forEach(n => { n.classList.remove('node--on'); $('.tg', n).classList.remove('on'); });
    if (calm) { nodes.slice(0, 3).forEach(n => $('.tg', n).classList.add('on')); nodes[1].classList.add('node--on'); }
    else loop($('.stage--6'), [
      async () => { reset(); await wait(700); },
      ...nodes.map(n => async () => {
        nodes.forEach(x => x.classList.remove('node--on'));
        n.classList.add('node--on'); await wait(450);
        $('.tg', n).classList.add('on'); await wait(1150);
      }),
      async () => { nodes.forEach(x => x.classList.remove('node--on')); await wait(2000); }
    ]);
  }
})();
