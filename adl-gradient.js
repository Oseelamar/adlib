/* AdLib wave gradient: drifting soft colour fields, sliced into curving ribbons of flat colour, with fine grain.
   Brand palette only: solid AdLib purple out to its palest tint. Renders into any element with [data-adl-grad]. */
(() => {
  const PALETTES = {
    /* purple to a soft rose pink, bridged by lavender-orchid so the two blend */
    pink: { base: [0x53, 0x5B, 0xFE], deep: [0x40, 0x47, 0xE8], soft: [0x9A, 0x9F, 0xFF], pale: [0xD8, 0xDA, 0xFF], pink: [0xE6, 0xBD, 0xF2] },
    /* purple to a soft cream-sand yellow (sampled from the user's reference). The two are opposites and turn grey when mixed, so a pale lavender ring sits between them;
       the yellow keeps to the right and low, clear of centred white text */
    yellow: { base: [0x53, 0x5B, 0xFE], deep: [0x40, 0x47, 0xE8], soft: [0x8A, 0x90, 0xFF], pale: [0xB9, 0xBD, 0xFF], pink: [0xF4, 0xE4, 0xCF], bridge: [0xDF, 0xD2, 0xF2],
      /* x, y, radius, softness of the yellow and how far it drifts, by card shape: the taller the card, the lower it stays */
      at: a => a > 2 ? [1, .26, .38, .54, .08, .18] : a > 1.2 ? [1, -.02, .36, .44, .06, .08] : [.96, -.02, .32, .40, .10, .06] }
  };
  /* the closing card in other colours: same purples and drift as yellow, each with its own in-between tint */
  const tint = (pink, bridge) => ({ ...PALETTES.yellow, pink, bridge });
  PALETTES.peach = tint([0xFF, 0xCF, 0xB3], [0xF0, 0xD8, 0xF6]);
  PALETTES.rose  = tint([0xFF, 0xC6, 0xE4], [0xE6, 0xD2, 0xFF]);
  PALETTES.mint  = tint([0xBB, 0xE3, 0xE0], [0xC4, 0xD2, 0xF6]);
  PALETTES.aqua  = tint([0xB4, 0xEE, 0xFB], [0xC6, 0xD9, 0xFF]);
  /* the lightest one: pale lavender waves with a breath of orchid, for panels that hold white cards and dark text */
  PALETTES.lilac = { base: [0xE4, 0xE6, 0xFF], deep: [0xCD, 0xD1, 0xFF], soft: [0xEF, 0xEF, 0xFF], pale: [0xFB, 0xFB, 0xFF], pink: [0xF3, 0xE1, 0xFB], bridge: [0xEA, 0xE4, 0xFF],
    at: () => [.86, .42, .55, .46, .12, .20] };
  /* purples only, dark to light: no pink in it at all */
  PALETTES.violet = { base: [0x4A, 0x51, 0xEE], deep: [0x2B, 0x30, 0xB8], soft: [0x64, 0x6B, 0xF8], pale: [0x93, 0x99, 0xFF] };
  const PALETTE = {
    base:  [0x53, 0x5B, 0xFE],   // AdLib purple, the ground
    deep:  [0x3E, 0x45, 0xE6],   // deeper shade of the brand purple
    soft:  [0x8D, 0x93, 0xFF],   // light purple
    pale:  [0xD6, 0xD8, 0xFF]    // palest tint
  };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const FRAG = `
precision highp float;
uniform vec2 res; uniform float t; uniform float band; uniform float ang;
uniform vec3 cBase, cDeep, cSoft, cPale, cPink; uniform float pinkAmt; uniform vec3 cBridge; uniform float bridgeAmt; uniform vec4 at; uniform vec2 sway; uniform float grain;
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.31, 289.17))) * 15731.743); }
float field(vec2 p, vec2 c, float r, float soft){ return 1.0 - smoothstep(r, r + soft, distance(p, c) * 2.0); }
vec2 bend(vec2 p){
  return p + vec2(sin(p.y * 6.0 + t * .42) * .045 + sin(p.x * 3.1 - t * .27) * .03,
                  cos(p.x * 5.0 + t * .35) * .05 + sin(p.y * 2.7 + t * .21) * .03);
}
vec3 scene(vec2 p){
  float a = res.x / res.y;
  vec2 q = vec2(p.x * a, p.y);
  vec2 c1 = vec2(a * (.28 + .22 * sin(t * .23)), .78 + .18 * cos(t * .19));
  vec2 c2 = vec2(a * (.72 + .20 * cos(t * .17)), .38 + .22 * sin(t * .21));
  vec2 c3 = vec2(a * (.50 + .30 * sin(t * .13 + 1.7)), .02 + .12 * cos(t * .16));
  vec3 col = cBase;
  col = mix(col, cDeep, field(q, c1, .80, .45));
  col = mix(col, cSoft, field(q, c2, .85, .50));
  col = mix(col, cPale, field(q, c3, .55, .40));
  vec2 c4 = vec2(a * (at.x + sway.x * sin(t * .15 + 2.4)), at.y + sway.y * cos(t * .18 + .8));
  col = mix(col, cBridge, field(q, c4, at.z + .16, at.w + .12) * bridgeAmt);
  col = mix(col, cPink, field(q, c4, at.z, at.w) * pinkAmt);
  return col;
}
void main(){
  vec2 uv = gl_FragCoord.xy / res;
  vec2 dir = vec2(cos(ang), sin(ang)), perp = vec2(-dir.y, dir.x);
  vec2 w = bend(uv);
  float along = dot(w, dir), across = dot(w, perp);
  float bw = band / min(res.x, res.y);
  float u = across / bw, k = floor(u), f = u - k;
  vec3 a = scene(dir * along + perp * (k + .5) * bw);
  float side = step(.5, f);
  vec3 b = scene(dir * along + perp * (k + side * 2.0 - 1.0 + .5) * bw);
  float edge = smoothstep(0.0, 1.5 / band, abs(u - (k + side)));
  vec3 col = mix(mix(b, a, .5), a, edge);
  col *= 1.0 - hash(gl_FragCoord.xy * .7 + floor(t * 8.0)) * grain;
  gl_FragColor = vec4(col, 1.0);
}`;

  const mount = host => {
    if (host.adlOn) return; host.adlOn = true;
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    cv.setAttribute('aria-hidden', 'true');
    host.appendChild(cv);
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n);
    const set3 = (n, c) => gl.uniform3f(U(n), c[0] / 255, c[1] / 255, c[2] / 255);
    PALETTES.brand = PALETTE;
    let accent = null;
    const usePal = name => { const P = PALETTES[name] || PALETTE; set3('cBase', P.base); set3('cDeep', P.deep); set3('cSoft', P.soft); set3('cPale', P.pale); set3('cPink', P.pink || P.pale); gl.uniform1f(U('pinkAmt'), P.pink ? 1 : 0); set3('cBridge', P.bridge || P.pale); gl.uniform1f(U('bridgeAmt'), P.bridge ? 1 : 0); accent = P.at || null; };
    const DEF = [.84, .50, .62, .42, .12, .22];
    /* data-adl-phone names a different palette for phones */
    const small = matchMedia('(max-width: 760px)');
    const pick = () => small.matches && host.dataset.adlPhone || host.dataset.adlGrad;
    usePal(pick());
    if (host.dataset.adlPhone) small.addEventListener('change', () => host.adlPalette(pick()));
    host.adlPalette = name => { gl.useProgram(pr); usePal(name); draw(); };
    const dpr = Math.min(devicePixelRatio || 1, 2);
    let time = host.dataset.adlT ? +host.dataset.adlT : Math.random() * 40, raf = 0, last = 0, visible = false;
    const size = () => {
      const w = Math.max(1, Math.round(host.clientWidth * dpr)), h = Math.max(1, Math.round(host.clientHeight * dpr));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      gl.viewport(0, 0, cv.width, cv.height);
    };
    const draw = () => {
      gl.uniform2f(U('res'), cv.width, cv.height);
      gl.uniform1f(U('t'), time);
      gl.uniform1f(U('band'), 52 * dpr);
      gl.uniform1f(U('ang'), .78);
      const at = accent ? accent(cv.width / cv.height) : DEF;
      gl.uniform4f(U('at'), at[0], at[1], at[2], at[3]); gl.uniform2f(U('sway'), at[4], at[5]); gl.uniform1f(U('grain'), accent ? .014 : .045);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    const tick = now => { time += Math.min(now - last, 100) * .0009; last = now; draw(); raf = requestAnimationFrame(tick); };
    const sync = () => {
      const run = visible && !document.hidden && !calm.matches && host.offsetParent !== null;
      if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    new ResizeObserver(() => { size(); draw(); sync(); }).observe(host);
    new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; sync(); }).observe(host);
    document.addEventListener('visibilitychange', sync);
    host.adlSync = () => { size(); draw(); sync(); };
    size(); draw();
  };
  window.adlGradMount = (host, name) => { host.dataset.adlGrad = name; mount(host); };
  const init = () => document.querySelectorAll('[data-adl-grad]').forEach(mount);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
