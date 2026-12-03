/* Tabs variation: each detailed view plays once it is shown. Rows arrive, statuses shimmer then resolve, the floating note lands. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  let run = 0;

  const resolve = st => { st.innerHTML = `<span class="pill3 ${st.dataset.cls}">${st.dataset.done}</span>`; };
  const reset = v => {
    v.querySelectorAll('.tr').forEach(r => r.classList.remove('in', 'on'));
    v.querySelectorAll('.st').forEach(st => { st.innerHTML = `<span class="sh">${st.dataset.wip}</span>`; });
    v.querySelectorAll('.dv__txt').forEach(n => n.classList.remove('in'));
    v.querySelectorAll('.sum__v').forEach(e => e.textContent = '$0');
  };

  window.dvPlay = async v => {
    const id = ++run, alive = () => id === run && v.classList.contains('is-active');
    const rows = [...v.querySelectorAll('.tr')], notes = [...v.querySelectorAll('.dv__txt')];
    reset(v);
    if (calm) { rows.forEach(r => { r.classList.add('in', 'on'); const s = r.querySelector('.st'); if (s) resolve(s); }); notes.forEach(n => n.classList.add('in')); return; }

    /* white label: brand colour cycles through the swatches while the view is up */
    if (v.classList.contains('dv--4')) (async () => {
      const cs = ['#535BFE', '#E5533D', '#0E8A6A', '#111111']; let k = 0;
      while (alive()) { v.style.setProperty('--acc', cs[k]); k = (k + 1) % cs.length; await wait(1800); }
    })();

    await wait(60); if (!alive()) return; notes.forEach(n => n.classList.add('in'));
    await wait(1100);
    for (const r of rows) { if (!alive()) return; r.classList.add('in'); await wait(70); }
    await wait(500);
    for (const r of rows) {
      if (!alive()) return;
      const s = r.querySelector('.st'); if (s) resolve(s);
      rows.forEach(x => x.classList.remove('hot')); r.classList.add('on', 'hot');
      await wait(s ? 420 : 300);
    }
    rows.forEach(x => x.classList.remove('hot'));
    await wait(250);
    const sv = v.querySelector('.sum__v');
    if (sv && alive()) { const n = +sv.dataset.n, t0 = performance.now();
      await new Promise(done => { const f = t => { const k = Math.min(1, (t - t0) / 900), e = 1 - (1 - k) ** 3; sv.textContent = '$' + Math.round(n * e).toLocaleString('en-US'); k < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); }
  };
})();
