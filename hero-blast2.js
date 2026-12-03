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
uniform vec2 res; uniform vec2 org; uniform float t; uniform float ang; uniform float reach; uniform float spread; uniform float spreadUp;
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
float wOf(float a, float side){ return 30. + max(a, 0.) * (side < 0. ? spreadUp : spread); }
// one soft round patch drifting down the trail, looping
float blob(float a, float c, float k, float speed, float lane, float size){
  float pa = mod(k * reach + t * speed, reach * 1.1) - reach * .05;
  float pc = wOf(pa, lane) * lane * (.55 + .12 * sin(t * .5 + k * 6.));
  float r = max(80., wOf(pa, lane) * size * 1.25);
  float d = length(vec2(a - pa, c - pc)) / r;
  return 1. - smoothstep(.15, 1., d);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) - org;
  vec2 D = vec2(cos(ang), sin(ang)), P = vec2(-D.y, D.x);
  float a = dot(p, D), c = dot(p, P);
  // a defined curved shape: gently curving edges, a short feather, no haze
  float bow = sin(a * .0042 + 1.2) * .06 + sin(a * .009 - t * .35) * .025;
  float w = wOf(a, c) * (1. + bow);
  float e = abs(c) / w;
  float side = 1. - smoothstep(.9, 1., e);
  float start = smoothstep(-24., 12., a);
  float far = 1. - smoothstep(reach * .82, reach * 1.02, a);
  float alpha = side * start * far;
  if (alpha <= .002) { gl_FragColor = vec4(0.); return; }
  float s = a / reach + sin(c * .006 + t * .25) * .03;
  vec3 col = ramp(s);
  // light, blurred patches that move along the trail
  float m = 0.;
  m = max(m, blob(a, c, .10, 34., -.45, .42));
  m = max(m, blob(a, c, .38, 28., .40, .50));
  m = max(m, blob(a, c, .62, 40., -.10, .36));
  m = max(m, blob(a, c, .86, 31., .30, .46));
  col = mix(col, patchCol, m);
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
  const PATCH = { pink: [0xF6, 0xCB, 0xEC], yellow: [0xFF, 0xEF, 0xBE] };
  const PC = (PATCH[host.dataset.blast] || PATCH.pink).map(v => v / 255);
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let time = 0, raf = 0, last = 0, visible = true, ox = 0, oy = 0, reach = 1000, angle = .66, spread = .62, spreadUp = .5;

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
    spread = parseFloat(cs.getPropertyValue('--blast2-spread')) || spread;
    spreadUp = parseFloat(cs.getPropertyValue('--blast2-up')) || spreadUp;
    reach = Math.hypot(w - ox, h - oy) * 1.02;
  };
  const draw = () => {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U('res'), cv.width, cv.height);
    gl.uniform2f(U('org'), ox, oy);
    gl.uniform1f(U('t'), time);
    gl.uniform1f(U('ang'), angle);
    gl.uniform1f(U('reach'), reach);
    gl.uniform1f(U('spread'), spread);
    gl.uniform1f(U('spreadUp'), spreadUp);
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
