/* Scroll-scrubbed walk cycle for the AdLib parade.
   Each character's top half is the original drawing; the legs are drawn here in the same
   ink outline with speckled grain, and they really walk: the planted foot stays fixed on the
   ground while the body passes over it. Scrolling back plays the steps in reverse. */
window.AdlibWalk = (() => {
  const IMG_W = 1508, IMG_H = 586;          // the parade artwork's coordinate space
  const ANKLE_Y = 533;                      // ankle height when the foot is on the ground
  const OUT = 38, LINE = 6, FILL = OUT - 2 * LINE;
  const STRIDE = 270;                       // body travel per full step cycle (both feet)
  const STANCE = 0.6;                       // share of the cycle a foot spends on the ground
  const INK = '#111';
  const ORDER = ['person', 'tv', 'radio', 'phone', 'billboard', 'laptop', 'pin'];
  /* small per-character differences so the line does not march in lockstep */
  const PHASE = { person: 0, tv: .12, radio: .27, phone: .05, billboard: .2, laptop: .33, pin: .1 };

  const load = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = src; });

  async function init(canvas, { base = 'assets/doodles/walk/', cycles = 2.6 } = {}) {
    const anchors = await fetch(base + 'anchors.json').then(r => r.json());
    const [grainImg, shadowImg, ...sprites] = await Promise.all([
      load(base + 'grain.png'), load(base + 'shadow.png'), ...ORDER.map(n => load(base + n + '.png'))
    ]);
    const ctx = canvas.getContext('2d');
    const grain = ctx.createPattern(grainImg, 'repeat');
    const chars = ORDER.map((n, i) => {
      const a = anchors[n];
      const legLen = ANKLE_Y - a.hipY;
      return { n, a, img: sprites[i], legLen, seg: legLen / 2 * 1.07, spread: Math.max(0, (a.union - OUT) / 2), phase: PHASE[n] };
    });

    let k = 1, dpr = 1, W = 0, H = 0;
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      k = H / IMG_H;                          // the canvas height fits the artwork height
    };

    /* where a foot sits relative to its hip, for a phase p in 0..1 */
    const foot = (p, legLen) => {
      const reach = 0.3 * STRIDE, lift = 0.2 * legLen;
      if (p < STANCE) return { x: reach - STRIDE * p, y: 0, toe: 0 };
      const s = (p - STANCE) / (1 - STANCE);
      const e = s * s * (3 - 2 * s);
      return { x: -reach + 2 * reach * e, y: -lift * Math.sin(Math.PI * s), toe: 0.35 * Math.sin(Math.PI * s) };
    };

    /* two-bone leg with the knee bending forward */
    const knee = (hx, hy, ax, ay, l) => {
      const dx = ax - hx, dy = ay - hy;
      let d = Math.hypot(dx, dy); const max = 2 * l * 0.999; if (d > max) d = max;
      const h = Math.sqrt(Math.max(0, l * l - (d / 2) ** 2));
      const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
      const mx = hx + ux * d / 2, my = hy + uy * d / 2;
      return { x: mx + uy * h, y: my - ux * h, ax: hx + ux * d, ay: hy + uy * d };   // perpendicular towards +x
    };

    const legPath = (pts) => { const p = new Path2D(); p.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) p.lineTo(pts[i][0], pts[i][1]); return p; };

    /* the tube as a fillable region, used to keep the grain inside the leg */
    const tubeRegion = (pts, r) => {
      const p = new Path2D();
      for (let i = 0; i < pts.length - 1; i++) {
        const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
        const L = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / L * r, ny = (x2 - x1) / L * r;
        p.moveTo(x1 + nx, y1 + ny); p.lineTo(x2 + nx, y2 + ny); p.lineTo(x2 - nx, y2 - ny); p.lineTo(x1 - nx, y1 - ny); p.closePath();
      }
      pts.forEach(([x, y]) => { p.moveTo(x + r, y); p.arc(x, y, r, 0, Math.PI * 2); });
      return p;
    };

    const drawLeg = (pts) => {
      const line = legPath(pts);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = INK; ctx.lineWidth = OUT; ctx.stroke(line);
      ctx.strokeStyle = '#fff'; ctx.lineWidth = FILL; ctx.stroke(line);
      /* speckled shading along the shadow side, clipped to the inside of the tube */
      ctx.save();
      ctx.clip(tubeRegion(pts, FILL / 2), 'nonzero');
      ctx.strokeStyle = grain;
      ctx.globalAlpha = .55; ctx.lineWidth = FILL * .6; ctx.translate(FILL * .36, 1); ctx.stroke(line);
      ctx.globalAlpha = .9; ctx.lineWidth = FILL * .3; ctx.translate(FILL * .16, 0); ctx.stroke(line);
      ctx.restore();
    };

    let progress = 0;
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const phi = progress * cycles;
      const travel = STRIDE * cycles;
      /* centre the line, then let it walk through its full travel as you scroll */
      const ox = (W / k - IMG_W) / 2 - travel / 2 + STRIDE * phi;
      ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * k * ox, 0);

      for (const c of chars) {
        const g = phi + c.phase;
        const pf = ((g % 1) + 1) % 1, pb = (((g + .5) % 1) + 1) % 1;
        const F = foot(pf, c.legLen), B = foot(pb, c.legLen);
        /* hip drops a little when both feet are down, which gives the step its bounce */
        const reachOf = f => Math.sqrt(Math.max(0, (2 * c.seg * .995) ** 2 - f.x * f.x)) + f.y;
        const hipH = Math.min(c.legLen, reachOf({ x: F.x, y: Math.max(F.y, 0) }), reachOf({ x: B.x, y: Math.max(B.y, 0) }));
        const drop = c.legLen - hipH;
        /* stay planted: shift everything so the stance foot does not slide */
        const shift = 0;
        const hx = c.a.hipX - shift, hy = c.a.hipY + drop;

        ctx.globalAlpha = 1;
        const sw = 220, sh = 40;
        ctx.globalAlpha = .85; ctx.drawImage(shadowImg, hx - sw / 2, ANKLE_Y + 2, sw, sh); ctx.globalAlpha = 1;

        const leg = (f, side) => {
          const hipX = hx + side * c.spread;
          const ax = hipX + f.x, ay = ANKLE_Y + f.y;
          const kn = knee(hipX, hy, ax, ay, c.seg);
          const tx = kn.ax + Math.cos(f.toe) * 15, ty = kn.ay + Math.sin(f.toe) * 15;
          drawLeg([[hipX, hy], [kn.x, kn.y], [kn.ax, kn.ay], [tx, ty]]);
        };
        leg(B, -1);   // far leg first
        leg(F, 1);
        ctx.drawImage(c.img, c.a.x - shift, c.a.y + drop);
      }
    };

    size();
    return {
      set(p) { progress = Math.min(1, Math.max(0, p)); draw(); },
      resize() { size(); draw(); }
    };
  }
  return { init };
})();
