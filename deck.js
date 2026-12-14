/* Review deck: arrows, arrow keys, or drag and swipe. */
(() => {
  const deck = document.getElementById('deck'); if (!deck) return;
  const C = [...deck.querySelectorAll('.rv')], N = C.length, count = document.getElementById('deckCount');
  let cur = 0;
  const at = k => { const p = (k - cur + N) % N; return p < 3 ? String(p) : 'x'; };
  const lay = from => {
    C.forEach((c, k) => { c.dataset.pos = k === from ? 'out' : at(k); c.setAttribute('aria-hidden', k !== cur); });
    if (from !== undefined) setTimeout(() => { C[from].style.removeProperty('--x'); C[from].dataset.pos = at(from); }, 480);
    count.textContent = `${cur + 1} / ${N}`;
  };
  const next = (s = 1) => { const f = cur; C[f].style.setProperty('--s', s); cur = (cur + 1) % N; lay(f); };
  const prev = () => { cur = (cur - 1 + N) % N; lay(); };
  document.getElementById('deckNext').addEventListener('click', () => next());
  document.getElementById('deckPrev').addEventListener('click', prev);
  deck.closest('.deck__stage').addEventListener('keydown', e => { if (e.key === 'ArrowRight') next(); if (e.key === 'ArrowLeft') prev(); });
  let x0 = null, dx = 0;
  deck.addEventListener('pointerdown', e => { if (e.button) return; x0 = e.clientX; dx = 0; deck.setPointerCapture(e.pointerId); deck.classList.add('drag'); });
  deck.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; C[cur].style.setProperty('--x', dx + 'px'); });
  const end = e => { if (x0 === null) return; x0 = null; deck.classList.remove('drag');
    if (e.type === 'pointerup' && Math.abs(dx) > 60) next(Math.sign(dx)); else C[cur].style.removeProperty('--x'); };
  deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);
  lay();
})();
