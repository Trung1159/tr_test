// GLSL for the "galaxy" promo style (Galaxy.tsx). Every shader takes its time from a uniform set from frame/30;
// hashes are sine-free (Hoskins) on integer cells, so every render tab draws the same pixels.

// ---------------------------------------------------------------- shared
export const NOISE = /* glsl */ `
float h13(vec3 p){ p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float h12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vn(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h13(i), h13(i + vec3(1., 0., 0.)), f.x), mix(h13(i + vec3(0., 1., 0.)), h13(i + vec3(1., 1., 0.)), f.x), f.y),
             mix(mix(h13(i + vec3(0., 0., 1.)), h13(i + vec3(1., 0., 1.)), f.x), mix(h13(i + vec3(0., 1., 1.)), h13(i + vec3(1., 1., 1.)), f.x), f.y), f.z);
}
float fbm(vec3 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= .5; } return s; }
`;
// soft text bands (screen px, 0 = top of the 1920 frame): smoothstep up over x..y, down over z..w
const BANDS = /* glsl */ `
float bandW(float y, vec4 b){ return smoothstep(b.x, b.y, y) * (1. - smoothstep(b.z, b.w, y)); }
`;
// ±1/255 triangular dither applied in display (gamma) space, so dark linear values are not amplified by the encode
const DITHER = /* glsl */ `
vec3 dither(vec3 c, vec2 fc, float fr){
  float n = (h12(fc + fr) + h12(fc.yx + 1.7 * fr) - 1.) / 255.;
  return pow(max(pow(max(c, 0.), vec3(1. / 2.2)) + n, 0.), vec3(2.2));
}
`;

// copied from Impact.tsx:109-112 (galaxy)
export const vWorld = /* glsl */ `
varying vec3 vW; varying vec2 vUv;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const uvVert = /* glsl */ `
varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
// local position too (for rings drawn in their own plane)
export const vLocal = /* glsl */ `
varying vec3 vW; varying vec2 vL;
void main(){ vL = position.xy; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
// full-screen triangle pair for the bake (no camera)
export const bakeVert = /* glsl */ `
varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

// ---------------------------------------------------------------- galaxy bake (2048x1024 equirect, once per tab)
// R density, G dust lanes, B filaments, A galactic band
export const skyBakeFrag = /* glsl */ `
uniform vec3 uSeed; uniform vec3 uBand;
varying vec2 vUv;
${NOISE}
void main(){
  float lon = (vUv.x - .5) * 6.2832, lat = (vUv.y - .5) * 3.1416;
  vec3 d = vec3(cos(lat) * sin(lon), sin(lat), -cos(lat) * cos(lon)), p = d * 2.2 + uSeed;
  vec3 q = vec3(fbm(p), fbm(p + 5.2), fbm(p + 1.3));
  vec3 r = vec3(fbm(p + 4. * q + 1.7), fbm(p + 4. * q + 8.3), fbm(p + 4. * q + 2.8));
  float den = fbm(p + 4. * r);
  float dust = smoothstep(.45, .62, fbm(p * 2.7 + r * 1.5));
  float band = exp(-pow(dot(d, uBand) / .38, 2.));
  gl_FragColor = vec4(den, dust, smoothstep(.65, .95, den * length(q)), band);
}`;

// ---------------------------------------------------------------- sky sphere (BackSide, follows the camera)
export const skyFrag = /* glsl */ `
uniform sampler2D uSky; uniform vec3 uCam; uniform vec3 uBand; uniform vec3 uSeed;
uniform float uT; uniform float uDetail; uniform float uNebula; uniform float uCalm; uniform float uFrame; uniform float uResY;
uniform vec3 uVoid; uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uAccent; uniform vec3 uStar;
uniform vec4 uCalmT; uniform vec4 uCalmB; uniform float uLobe2; uniform vec3 uCool; uniform float uCoolK; uniform float uResX;
uniform float uBhOn; uniform vec3 uBh; uniform float uRs; uniform float uSwirl; uniform float uLensDim;
varying vec3 vW;
${NOISE}
${BANDS}
${DITHER}
vec3 rotA(vec3 v, vec3 k, float a){ return v * cos(a) + cross(k, v) * sin(a) + k * dot(k, v) * (1. - cos(a)); }
float cellStar(vec3 d, float sc, float rad, float thr){
  vec3 cell = floor(d * sc);
  float h = h13(cell + uSeed);
  if (h < thr) return 0.;
  vec3 j = vec3(h13(cell + 11.1), h13(cell + 23.7), h13(cell + 37.3)) * .6 + .2;
  vec3 sp = normalize((cell + j) / sc);
  float dist = length(d - sp);
  return (1. - smoothstep(rad * .35, rad, dist)) * (.45 + .55 * h13(cell + 5.3));
}
void main(){
  vec3 dir = normalize(vW - uCam);
  // singularity (V5): the sky behind the hole is lensed (pulled toward it, crossing over near the shadow) and swirled
  if (uBhOn > .5) {
    float th = acos(clamp(dot(dir, uBh), -1., 1.));
    float sh = 2.6 * uRs;
    float a = 2. * uRs * uRs / max(th - 2.2 * uRs, .3 * uRs);
    vec3 ax = cross(dir, uBh); float la = length(ax);
    if (la > 1e-5) dir = rotA(dir, ax / la, a);
    dir = rotA(dir, uBh, uSwirl * min(1., pow(sh / max(th, 1e-4), 2.)));
  }
  vec3 d = rotA(dir, uBand, uT * .007);
  vec2 uv = vec2(atan(d.x, -d.z) / 6.2832 + .5, asin(clamp(d.y, -1., 1.)) / 3.1416 + .5);
  vec4 s = texture2D(uSky, uv);
  float den = s.r * (.85 + .30 * vn(d * uDetail + uSeed));
  vec3 c = mix(uDeep, uMid, smoothstep(.5, .85, den));
  c = mix(c, uAccent, s.b);
  // optional cool tint in the thin outskirts (the gold stays in the cores)
  c = mix(c, uCool, uCoolK * (1. - smoothstep(.55, .8, den)));
  float m = smoothstep(.42, .75, den);
  c *= m * m * s.a * (1. - .75 * s.g) * uNebula;
  // optional second, fainter lobe on the right half of the frame (another patch of the same bake, no band mask)
  if (uLobe2 > 0.) {
    vec4 s2 = texture2D(uSky, vec2(fract(uv.x + .37), 1. - uv.y));
    float den2 = s2.r * (.85 + .30 * vn(d * uDetail + uSeed + 7.));
    vec3 c2 = mix(mix(uDeep, uMid, smoothstep(.5, .85, den2)), uCool, uCoolK);
    float m2 = smoothstep(.45, .78, den2);
    c += c2 * m2 * m2 * (1. - .75 * s2.g) * uNebula * uLobe2 * smoothstep(.4, .85, gl_FragCoord.x / uResX);
  }
  float st = cellStar(d, 180., .0011, .985) + .8 * cellStar(d, 420., .0007, .985);
  c += uStar * st * (1. - .9 * s.g);
  c *= 1. - uLensDim;
  float y = (1. - gl_FragCoord.y / uResY) * 1920.;
  c *= 1. - uCalm * clamp(bandW(y, uCalmT) + bandW(y, uCalmB), 0., 1.);
  c += uVoid;
  gl_FragColor = vec4(dither(c, gl_FragCoord.xy, uFrame), 1.);
  #include <colorspace_fragment>
}`;

// ---------------------------------------------------------------- star points (wrap around the camera, bokeh by depth)
export const starVert = /* glsl */ `
attribute vec3 aSeed;
uniform vec3 uCam; uniform float uT; uniform float uBokeh; uniform float uFocus; uniform float uDpr; uniform float uCalm;
uniform vec2 uProdNdc; uniform float uProdDepth; uniform vec4 uCalmT; uniform vec4 uCalmB;
varying float vA; varying float vCoc;
${BANDS}
void main(){
  vec3 p = mod(position - uCam + 80., 160.) - 80. + uCam;
  vec4 mv = modelViewMatrix * vec4(p, 1.); float z = -mv.z;
  float mag = pow(aSeed.x, 7.), base = mix(2.2, 6., mag), coc = min(uBokeh * abs(z - uFocus) * .35, 24.);
  gl_PointSize = (base * clamp(30. / max(z, .1), .6, 2.5) + coc) * uDpr;
  vec4 cp = projectionMatrix * mv; vec2 ndc = cp.xy / cp.w;
  float y = (1. - ndc.y) * 960.;
  vA = (.6 + 2.4 * mag) * (.85 + .15 * sin(uT * (1.5 + 3. * aSeed.y) + 40. * aSeed.z)) / pow(1. + coc / base, 2.)
     * smoothstep(80., 62., length(p - uCam)) * smoothstep(2., 5., z) * (1. - uCalm * clamp(bandW(y, uCalmT) + bandW(y, uCalmB), 0., 1.));
  if (z < uProdDepth + 2.) vA *= smoothstep(.30, .42, length((ndc - uProdNdc) * vec2(.5625, 1.)));
  vCoc = coc;
  gl_Position = cp;
}`;
export const starFrag = /* glsl */ `
uniform vec3 uCol;
varying float vA; varying float vCoc;
void main(){
  vec2 c = gl_PointCoord * 2. - 1.;
  float r = length(vec2(c.x * 1.6, c.y));
  if (r > 1.) discard;
  float core = exp(-r * r * 5.);
  float bok = vCoc > 4. ? (.35 * (1. - smoothstep(.82, 1., r)) + .5 * smoothstep(.7, .92, r) * (1. - smoothstep(.92, 1., r))) : 0.;
  gl_FragColor = vec4(uCol * vA * max(core, bok), 1.);
}`;

// ---------------------------------------------------------------- planet_rings (V1)
// Night side faces the camera; the bands only show in the thin lit crescent, the rest stays near-black.
export const planetFrag = /* glsl */ `
uniform vec3 uC; uniform vec3 uL; uniform vec3 uCam; uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uAtm; uniform vec3 uSeed; uniform float uK;
varying vec3 vW;
${NOISE}
void main(){
  vec3 N = normalize(vW - uC), V = normalize(uCam - vW);
  float b = fbm(vec3(N.y * 7., N.x * .5, N.z * .5) + uSeed);
  vec3 alb = mix(uDeep, uMid, smoothstep(.35, .7, b)) * .25;
  float d = dot(N, uL);
  float lit = smoothstep(-.05, .35, d);
  float limb = pow(1. - max(dot(N, V), 0.), 3.) * smoothstep(-.2, .3, d);
  // night side: a faint banded gradient toward the terminator, so it reads as a sphere and not a flat disc
  vec3 c = alb * lit + uAtm * limb * .6 * uK + uDeep * (.012 + .07 * smoothstep(-.8, .1, d) * (.6 + .8 * b));
  gl_FragColor = vec4(c, 1.);
  #include <colorspace_fragment>
}`;
// Limb glow: distance of the view ray from the planet centre, glowing on the sun side (HDR, blooms).
export const atmoFrag = /* glsl */ `
uniform vec3 uC; uniform vec3 uL; uniform vec3 uCam; uniform vec3 uAtm; uniform float uR; uniform float uK;
varying vec3 vW;
void main(){
  vec3 rd = normalize(vW - uCam); vec3 oc = uC - uCam;
  vec3 cp = uCam + rd * dot(oc, rd); float b = length(cp - uC);
  vec3 n = normalize(cp - uC);
  float sun = smoothstep(-.3, .4, dot(n, uL));
  float g = b > uR ? exp(-(b - uR) / (uR * .03)) : pow(b / uR, 24.) * .8;
  gl_FragColor = vec4(uAtm * 2.5 * g * sun * uK, 1.);
}`;
export const ringFrag = /* glsl */ `
uniform vec3 uL; uniform vec3 uCam; uniform vec3 uCol; uniform vec3 uSeed; uniform float uRin; uniform float uRout; uniform float uK;
varying vec3 vW; varying vec2 vL;
${NOISE}
void main(){
  float x = (length(vL) - uRin) / (uRout - uRin);
  float dens = (.35 + .65 * vn(vec3(x * 46., uSeed.x, 0.))) * (.5 + .5 * vn(vec3(x * 11., uSeed.y, 3.)));
  dens *= smoothstep(.0, .05, x) * (1. - smoothstep(.9, 1., x)) * (1. - .85 * smoothstep(.56, .58, x) * (1. - smoothstep(.62, .64, x)));
  float fs = 1. + 1.2 * pow(max(dot(normalize(vW - uCam), uL), 0.), 8.);
  gl_FragColor = vec4(uCol * dens * fs * uK, 1.);
}`;

// ---------------------------------------------------------------- glow sprites (sun, diamond, satellite) and the anamorphic streak
// uShape 0: round core + halo; 1: horizontal gaussian streak (0.9 x 0.02 of the quad)
export const glowFrag = /* glsl */ `
uniform vec3 uCol; uniform float uI; uniform float uShape;
varying vec2 vUv;
void main(){
  vec2 c = vUv * 2. - 1.;
  float a;
  if (uShape < .5) { float r = length(c); a = exp(-r * r * 60.) + .35 * exp(-r * 7.) ; a *= 1. - smoothstep(.85, 1., r); }
  else { a = exp(-pow(c.x / .34, 2.)) * exp(-pow(c.y / .3, 2.)); }
  gl_FragColor = vec4(uCol * uI * a, 1.);
}`;

// ---------------------------------------------------------------- eclipse moon (gx_eclipse): black disc, champagne rim
export const moonFrag = /* glsl */ `
uniform vec3 uC; uniform vec3 uCam; uniform vec3 uRim;
varying vec3 vW;
void main(){
  vec3 N = normalize(vW - uC), V = normalize(uCam - vW);
  // thin limb line only: at 4 units the r 1.4 disc spans ~39 deg, so a soft pow 4 rim washed the whole face cream under bloom
  float rim = pow(1. - max(dot(N, V), 0.), 10.);
  gl_FragColor = vec4(uRim * rim, 1.);
}`;

// ---------------------------------------------------------------- product cut-out (copied from Impact.tsx:183-199, galaxy)
// Two textures in a union box (A before the sweep, B after it), each remapped with its own aspect (height-fit);
// Vision fringe erosion as in Impact; exposure uL; neutral sheen band; mip bias uBias; scan reveal; lens zoom.
export const gxCutFrag = /* glsl */ `
uniform sampler2D uMapA; uniform sampler2D uMapB; uniform float uAspA; uniform float uAspB; uniform float uBoxAsp;
uniform vec2 uPxA; uniform vec2 uPxB; uniform float uSwap; uniform float uSweep; uniform float uL; uniform float uBias;
uniform float uScan; uniform vec3 uLens; uniform float uOp; uniform float uBack; uniform float uFadeA; uniform float uFadeB;
varying vec2 vUv;
// bottom fade for photos cropped by the frame (a model cut mid-thigh): the crop line dissolves instead of a hard edge
float fadeB(float v, float f){ return f > 0. ? smoothstep(0., f, v) : 1.; }
// every texture tap runs unconditionally (clamped uv x in-box mask): taps inside a branch get undefined mip
// derivatives at the plane edge and pulled the 1x1 mip in as a light line along the box border
float msk(vec2 u){ return step(0., u.x) * step(u.x, 1.) * step(0., u.y) * step(u.y, 1.); }
vec4 tap(sampler2D m, vec2 uv, vec2 px, float fade){
  vec2 q = clamp(uv, 0., 1.);
  vec4 t = texture2D(m, q, uBias);
  float e = 1.;
  for (int i = 0; i < 8; i++) { float a = float(i) * .785398; e = min(e, texture2D(m, clamp(q + vec2(cos(a), sin(a)) * px * 2.5, 0., 1.), uBias).a); }
  vec3 c = t.rgb;
  float edge = 1. - smoothstep(.3, .95, e);
  float l = dot(c, vec3(.299, .587, .114));
  float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  c = mix(c, c * .45, edge * smoothstep(.55, .85, l) * (1. - smoothstep(.06, .18, sat)));
  return vec4(c, smoothstep(.35, .65, t.a) * smoothstep(.2, .4, e) * msk(uv) * fadeB(uv.y, fade));
}
void main(){
  vec2 u = vUv;
  if (uLens.z > 1.) { vec2 ctr = uLens.xy; float r = length((u - ctr) * vec2(uBoxAsp, 1.)); u = mix(u, ctr + (u - ctr) / uLens.z, 1. - smoothstep(.16, .2, r)); }
  vec2 uvA = (u - .5) * vec2(uBoxAsp / uAspA, 1.) + .5, uvB = (u - .5) * vec2(uBoxAsp / uAspB, 1.) + .5;
  vec4 A = tap(uMapA, uvA, uPxA, uFadeA);
  vec4 B = tap(uMapB, uvB, uPxB, uFadeB);
  float diag = vUv.x + .4 * (1. - vUv.y), side = step(diag, uSwap * 1.4);
  vec4 c = mix(A, B, side);
  if (c.a < .02) discard;
  if (1. - vUv.y > uScan) discard;
  float band = uSweep < -.5 ? 0. : exp(-pow((diag - uSweep * 1.4) / .06, 2.));
  gl_FragColor = vec4(min(c.rgb * uL + .30 * band * (1. - uBack), vec3(1.)), c.a * uOp);
  #include <colorspace_fragment>
}`;

// ---------------------------------------------------------------- rim halo (outside the silhouette only)
// Backlight, not an outline: strength falls off with distance (pow) and with the outward normal's angle to the
// light (uSunDir, screen space, y up), so the sun side glows and the shadow side keeps only a faint trace.
export const haloFrag = /* glsl */ `
uniform sampler2D uMapA; uniform sampler2D uMapB; uniform float uAspA; uniform float uAspB; uniform float uBoxAsp;
uniform vec2 uPxA; uniform vec2 uPxB; uniform float uSwap; uniform vec3 uCol; uniform float uK; uniform float uQ;
uniform vec2 uSunDir; uniform float uFadeA; uniform float uFadeB; uniform float uShadow; uniform vec2 uRad;
varying vec2 vUv;
float fadeB(float v, float f){ return f > 0. ? smoothstep(0., f, v) : 1.; }
float al(sampler2D m, vec2 s, float f){ return smoothstep(.35, .65, texture2D(m, clamp(s, 0., 1.)).a) * step(0., s.x) * step(s.x, 1.) * step(0., s.y) * step(s.y, 1.) * fadeB(s.y, f); }
// rad: one ring step in source pixels (set so a step is a constant ~7 screen px whatever the product's size)
float rimOf(sampler2D m, vec2 uv, vec2 px, float f, float rad){
  float a = al(m, uv, f), acc = 0., ws = 0.;
  vec2 g = vec2(0.);
  int n = uQ < .6 ? 12 : 16; int jn = uQ < .9 ? 2 : 3;
  for (int i = 0; i < 16; i++) {
    if (i >= n) break;
    float an = 6.2832 * float(i) / float(n);
    vec2 dir = vec2(cos(an), sin(an));
    for (int j = 1; j <= 3; j++) {
      if (j > jn) break;
      float w = 1. - float(j - 1) / 3.;
      float s = al(m, uv + dir * px * rad * float(j), f) * w;
      acc += s; ws += w; g += dir * s;
    }
  }
  // g points toward the product; the outward normal is its opposite (image px space ~ screen space, y up)
  float lg = length(g);
  // bal ~.64 on a straight edge, ~0 inside an enclosed gap (samples on both sides cancel): don't trust the direction there
  float bal = lg / max(acc, 1e-4);
  float facing = lg > 1e-4 ? dot(-g / lg, uSunDir) * smoothstep(.15, .45, bal) : 0.;
  float dirK = mix(uShadow, 1., smoothstep(-.2, .8, facing));
  float encl = 1. - .85 * smoothstep(.5, .78, acc / ws);
  return pow(acc / ws, 1.6) * .55 * dirK * encl * (1. - smoothstep(.2, .6, a)) * fadeB(uv.y, f * 1.5);
}
void main(){
  vec2 u = (vUv - .5) * 1.18 + .5;
  vec2 uvA = (u - .5) * vec2(uBoxAsp / uAspA, 1.) + .5, uvB = (u - .5) * vec2(uBoxAsp / uAspB, 1.) + .5;
  float rim = mix(rimOf(uMapA, uvA, uPxA, uFadeA, uRad.x), rimOf(uMapB, uvB, uPxB, uFadeB, uRad.y), uSwap);
  rim *= uK;
  gl_FragColor = vec4(uCol * rim, rim);
}`;

// ---------------------------------------------------------------- photo pane (true colour, rounded rect, glass edge)
export const paneFrag = /* glsl */ `
uniform sampler2D uMap; uniform float uSrcAsp; uniform vec2 uSize; uniform vec2 uFocus; uniform float uRad; uniform float uEdge;
uniform vec3 uGlass; uniform float uOp; uniform float uL;
uniform float uMargin; uniform float uVig; uniform vec3 uRimCol; uniform float uRimA; uniform float uRimW; uniform float uGlowW;
varying vec2 vUv;
void main(){
  // the quad is the card plus uMargin on every side (room for the outer glow); p in card units, 0 at its centre
  vec2 p = (vUv - .5) * (uSize + 2. * uMargin);
  vec2 cu = p / uSize + .5;
  float pa = uSize.x / uSize.y;
  vec2 sc = pa > uSrcAsp ? vec2(1., uSrcAsp / pa) : vec2(pa / uSrcAsp, 1.);
  vec2 ctr = clamp(uFocus, sc * .5, 1. - sc * .5);
  vec2 uv = ctr + (cu - .5) * sc;
  vec3 c = texture2D(uMap, uv).rgb * uL;
  vec2 q = abs(p) - (uSize * .5 - uRad);
  float sd = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uRad;
  float aa = uEdge * .6;
  float a = 1. - smoothstep(-aa, aa, sd);
  // inner vignette: x (1 - uVig) at the edge, gone ~22 % of the short side in
  c *= mix(1. - uVig, 1., smoothstep(0., 1., clamp(-sd / (min(uSize.x, uSize.y) * .22), 0., 1.)));
  float edge = 1. - smoothstep(uEdge * .5, uEdge * 1.5, abs(sd + uEdge));
  c = mix(c, uGlass, .35 * edge);
  // accent rim just inside the edge, soft glow outside it
  c = mix(c, uRimCol, uRimA * (1. - smoothstep(uRimW * .5, uRimW * 1.1, abs(sd + uRimW * .6))));
  // gaussian, so it is ~0 well inside the margin: the composer encodes to sRGB after blending, which lifts even a
  // 0.5 % alpha of this light colour into a visible box edge
  float glow = sd > 0. ? uRimA * .5 * exp(-pow(sd / uGlowW, 2.)) : 0.;
  float al = max(a, glow);
  if (al <= .002) discard;
  gl_FragColor = vec4(mix(uRimCol, c, a / al), al * uOp);
  #include <colorspace_fragment>
}`;

// ---------------------------------------------------------------- orbit_ticks HUD ring (V1)
// Thin ring with 5° ticks and 30° majors, drawn on by angle; one mesh per half (behind / in front of the product).
export const orbitFrag = /* glsl */ `
uniform vec3 uCol; uniform float uR; uniform float uDraw; uniform float uA0; uniform float uOp; uniform vec3 uP; uniform vec3 uCamDir; uniform float uSide; uniform float uW;
varying vec3 vW; varying vec2 vL;
void main(){
  if (sign(dot(vW - uP, uCamDir)) != uSide) discard;
  float rho = length(vL); float ang = atan(vL.y, vL.x);
  float rel = mod(ang - uA0, 6.2832);
  if (rel > uDraw * 6.2832) discard;
  float line = 1. - smoothstep(uW * .5, uW * 1.2, abs(rho - uR));
  float s5 = 0.0872665, s30 = 0.523599;
  float d5 = abs(fract(ang / s5 + .5) - .5) * s5 * rho;
  float d30 = abs(fract(ang / s30 + .5) - .5) * s30 * rho;
  float t5 = (1. - smoothstep(uW * .5, uW * 1.2, d5)) * step(uR, rho) * step(rho, uR + .04);
  float t30 = (1. - smoothstep(uW * .5, uW * 1.2, d30)) * step(uR, rho) * step(rho, uR + .12);
  float a = max(line, max(t5, t30));
  if (a <= .01) discard;
  gl_FragColor = vec4(uCol * a * uOp, 1.);
}`;

// ---------------------------------------------------------------- singularity (V5): shadow, accretion disk, photon ring
// Camera-anchored quad behind the product. Tangent-plane coords around the hole (rad); rs is the angular Schwarzschild
// radius, the shadow edge sits at 2.6 rs. Output is premultiplied: emission + (1 - shadow) x what is behind, so the
// shadow hides the sky and the star points, while the near side of the disk passes in front of it.
export const singFrag = /* glsl */ `
uniform vec3 uCam; uniform vec3 uBh; uniform vec3 uRight; uniform vec3 uUp;
uniform float uRs; uniform float uDisk; uniform float uRing; uniform float uT; uniform float uPx; uniform float uFade;
uniform vec3 uWarm; uniform vec3 uCool; uniform float uCalm; uniform vec4 uCalmT; uniform vec4 uCalmB; uniform float uResY; uniform vec3 uVoid;
uniform float uGate;
varying vec3 vW;
${NOISE}
${BANDS}
float prof(float r, float rin, float rout){ return smoothstep(rin, rin * 1.25, r) * (1. - smoothstep(rout * .5, rout, r)) * pow(rin / max(r, rin), .7); }
void main(){
  vec3 d = normalize(vW - uCam);
  float z = max(dot(d, uBh), 1e-3);
  vec2 p = vec2(dot(d, uRight), dot(d, uUp)) / z;
  float b = length(p);
  float rs = uRs, sh = 2.6 * rs, rin = 3. * rs, rout = 11.3 * rs;
  float inside = 1. - smoothstep(sh - uPx, sh + uPx, b);
  // the disk, 78 deg from face-on: a thin ellipse whose near half (below) crosses in front of the shadow
  vec2 q = vec2(p.x, p.y / .208);
  float rd = length(q), ph = atan(q.y, q.x);
  float dop = max(.12, 1. + 1.8 * cos(ph - .6 * uT)) / 2.8;
  // noise on (cos, sin) of the orbit angle: atan wraps at +-pi, which cut a seam through the left half
  float ro = ph + uT * .1;
  float turb = .55 + .45 * vn(vec3(rd / rs * 2.2, 2.5 * cos(ro), 2.5 * sin(ro)));
  float front = p.y < 0. ? 1. : 1. - inside;
  vec3 e = mix(uWarm, uCool, smoothstep(rin, rout, rd)) * prof(rd, rin, rout) * dop * turb * front;
  // the lensed far side: a band hugging the shadow, wide on top, thin underneath
  float sy = p.y / max(b, 1e-6);
  float w = (rout - rin) * mix(.05, .42, smoothstep(-.4, 1., sy));
  float u = (b - sh * 1.03) / w;
  float pa = atan(p.y, p.x);
  float dop2 = max(.12, 1. + 1.8 * cos(pa - .6 * uT)) / 2.8;
  float arc = (u > 0. && u < 1.) ? prof(rin + u * (rout - rin) * .7, rin, rout) * smoothstep(0., .12, u) * (1. - smoothstep(.45, 1., u)) : 0.;
  e += mix(uWarm, uCool, clamp(u, 0., 1.)) * arc * dop2 * (.55 + .45 * vn(vec3(u * 9., 2.5 * cos(pa - uT * .1) + 7.7, 2.5 * sin(pa - uT * .1)))) * .5 * (1. - inside);
  e *= 3.4 * uDisk * uFade;
  // soft shoulder on the disk light (hue kept): the inner ring clipped to flat white, now it tops out under 1 so the
  // turbulence and Doppler texture survive (and it stays under the bloom threshold); the outer disk (< .5) is untouched
  float pk = max(max(e.r, e.g), e.b);
  float pc = pk < .5 ? pk : .5 + .48 * (1. - exp(-(pk - .5) / .48));
  e *= pc / max(pk, 1e-5);
  // photon ring at the shadow edge
  float pw = max(.05 * rs, 1.2 * uPx);
  e += uWarm * exp(-pow((b - sh * 1.015) / pw, 2.)) * 3. * uRing;
  e *= uGate;
  float y = (1. - gl_FragCoord.y / uResY) * 1920.;
  e *= 1. - uCalm * clamp(bandW(y, uCalmT) + bandW(y, uCalmB), 0., 1.);
  gl_FragColor = vec4(e + uVoid * inside, inside);
}`;

// ---------------------------------------------------------------- flat HUD line (dimension_lines, protractor tick marks)
export const flatFrag = /* glsl */ `
uniform vec3 uCol; uniform float uOp;
void main(){ gl_FragColor = vec4(uCol * uOp, 1.); }`;

// ---------------------------------------------------------------- protractor arc (V5 open scene): drawn on 180 -> 0 deg
// (left, over the top, to the right) with 15 deg ticks pointing inward and 45 deg majors
export const arcFrag = /* glsl */ `
uniform vec3 uCol; uniform float uR; uniform float uDraw; uniform float uOp; uniform float uW;
varying vec3 vW; varying vec2 vL;
void main(){
  float rho = length(vL); float ang = atan(vL.y, vL.x);
  if (ang < -.01) discard;
  if (3.14159 - ang > uDraw * 3.14159 + .002) discard;
  float line = 1. - smoothstep(uW * .5, uW * 1.2, abs(rho - uR));
  float s15 = 0.261799, s45 = 0.785398;
  float d15 = abs(fract(ang / s15 + .5) - .5) * s15 * rho;
  float d45 = abs(fract(ang / s45 + .5) - .5) * s45 * rho;
  float t15 = (1. - smoothstep(uW * .5, uW * 1.2, d15)) * step(uR - .07, rho) * step(rho, uR);
  float t45 = (1. - smoothstep(uW * .5, uW * 1.2, d45)) * step(uR - .16, rho) * step(rho, uR);
  float a = max(line, max(t15, t45));
  if (a <= .01) discard;
  gl_FragColor = vec4(uCol * a * uOp, 1.);
}`;

// ---------------------------------------------------------------- aurora_limb (V2): night planet, thin teal limb, aurora curtains
// Camera-anchored quad (ray-traced sphere, premultiplied output like singFrag): the planet hides the sky and the
// star points behind it; the atmosphere and the 4 curtains are emission. The curtains are world-fixed in azimuth
// (X: 1 unit ~ one frame width), so they slide against the planet as the camera orbits.
export const auroraFrag = /* glsl */ `
uniform vec3 uCam; uniform vec3 uC; uniform float uR; uniform float uT; uniform float uPx; uniform float uK; uniform float uAur;
uniform vec3 uRim; uniform vec3 uBase; uniform vec3 uTip; uniform vec3 uDeep; uniform vec3 uVoid; uniform vec3 uSeed;
uniform float uCalm; uniform vec4 uCalmT; uniform vec4 uCalmB; uniform float uResY; uniform float uFrame;
varying vec3 vW;
${NOISE}
${BANDS}
${DITHER}
void main(){
  vec3 d = normalize(vW - uCam);
  vec3 oc = uC - uCam; float tca = dot(oc, d);
  vec3 cp = uCam + d * tca; float b = length(cp - uC);
  float pxw = uPx * max(tca, 1.);
  float inside = tca > 0. ? 1. - smoothstep(uR - pxw, uR + pxw, b) : 0.;
  // night side: near-black with faint latitude bands, a thin scattered rim toward the limb
  float th = sqrt(max(uR * uR - b * b, 0.));
  vec3 N = normalize(cp - d * th - uC);
  float mu = max(dot(N, -d), 0.);
  float bands = fbm(vec3(N.x * 2.5, N.y * 11., N.z * 2.5) + uSeed);
  vec3 surf = uDeep * (.05 + .10 * bands) * (.4 + .6 * smoothstep(0., .5, mu)) + uRim * pow(1. - mu, 7.) * .22 * uK;
  // atmosphere: a thin line just outside the limb (HDR at its peak, so it blooms a little)
  float hh = (b - uR) / uR;
  float atm = hh > 0. ? exp(-hh / .0045) : 0.;
  vec3 e = uRim * 1.35 * atm * uK;
  // 4 curtains: a soft lower edge riding a slow wave, fading upward through teal -> violet, with fine vertical rays
  float X = atan(d.x, -d.z) * 2.5;
  vec3 ac = vec3(0.);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float edge = .008 + .008 * fi + .007 * sin(X * (1.3 + .45 * fi) + uT * (.22 + .05 * fi) + fi * 1.9) + .003 * sin(X * 3.7 - uT * .31 + fi * 4.1);
    float H = .02 + .009 * fi;
    float y = hh - edge;
    // separate folds with dark gaps between them, fine vertical rays inside each
    float fold = smoothstep(.45, .75, vn(vec3(X * 1.7 + fi * 3.1, uT * .05 + fi * 2.3, uSeed.y)));
    float rays = .5 + .5 * vn(vec3(X * 38., uT * .2, fi * 7.3 + uSeed.x));
    float up = exp(-y / H) * (1. - smoothstep(1.5 * H, 4. * H, y));
    float I = (y < 0. ? exp(-pow(y / .0025, 2.)) : up) * (.2 + .8 * rays * rays * rays) * fold * (1. - .2 * fi);
    ac += mix(uBase, uTip, smoothstep(0., 2. * H, max(y, 0.))) * I;
  }
  e += ac * uAur * (hh > -.002 ? 1. : 0.);
  float yy = (1. - gl_FragCoord.y / uResY) * 1920.;
  e *= 1. - uCalm * clamp(bandW(yy, uCalmT) + bandW(yy, uCalmB), 0., 1.);
  vec3 c = e * (1. - inside) + (dither(surf, gl_FragCoord.xy, uFrame) + uVoid) * inside;
  gl_FragColor = vec4(c, inside);
}`;

// ---------------------------------------------------------------- wire_globe HUD (V2): lat/long grid on a sphere, ~2 px lines
export const globeVert = /* glsl */ `
varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`;
export const globeFrag = /* glsl */ `
uniform vec3 uCol; uniform float uOp; uniform float uDraw; uniform vec4 uCalmT; uniform vec4 uCalmB; uniform float uResY;
varying vec3 vP;
${BANDS}
void main(){
  vec3 n = normalize(vP);
  float lat = asin(clamp(n.y, -1., 1.)), lon = atan(n.z, n.x);
  if (mod(lon + 3.14159, 6.28318) > uDraw * 6.28318) discard;
  float sLat = 3.14159 / 12., sLon = 6.28318 / 18.;
  float dLat = abs(fract(lat / sLat + .5) - .5) * sLat;
  float dLon = abs(fract(lon / sLon + .5) - .5) * sLon;
  float wLat = fwidth(lat), wLon = fwidth(lon);
  float a = max(1. - smoothstep(.5 * wLat, 1.3 * wLat, dLat), (1. - smoothstep(.5 * wLon, 1.3 * wLon, dLon)) * smoothstep(.08, .3, cos(lat)));
  a *= gl_FrontFacing ? 1. : .4;
  // the grid dissolves under the text bands (title and sub never sit on lines)
  float yy = (1. - gl_FragCoord.y / uResY) * 1920.;
  a *= 1. - clamp(bandW(yy, uCalmT) + bandW(yy, uCalmB), 0., 1.);
  if (a <= .01) discard;
  gl_FragColor = vec4(uCol * a * uOp, 1.);
}`;

// ---------------------------------------------------------------- scan reveal laser (V2): a hairline across the box at the scan height
// accent HDR 3 outside the silhouette, white .15 across it, soft accent glow
export const laserFrag = /* glsl */ `
uniform sampler2D uMap; uniform float uAsp; uniform float uBoxAsp; uniform float uScan; uniform float uQh; uniform vec3 uCol; uniform float uK;
varying vec2 vUv;
void main(){
  float bx = (vUv.x - .5) * 1.3 + .5;
  float dy = (vUv.y - .5) * uQh;
  vec2 uv = (vec2(bx, 1. - uScan + dy) - .5) * vec2(uBoxAsp / uAsp, 1.) + .5;
  float a = smoothstep(.35, .65, texture2D(uMap, clamp(uv, 0., 1.)).a) * step(0., uv.x) * step(uv.x, 1.) * step(0., uv.y) * step(uv.y, 1.);
  float core = exp(-pow(dy / .0035, 2.)), glow = exp(-pow(dy / .025, 2.));
  float xe = smoothstep(0., .1, vUv.x) * (1. - smoothstep(.9, 1., vUv.x));
  vec3 c = (uCol * 3. * (1. - a) + vec3(.15) * a) * core + uCol * .35 * glow * (1. - .85 * a);
  gl_FragColor = vec4(c * xe * uK, 1.);
}`;
