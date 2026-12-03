/* Hero: a purple blast out of the megaphone. Rings of flat colour travel out of the bell like sound,
   deep AdLib purple at the mouth easing to the palest tint far away, inside a widening, soft-edged beam. */
(() => {
  const host = document.querySelector('[data-blast]');
  const mega = document.querySelector('.hx__mega'), mouth = document.querySelector('.hx__mouth');
  if (!host || !mega) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');

  const FRAG = `
precision highp float;
uniform vec2 res; uniform vec2 org; uniform float t; uniform float band; uniform float ang; uniform float reach; uniform float spread; uniform float spreadUp;
const vec3 c0 = vec3(.243,.271,.902);   // #3E45E6 deep
const vec3 c1 = vec3(.325,.357,.996);   // #535BFE brand
const vec3 c2 = vec3(.553,.576,1.0);    // #8D93FF light
const vec3 c3 = vec3(.839,.847,1.0);    // #D6D8FF pale
const vec3 c4 = vec3(.937,.937,1.0);    // #EFEFFF palest
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.31, 289.17))) * 15731.743); }
vec3 ramp(float s){
  s = clamp(s, 0., 1.);
  if (s < .18) return mix(c0, c1, s / .18);
  if (s < .45) return mix(c1, c2, (s - .18) / .27);
  if (s < .75) return mix(c2, c3, (s - .45) / .30);
  return mix(c3, c4, (s - .75) / .25);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) - org;      // top-left origin, like the page
  vec2 D = vec2(cos(ang), sin(ang)), P = vec2(-D.y, D.x);
  float a = dot(p, D), c = dot(p, P);
  // the beam: widening cone, soft sides, eases in at the mouth and out far away
  float w = 34. + max(a, 0.) * (c < 0. ? spreadUp : spread);
  float side = 1. - smoothstep(.7, 1., abs(c) / w);
  float start = smoothstep(-10., 26., a);
  float far = 1. - smoothstep(reach * .62, reach, length(p));
  float alpha = side * start * far;
  if (alpha <= .002) { gl_FragColor = vec4(0.); return; }
  // rings travelling outward: bend them a little so they breathe, never jitter
  float r = length(p) + sin(c * .006 + t * .5) * 14. + sin(a * .004 - t * .33) * 10.;
  float u = (r - t * 26.) / band, k = floor(u), f = u - k;
  float rc = (k + .5) * band + t * 26.;
  float s = rc / reach + sin(c * .004 + t * .2) * .05;
  vec3 col = ramp(s);
  vec3 nxt = ramp(s + band / reach);
  float edge = smoothstep(0., 1.5 / band, min(f, 1. - f));
  col = mix(mix(col, nxt, .5), col, edge);
  col *= 1. - hash(gl_FragCoord.xy * .7 + floor(t * 8.)) * .04;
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
    reach = Math.hypot(w - ox, h - oy) * 1.02;
  };
  const draw = () => {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U('res'), cv.width, cv.height);
    gl.uniform2f(U('org'), ox, oy);
    gl.uniform1f(U('t'), time);
    gl.uniform1f(U('band'), 46 * dpr);
    gl.uniform1f(U('ang'), angle);
    gl.uniform1f(U('reach'), reach);
    gl.uniform1f(U('spread'), spread);
    gl.uniform1f(U('spreadUp'), spreadUp);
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
