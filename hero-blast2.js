/* Hero, variant: a defined, lighter purple trail with soft moving patches (pink or yellow).
   Hero: a purple blast out of the megaphone. Rings of flat colour travel out of the bell like sound,
   deep AdLib purple at the mouth easing to the palest tint far away, inside a widening, soft-edged beam. */
(() => {
  const host = document.querySelector('[data-blast]');
  const mega = document.querySelector('.hx__mega'), mouth = document.querySelector('.hx__mouth');
  if (!host || !mega) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const FRAG = `
precision highp float;
uniform vec2 res; uniform vec2 org; uniform float t; uniform float upF; uniform float dnF; uniform float dpr; uniform float h0;
uniform vec3 patchCol;
const vec3 c0 = vec3(.420,.447,1.0);    // #6B72FF  light brand purple at the bell
const vec3 c1 = vec3(.592,.612,1.0);    // #979CFF
const vec3 c2 = vec3(.765,.776,1.0);    // #C3C6FF
const vec3 c3 = vec3(.894,.898,1.0);    // #E4E5FF
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.31, 289.17))) * 15731.743); }
vec3 ramp(float s){
  s = clamp(s, 0., 1.);
  if (s < .35) return mix(c0, c1, s / .35);
  if (s < .75) return mix(c1, c2, (s - .35) / .40);
  return mix(c2, c3, (s - .75) / .25);
}
// the curved triangle: point at the bell, wide end at the right edge of the screen
// the flare, after the sketch: both edges start at the rim of the bell.
// top edge: nearly level at first, then sweeps upward faster and faster towards the screen edge.
// bottom edge: dips a little below the bell, levels out, then lifts gently at the far end.
float topAt(float u){ u = clamp(u, 0., 1.); return -(h0 + upF * pow(u, 2.4)); }
float botAt(float u){ u = clamp(u, 0., 1.); return h0 + dnF * (2. * u - 1.6 * u * u); }
// the colour field behind the waves: light purple, with two slow pools of the accent colour
vec3 scene(vec2 q, float L){
  float u = q.x / L;
  vec3 col = ramp(u);
  vec2 n = q / L;
  vec2 p1 = vec2(.42 + .16 * sin(t * .23), .02 + .10 * cos(t * .19));
  vec2 p2 = vec2(.80 + .12 * cos(t * .17), -.10 + .12 * sin(t * .21 + 1.3));
  float f1 = 1. - smoothstep(.0, .36, distance(n, p1));
  float f2 = 1. - smoothstep(.0, .42, distance(n, p2));
  return mix(col, patchCol, clamp(max(f1, f2), 0., 1.));
}
void main(){
  vec2 q = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) - org;
  float L = max(1., res.x - org.x);
  float u = q.x / L;
  float f = 26. * dpr;                                   // one short, even feather on every edge
  float inTop = smoothstep(0., f, q.y - topAt(u));
  float inBot = smoothstep(0., f, botAt(u) - q.y);
  float inTip = smoothstep(-8. * dpr, 8. * dpr, q.x);
  float alpha = inTop * inBot * inTip;
  if (alpha <= .002) { gl_FragColor = vec4(0.); return; }
  // waves spreading out of the bell, bent like the Reach gradient and unevenly spaced
  vec2 qn = q / L;
  vec2 wq = qn + vec2(sin(qn.y * 6.0 + t * .42) * .045 + sin(qn.x * 3.1 - t * .27) * .03,
                      cos(qn.x * 5.0 + t * .35) * .05 + sin(qn.y * 2.7 + t * .21) * .03);
  float rn = length(wq);
  // uneven spacing: fat and thin ribbons that slowly trade places
  float sp = rn + .032 * sin(rn * 9.0 - t * .5) + .018 * sin(rn * 23.0 + t * .33);
  float bw = 58. * dpr / L;
  float flow = t * .028;
  float k = floor((sp - flow) / bw);
  float fr = (sp - flow) / bw - k;
  vec2 dir = normalize(q + vec2(.001, 0.));
  vec3 a1 = scene(dir * ((k + .5) * bw + flow) * L, L);
  float sd = step(.5, fr);
  vec3 a2 = scene(dir * ((k + sd * 2. - 1. + .5) * bw + flow) * L, L);
  float edge = smoothstep(0., 10. * dpr / (bw * L), abs(fr - sd));
  vec3 col = mix(mix(a2, a1, .5), a1, edge);
  // each ribbon a clear step lighter or deeper than its neighbour, like the reference
  float kb = mix(k + (sd * 2. - 1.), k, edge * .5 + .5);
  col = mix(col, vec3(1.), (.5 + .5 * sin(kb * 2.1)) * .22);
  col *= 1. - (.5 + .5 * cos(kb * 1.3)) * .05;
  float g = hash(gl_FragCoord.xy + floor(t * 12.));
  col += (g - .5) * .05;
  gl_FragColor = vec4(col * alpha, alpha);
}`;

  const cv = document.createElement('canvas');
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  cv.setAttribute('aria-hidden', 'true');
  host.appendChild(cv);
  const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: true, depth: false, powerPreference: 'low-power' });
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
  const PATCH = { pink: [0xF2, 0xC2, 0xEE], yellow: [0xFF, 0xE8, 0xA4], peach: [0xF6, 0xB8, 0x98] };
  let PC = (PATCH[host.dataset.blast] || PATCH.pink).map(v => v / 255);
  host.blastPalette = name => { PC = (PATCH[name] || PATCH.pink).map(v => v / 255); host.dataset.blast = name; };
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let upFrac = .35, dnFrac = .21, time = 0, raf = 0, last = 0, visible = true, ox = 0, oy = 0, reach = 1000, angle = .66, spread = .62, spreadUp = .5;

  /* the mouth of the bell: a marker placed on the drawing, so it follows the tilt and the hover */
  const place = () => {
    const w = Math.max(1, Math.round(host.clientWidth * dpr)), h = Math.max(1, Math.round(host.clientHeight * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    gl.viewport(0, 0, w, h);
    const hb = host.getBoundingClientRect(), mb = mouth.getBoundingClientRect();
    ox = (mb.left - hb.left) * dpr;
    oy = (mb.top - hb.top) * dpr;
    const cs = getComputedStyle(host);
    angle = parseFloat(cs.getPropertyValue('--blast-ang')) || angle;
    spread = parseFloat(cs.getPropertyValue('--blast-spread')) || spread;
    spreadUp = parseFloat(cs.getPropertyValue('--blast-up')) || spreadUp;
    upFrac = parseFloat(cs.getPropertyValue('--tri-up')) || upFrac;
    dnFrac = parseFloat(cs.getPropertyValue('--tri-down')) || dnFrac;
    reach = Math.hypot(w - ox, h - oy) * 1.02;
  };
  const draw = () => {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U('res'), cv.width, cv.height);
    gl.uniform2f(U('org'), ox, oy);
    gl.uniform1f(U('t'), time);
    gl.uniform1f(U('dpr'), dpr);
    const W = cv.width - ox;
    gl.uniform1f(U('upF'), W * upFrac);
    gl.uniform1f(U('dnF'), W * dnFrac);
    gl.uniform1f(U('h0'), mega.getBoundingClientRect().width * .11 * dpr);
    gl.uniform3f(U('patchCol'), PC[0], PC[1], PC[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  const tick = now => { time += Math.min(now - last, 100) * .001; last = now; place(); draw(); raf = requestAnimationFrame(tick); };
  const sync = () => {
    const run = visible && !document.hidden && !calm.matches;
    if (run && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  const refresh = () => { place(); draw(); sync(); };
  new ResizeObserver(refresh).observe(host);
  new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; sync(); }).observe(host);
  document.addEventListener('visibilitychange', sync);
  if (!mega.complete) mega.addEventListener('load', refresh);
  /* the hero copy rises in; follow the megaphone while it settles */
  const until = performance.now() + 2200;
  const follow = () => { place(); if (!raf) draw(); if (performance.now() < until) requestAnimationFrame(follow); };
  requestAnimationFrame(follow);
  refresh();
})();
