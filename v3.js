/* v3: the card row. Arrow buttons step one card at a time; the row also scrolls by trackpad, swipe or drag. */
(() => {
  const rail = document.getElementById('srail');
  if (!rail) return;
  const prev = document.getElementById('sPrev'), next = document.getElementById('sNext');
  const cards = [...rail.children];
  const step = () => cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 16);
  const sync = () => {
    prev.disabled = rail.scrollLeft < 4;
    next.disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 4;
  };
  prev.addEventListener('click', () => rail.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => rail.scrollBy({ left: step(), behavior: 'smooth' }));
  rail.addEventListener('scroll', sync, { passive: true });
  addEventListener('resize', sync); sync();

  /* drag with a mouse, like a phone swipe */
  let down = false, x0 = 0, s0 = 0, moved = false;
  rail.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; x0 = e.clientX; s0 = rail.scrollLeft; rail.style.scrollSnapType = 'none'; });
  addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - x0; if (Math.abs(d) > 3) moved = true; rail.scrollLeft = s0 - d; });
  addEventListener('pointerup', () => { if (!down) return; down = false; rail.style.scrollSnapType = ''; const i = Math.round(rail.scrollLeft / step()); rail.scrollTo({ left: i * step(), behavior: 'smooth' }); });
  rail.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
})();
