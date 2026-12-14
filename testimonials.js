(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('.sp__q blockquote,.dk__c blockquote,.gs .qc blockquote').forEach(b => { const n = b.textContent.length; if (n > 150) b.classList.add('long'); else if (n < 60) b.classList.add('xs'); });

  /* A: words settle in; moves on by itself until someone picks a face */
  { const R = $('#sp'), Q = $$('.sp__q blockquote', R), B = $$('.sp__f button', R); let k = 0, t = 0, held = calm, seen = false;
    Q.forEach(b => { let i = 0; b.innerHTML = b.innerHTML.split('<br>').map(l => l.split(' ').map(w => `<span class="w" style="--i:${i++}">${w}</span>`).join(' ')).join('<br>'); });
    const go = i => { k = i; [Q, B].forEach(L => L.forEach((x, n) => x.classList.toggle('on', n === i))); clearTimeout(t); if (!held && seen) t = setTimeout(() => go((k + 1) % Q.length), 5200); };
    B.forEach((b, i) => b.addEventListener('click', () => { held = true; go(i); }));
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; clearTimeout(t); if (seen && !held) t = setTimeout(() => go((k + 1) % Q.length), 5200); }, { threshold: .4 }).observe(R); }

  /* C: pile of cards */
  { const box = $('#dk'); let L = $$('.dk__c', box), busy = false;
    const pose = i => i > 3 ? 'translate(0,-42px) scale(.86)' : `translate(0,${i * -15}px) scale(${1 - i * .045}) rotate(${[0, 1.6, -1.3, .8][i]}deg)`;
    const lay = () => L.forEach((c, i) => { c.style.zIndex = 20 - i; c.style.transform = pose(i); c.style.opacity = i > 3 ? 0 : 1; c.inert = i > 0; });
    const next = (dir = 1, dx = 0) => { if (busy) return; busy = true; const c = L[0];
      c.classList.remove('drag'); c.style.transform = `translate(${dir * Math.max(box.offsetWidth * .95, 340)}px,10px) rotate(${dir * 9}deg)`; c.style.opacity = 0;
      setTimeout(() => { L.push(L.shift()); c.style.transition = 'none'; lay(); c.offsetWidth; c.style.transition = ''; busy = false; }, calm ? 20 : 420);
      L.slice(1).forEach((x, i) => { x.style.transform = pose(i); x.style.opacity = i > 3 ? 0 : 1; }); };
    const prev = () => { if (busy) return; busy = true; const c = L.pop(); L.unshift(c); c.style.transition = 'none'; c.style.zIndex = 30; c.style.opacity = 0; c.style.transform = `translate(${-Math.max(box.offsetWidth * .95, 340)}px,10px) rotate(-9deg)`; c.offsetWidth; c.style.transition = ''; lay(); setTimeout(() => busy = false, 420); };
    const [p, n] = $$('.arr button', box.parentNode); p.onclick = prev; n.onclick = () => next(1);
    let sx = 0, dx = 0, on = null;
    box.addEventListener('pointerdown', e => { const c = e.target.closest('.dk__c'); if (!c || c !== L[0] || busy) return; on = c; sx = e.clientX; dx = 0; c.setPointerCapture(e.pointerId); c.classList.add('drag'); });
    box.addEventListener('pointermove', e => { if (!on) return; dx = e.clientX - sx; on.style.transform = `translate(${dx}px,${Math.abs(dx) * .03}px) rotate(${dx * .025}deg)`; });
    const up = () => { if (!on) return; const c = on; on = null; c.classList.remove('drag'); Math.abs(dx) > 80 ? next(Math.sign(dx)) : c.style.transform = pose(0); };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); lay(); }

  /* D: centre card in focus */
  { const r = $('#gs'), C = $$('.qc', r); let f = 0;
    const mid = () => r.scrollLeft + r.clientWidth / 2, cx = c => c.offsetLeft + c.offsetWidth / 2;
    const paint = () => { f = 0; C.forEach(c => { const d = (cx(c) - mid()) / c.offsetWidth, a = Math.min(1, Math.abs(d)); c.style.transform = `scale(${1 - a * .1})`; c.style.opacity = 1 - a * .42; }); };
    const near = () => C.reduce((b, c, i) => Math.abs(cx(c) - mid()) < Math.abs(cx(C[b]) - mid()) ? i : b, 0);
    const to = (i, b = 'smooth') => { i = (i + C.length) % C.length; r.scrollTo({ left: cx(C[i]) - r.clientWidth / 2, behavior: calm ? 'auto' : b }); };
    r.addEventListener('scroll', () => f || (f = requestAnimationFrame(paint)), { passive: true });
    const [p, n] = $$('.gs .arr button'); p.onclick = () => to(near() - 1); n.onclick = () => to(near() + 1);
    const start = () => { to(innerWidth > 760 ? 2 : 0, 'auto'); paint(); }; start(); document.fonts.ready.then(start);
    r.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { e.preventDefault(); to(near() + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); to(near() - 1); } }); }

  /* E: the quote nearest the middle is in focus */
  { const F = $$('#rl figure'), N = $$('.rl__n button');
    const m = () => { const y = innerHeight * .5; let k = 0, b = 1e9; F.forEach((x, i) => { const r = x.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - y); if (d < b) { b = d; k = i; } }); [F, N].forEach(L => L.forEach((x, i) => x.classList.toggle('on', i === k))); };
    N.forEach((b, i) => b.onclick = () => F[i].scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }));
    addEventListener('scroll', m, { passive: true }); m(); }

  /* letter bar */
  { const L = $$('.opt-nav a'), B = L.map(a => $(a.hash)), m = () => { let k = 0; B.forEach((b, i) => { if (b.getBoundingClientRect().top < innerHeight * .45) k = i; }); L.forEach((a, i) => a.classList.toggle('on', i === k)); }; addEventListener('scroll', m, { passive: true }); m(); }
})();
