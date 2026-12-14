/* awards rise in one after another; the single testimonial fills in word by word as you scroll to it */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches; if (calm) { document.documentElement.classList.add('calm'); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .3 });
  document.querySelectorAll('.aw').forEach(a => { a.classList.add('wait'); io.observe(a); });
  const q = document.getElementById('oneQ'); if (!q) return;
  q.innerHTML = q.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  const W = [...q.children]; let cur = 0, raf = 0;
  const want = () => { const r = q.getBoundingClientRect(), h = innerHeight; return Math.min(1, Math.max(0, (h * .9 - r.top) / (h * .42))); };
  const tick = () => { const t = want(); cur += (t - cur) * .16; if (Math.abs(t - cur) < .001) cur = t;
    const n = cur * (W.length + 8); W.forEach((w, i) => w.style.opacity = .22 + .78 * Math.min(1, Math.max(0, (n - i) / 8)));
    raf = cur === t ? 0 : requestAnimationFrame(tick); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); kick();
})();
