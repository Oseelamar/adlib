/* Hero product window: numbers count up, then the broadcast card launches a campaign every few seconds
   and it slides into the top of the table, while the oldest row folds away. */
(() => {
  const hw = document.getElementById('hw'), hc = document.getElementById('hc');
  if (!hw || !hc) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const rowsEl = document.getElementById('hwRows');
  const chips = [...hc.querySelectorAll('.hc__chips span')];
  const btn = document.getElementById('hcBtn'), btnTxt = btn.querySelector('span'), dspEl = document.getElementById('hcDsp');
  const imp = document.getElementById('hwImp');
  const btnIdle = btn.innerHTML;

  const fmt = (n, f) => f === '$' ? '$' + Math.round(n).toLocaleString('en-US') : f === 'M' ? n.toFixed(2) + 'M' : n.toFixed(1) + 'x';
  const count = (el, from, to, ms = 1100) => new Promise(done => {
    const f = el.dataset.f, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - (1 - k) ** 3; el.textContent = fmt(from + (to - from) * e, f); k < 1 ? requestAnimationFrame(step) : done(); };
    requestAnimationFrame(step);
  });

  let visible = true;
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; }).observe(hw);

  const NEXT = [
    { n: 'Holiday Megaphone', s: 'Connected TV', ch: 'tv', m: 'm01', d: 'Amazon DSP', on: [0, 1, 3], dsp: 4 },
    { n: 'Summer Sound Drop', s: 'Audio', ch: 'audio', m: 'm05', d: 'DV360', on: [1, 4], dsp: 3 },
    { n: 'City Lights Takeover', s: 'Digital out of home', ch: 'dooh', m: 'm11', d: 'Vistar', on: [2, 3], dsp: 3 },
    { n: 'Back to School Video', s: 'Video', ch: 'video', m: 'm10', d: 'Viant', on: [0, 3, 4], dsp: 5 }
  ];
  const row = c => {
    const w = document.createElement('div');
    w.className = 'hw__rw new';
    w.innerHTML = `<div><div class="hw__tr"><span class="hw__nm"><span class="ch" data-ch="${c.ch}"></span><span><b>${c.n}</b><small>${c.s}</small></span></span>` +
      `<span class="hw__dsp"><img src="assets/marks/${c.m}.png" alt="">${c.d}</span><span class="hw__pace"><i style="--p:6%"></i>6%</span>` +
      `<span class="hw__st hw__st--go">Launching</span></div></div>`;
    return w;
  };

  const launch = async (c, k) => {
    chips.forEach(x => x.classList.remove('on'));
    dspEl.textContent = '0 DSPs';
    await wait(500);
    let n = 0;
    for (const i of c.on) { chips[i].classList.add('on'); n += Math.ceil(c.dsp / c.on.length); dspEl.textContent = Math.min(n, c.dsp) + ' DSPs'; await wait(320); }
    dspEl.textContent = c.dsp + ' DSPs';
    await wait(650);
    btn.classList.add('press'); await wait(170); btn.classList.remove('press');
    btn.innerHTML = '<i class="hc__spin"></i><span>Launching</span>';

    const w = row(c); rowsEl.prepend(w);
    const old = rowsEl.lastElementChild;
    w.offsetHeight; w.classList.remove('new');
    old.classList.add('out');
    const tr = w.querySelector('.hw__tr');
    tr.classList.add('in', 'hot');
    setTimeout(() => old.remove(), 800);

    await wait(1300);
    const st = tr.querySelector('.hw__st');
    st.className = 'hw__st hw__st--live'; st.textContent = 'Live';
    tr.querySelector('.hw__pace').innerHTML = '<i style="--p:14%"></i>14%';
    btn.classList.add('done');
    btn.innerHTML = '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg><span>Launched</span>';
    const was = parseFloat(imp.textContent);
    count(imp, was, was + .04 + k * .01, 900);
    await wait(1500);
    tr.classList.remove('hot');
    await wait(900);
    btn.classList.remove('done'); btn.innerHTML = btnIdle;
    chips.forEach(x => x.classList.remove('on'));
  };

  const start = async () => {
    hw.classList.add('is-go');
    const kp = [...hw.querySelectorAll('.kp b')];
    if (calm) { kp.forEach(b => b.textContent = fmt(+b.dataset.n, b.dataset.f)); return; }
    await wait(800);
    kp.forEach((b, i) => setTimeout(() => count(b, 0, +b.dataset.n, 1400), i * 120));
    await wait(1900);
    for (let k = 0; ; k++) {
      while (!visible || document.hidden) await wait(400);
      await launch(NEXT[k % NEXT.length], k);
      await wait(2600);
    }
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
