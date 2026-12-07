import React, { useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Easing, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Bloom, ChromaticAberration, EffectComposer, Noise, SMAA, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import { loadGFont } from "../stylelab/gfonts";
import { TRANSITIONS, iv } from "../stylelab/fx";
import { Scenes, Shell, TD, vnd, type BaseProps, type CSS, type Hit, type Scene } from "./kit";
import { SafeGuide, chroma, type Color } from "./Showroom";

// "Impact": a shock-proof collection (laptop sleeves) as a WebGL world about absorbing impacts.
// - The stage is a black liquid-metal floor in front of a hexagonal energy shield. Every product DROPS onto the
//   floor on the beat: the floor ripples out from the landing, the shield's cells light up in a wave, sparks skid
//   away, the camera jolts and the image splits for a frame (chromatic aberration). The previous product sinks
//   into the liquid as the next one falls, so products replace each other without a cut.
// - Hook: on frame 0 the hero lands with a slam ("26"); the camera pulls back while the other 25 rain down around it,
//   orbits high over the field, then dives back in.
// - Chapters (brand, and for Tomtoc also the bag type) are joined by a shockwave cut (an expanding ring).
// - Product: name letters fall in and bounce, the colour changes by flipping the bag like a card, the old price
//   CRACKS on the beat and the price after the voucher drops onto it.
// - Outro: all 26 drop one by one onto a rising helix, then the voucher codes, then the end card with a final shock.
// Fonts: Tektur (display) + Geist / Geist Mono. Palette: graphite, titanium, one accent per chapter.

type Sfx = { file: string; peak: number; vol: number };
type Role = "slam" | "rain" | "riser" | "shock" | "land" | "crack" | "swell" | "logo";
export type ImpactItem = { name: string; tag: string; type: string; from: boolean; strike?: number; final: number; chip?: string; colors: Color[] };
export type Chapter = { name: string; sub?: string; accent: string; count: string; items: ImpactItem[] };
export type ImpactProps = BaseProps & {
  accent: string;
  hook: { big: string; line1: string; line2: string; brands: string; lead: string; price: number; gallery: Color[] };
  chapters: Chapter[];
  outro: { title: string; codes: { code: string; text: string }[]; note: string; site: string; cta: string };
  beats: { hook: number; chapter: number; item: number; outro: number };
  sfxKit: Record<Role, Sfx>;
  safeGuide?: boolean;
};

const display = loadGFont("tektur").family; // 800 / 400
const sans = loadGFont("geist").family; // 800 / 400
const mono = loadGFont("geist_mono").family; // 800 / 400
const TITANIUM = "linear-gradient(180deg,#ffffff 0%,#d6dbe1 36%,#737c87 52%,#eef1f4 66%,#a3acb6 100%)";
const easeIO = Easing.bezier(0.65, 0, 0.35, 1);
const cl = (x: number) => Math.min(1, Math.max(0, x));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const col3 = (hex: string, k = 1) => new THREE.Color(hex).multiplyScalar(k);
const TYPE: Record<string, string> = { sleeve: "Túi chống sốc", briefcase: "Túi xách", shoulder: "Túi đeo chéo" };

// world sizes: a product fits in MAX_W x MAX_H, standing on the floor at the origin
const MAX_W = 4.4;
const MAX_H = 2.9;
const R = 18.5; // camera distance in product shots
const VIEW_SHIFT = 200; // px: the product sits 200 px above frame centre (y ≈ 760), between name and price
const size = (aspect: number) => {
  const w = Math.min(MAX_W, MAX_H * aspect);
  return { w, h: w / aspect };
};

// ---------------------------------------------------------------- timeline (beats of the music)
export const impactTimeline = (p: ImpactProps) => {
  const b = 60 / p.music.bpm;
  const B = p.beats;
  const s: Scene[] = [{ id: "hook", len: B.hook * b, tr: "shock" }];
  p.chapters.forEach((c, ci) => {
    s.push({ id: `ch${ci}`, len: B.chapter * b, tr: "gravity" });
    c.items.forEach((_, ii) => s.push({ id: `it${ci}_${ii}`, len: B.item * b, tr: ii === c.items.length - 1 ? "shock" : "gravity" }));
  });
  s.push({ id: "outro", len: B.outro * b, tr: "cut" });
  const start: Record<string, number> = {};
  s.reduce((a, x) => ((start[x.id] = a), a + x.len), 0);
  return { scenes: s, start, beat: b, total: s.reduce((a, x) => a + x.len, 0) };
};
const PRICE = { crack: 1, land: 1.5 }; // beats into a product: the old price cracks, the new one lands
const HOOK = { close: 1.5, rainFrom: 1.5, rainTo: 4.5, wide: 4.5, dive: 8 };
const OUT = { codes: 6, lockup: 11 };
const colorSlot = (t: number, n: number, beat: number, itemBeats: number) => {
  const step = Math.max(1, Math.floor(itemBeats / n)); // beats per colour
  const slot = Math.min(n - 1, Math.max(0, Math.floor((t + 0.04) / (step * beat)))); // each colour once, last one holds (no flip back before the cut)
  return { slot, ci: slot % n, since: t - slot * step * beat };
};

// ---------------------------------------------------------------- textures
const useTextures = (srcs: string[]) => {
  const [handle] = useState(() => delayRender("impact textures"));
  return useMemo(() => {
    const loader = new THREE.TextureLoader();
    const uniq = [...new Set(srcs)];
    let left = uniq.length;
    if (!left) continueRender(handle);
    return Object.fromEntries(
      uniq.map((s) => {
        const t = loader.load(
          staticFile(s),
          () => --left === 0 && continueRender(handle),
          undefined,
          () => cancelRender(new Error(`texture failed: ${s}`)),
        );
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 8;
        return [s, t];
      }),
    ) as Record<string, THREE.Texture>;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};

// ---------------------------------------------------------------- shaders
const vWorld = /* glsl */ `
varying vec3 vW; varying vec2 vUv;
void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const uvVert = /* glsl */ `
varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

const MAX_IMP = 28;
// Liquid-metal floor: near-black with a slow sheen; each impact (x, z, time, strength) sends a bright ring out
// with ripples behind it and a flash at its centre. Semi-transparent so the reflections under it show.
const floorFrag = /* glsl */ `
uniform vec3 uA; uniform vec3 uCam; uniform float uT; uniform vec4 uImp[${MAX_IMP}]; uniform int uN;
varying vec3 vW;
void main(){
  vec2 p = vW.xz;
  float rip = 0.0; float flash = 0.0;
  for (int i = 0; i < ${MAX_IMP}; i++) {
    if (i >= uN) break;
    vec4 m = uImp[i]; float dt = uT - m.z;
    if (dt < 0.0 || dt > 3.5) continue;
    float r = length(p - m.xy); float front = dt * 7.0;
    float ring = exp(-pow((r - front) * 1.5, 2.0));
    float trail = (0.5 + 0.5 * sin(r * 4.2 - dt * 26.0)) * smoothstep(front + 0.2, front - 5.0, r) * step(r, front + 0.3);
    float a = exp(-dt * 1.3) * m.w / (1.0 + r * 0.22);
    rip += (ring + trail * 0.32) * a;
    flash += exp(-r * r * 0.45) * exp(-dt * 6.0) * m.w;
  }
  float fade = exp(-length(p - uCam.xz) * 0.028);
  float sheen = 0.5 + 0.5 * sin(p.x * 0.33 + uT * 0.35) * sin(p.y * 0.26 - uT * 0.28);
  vec3 c = vec3(0.006, 0.007, 0.011) + vec3(0.024, 0.027, 0.036) * sheen * fade + uA * rip * 0.6 * fade + vec3(0.9, 0.95, 1.0) * flash * 0.22;
  gl_FragColor = vec4(c, 0.8);
}`;

// Hexagonal shield wall: thin titanium cell edges, a few cells glinting, and a wave of lit cells per impact.
const hexFrag = /* glsl */ `
uniform vec3 uA; uniform float uT; uniform float uLit; uniform vec4 uImp[6]; uniform int uN;
varying vec3 vW;
vec4 hexCell(vec2 uv){ vec2 r = vec2(1.0, 1.7320508); vec2 h = r * 0.5; vec2 a = mod(uv, r) - h; vec2 b = mod(uv - h, r) - h; vec2 g = dot(a, a) < dot(b, b) ? a : b; return vec4(g, uv - g); }
float hexDist(vec2 p){ p = abs(p); return max(dot(p, normalize(vec2(1.0, 1.7320508))), p.x); }
void main(){
  vec2 uv = vW.xy / 1.5;
  vec4 h = hexCell(uv);
  float d = hexDist(h.xy);
  float edge = smoothstep(0.43, 0.5, d);
  vec2 id = floor(h.zw / vec2(0.5, 0.8660254) + 0.5); // integer cell id: the raw float id differs by rounding inside one cell
  vec2 cell = id * vec2(0.5, 0.8660254) * 1.5;
  float rnd = fract(sin(dot(id, vec2(12.9898, 78.233))) * 43758.5453);
  float glint = pow(0.5 + 0.5 * sin(uT * 1.1 + rnd * 40.0), 14.0) * 0.55;
  float wave = 0.0;
  for (int i = 0; i < 6; i++) {
    if (i >= uN) break;
    vec4 m = uImp[i]; float dt = uT - m.z;
    if (dt < 0.0 || dt > 3.0) continue;
    float r = length(cell - m.xy);
    wave += exp(-pow((r - dt * 16.0) * 0.32, 2.0)) * exp(-dt * 1.1) * m.w;
  }
  float vfade = smoothstep(-3.0, 5.0, vW.y) * (1.0 - smoothstep(16.0, 34.0, vW.y));
  float fill = (0.035 + glint * 0.3 + wave * 0.85) * uLit;
  vec3 c = vec3(0.008, 0.009, 0.016) + uA * (edge * (0.16 + wave * 1.3) * uLit + fill * (1.0 - edge) * 0.55) * vfade;
  gl_FragColor = vec4(c, 1.0);
}`;

// Reflection of a product in the liquid: mirrored, wobbling with the ripples after its landing, fading with depth.
const mirrorFrag = /* glsl */ `
uniform sampler2D uMap; uniform float uDt; uniform float uL;
varying vec2 vUv;
void main(){
  vec2 uv = vUv; float w = exp(-max(uDt, 0.0) * 2.2) * step(0.0, uDt);
  uv.x += sin(uv.y * 34.0 - uDt * 22.0) * 0.014 * w + sin(uv.y * 8.0 + uDt * 1.7) * 0.003;
  vec4 t = texture2D(uMap, uv);
  float fade = 1.0 - smoothstep(0.0, 0.8, uv.y) * 0.92;
  gl_FragColor = vec4(t.rgb * uL, step(0.5, t.a) * 0.36 * fade);
}`;
// Cut-out photo with its Vision fringe removed: pixels within ~2.5 px of transparency are dropped, and pale,
// unsaturated pixels near the edge (white halo, background in strap loops) are pulled down.
const cutFrag = /* glsl */ `
uniform sampler2D uMap; uniform vec3 uC; uniform vec2 uPx;
varying vec2 vUv;
void main(){
  vec4 t = texture2D(uMap, vUv);
  if (t.a < 0.5) discard;
  float m = 1.0;
  for (int i = 0; i < 8; i++) { float a = float(i) * 0.785398; m = min(m, texture2D(uMap, vUv + vec2(cos(a), sin(a)) * uPx * 2.5).a); }
  if (m < 0.3) discard;
  vec3 c = t.rgb;
  float edge = 1.0 - smoothstep(0.3, 0.95, m);
  float l = dot(c, vec3(0.299, 0.587, 0.114));
  float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  c = mix(c, c * 0.45, edge * smoothstep(0.55, 0.85, l) * (1.0 - smoothstep(0.06, 0.18, sat)));
  gl_FragColor = vec4(c * uC, 1.0);
  #include <colorspace_fragment>
}`;
// Specular band sweeping across a product (masked by its alpha).
const sheenFrag = /* glsl */ `
uniform sampler2D uMap; uniform float uP;
varying vec2 vUv;
void main(){ float a = step(0.5, texture2D(uMap, vUv).a); float b = exp(-pow((vUv.x * 0.75 - vUv.y * 0.25 - uP) * 6.0, 2.0)); gl_FragColor = vec4(vec3(0.9, 0.95, 1.0) * b * 0.32 * a, 1.0); }`;
// Soft back-light behind the product.
const haloFrag = /* glsl */ `
uniform vec3 uC; varying vec2 vUv;
void main(){ vec2 d = vUv - vec2(0.5, 0.42); float a = exp(-dot(d, d) * 7.0); gl_FragColor = vec4(uC * a, a); }`;

// ---------------------------------------------------------------- world pieces
type V3 = [number, number, number];
type Impact = { x: number; z: number; t: number; w: number };

const Floor: React.FC<{ accent: string; cam: THREE.Vector3; t: number; imps: Impact[] }> = ({ accent, cam, t, imps }) => {
  // uniforms are created once and only their values change: three keeps the first uniforms object it compiled
  // with, so a new object (e.g. from useMemo deps) would be ignored and freeze the first frame's values
  const u = useMemo(() => ({ uA: { value: new THREE.Color() }, uCam: { value: V(0, 0, 0) }, uT: { value: 0 }, uImp: { value: Array.from({ length: MAX_IMP }, () => new THREE.Vector4()) }, uN: { value: 0 } }), []);
  u.uA.value.copy(col3(accent));
  u.uCam.value.copy(cam);
  u.uT.value = t;
  const live = imps.filter((m) => t - m.t > -0.01 && t - m.t < 3.5).slice(-MAX_IMP);
  live.forEach((m, i) => u.uImp.value[i].set(m.x, m.z, m.t, m.w));
  u.uN.value = live.length;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
      <planeGeometry args={[400, 400]} />
      <shaderMaterial vertexShader={vWorld} fragmentShader={floorFrag} uniforms={u} transparent depthWrite={false} />
    </mesh>
  );
};

const HexWall: React.FC<{ accent: string; t: number; imps: Impact[]; lit?: number; z?: number }> = ({ accent, t, imps, lit = 1, z = -16 }) => {
  const u = useMemo(() => ({ uA: { value: new THREE.Color() }, uT: { value: 0 }, uLit: { value: 1 }, uImp: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) }, uN: { value: 0 } }), []);
  u.uA.value.copy(col3(accent));
  u.uT.value = t;
  u.uLit.value = lit;
  const live = imps.filter((m) => t - m.t > -0.01 && t - m.t < 3).slice(-6);
  live.forEach((m, i) => u.uImp.value[i].set(m.x, 2.5, m.t, m.w)); // landings on the floor send their wave up the wall
  u.uN.value = live.length;
  return (
    // the wall starts at the floor instead of cutting through it: where they intersected, depth precision at grazing
    // angles left a speckled band across the frame
    <mesh position={[0, 31.98, z]}>
      <planeGeometry args={[150, 64]} />
      <shaderMaterial vertexShader={vWorld} fragmentShader={hexFrag} uniforms={u} />
    </mesh>
  );
};

const Halo: React.FC<{ accent: string; k: number; y: number; w: number }> = ({ accent, k, y, w }) => {
  const u = useMemo(() => ({ uC: { value: new THREE.Color() } }), []);
  u.uC.value.copy(col3(accent, 0.5 * k));
  return k <= 0.01 ? null : (
    <mesh position={[0, y, -1.2]}>
      <planeGeometry args={[w * 2.2, w * 2.2]} />
      <shaderMaterial vertexShader={uvVert} fragmentShader={haloFrag} uniforms={u} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
};

// Sparks skidding away from a landing along the floor.
const Sparks: React.FC<{ t: number; imp: Impact; seed: string; accent: string; n?: number }> = ({ t, imp, seed, accent, n = 70 }) => {
  const dt = t - imp.t;
  const base = useMemo(() => Array.from({ length: n }, (_, i) => [random(`${seed}a${i}`) * Math.PI * 2, 2 + 7 * random(`${seed}s${i}`), 1 + 3 * random(`${seed}v${i}`)]), [seed, n]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  if (dt < 0 || dt > 0.9) return null;
  const pos = new Float32Array(n * 3);
  base.forEach(([a, s, vy], i) => {
    const r = s * imp.w * 0.6 * dt * (1 - dt * 0.45);
    pos[i * 3] = imp.x + Math.cos(a) * r;
    pos[i * 3 + 1] = Math.max(0.02, vy * dt - 4.9 * dt * dt);
    pos[i * 3 + 2] = imp.z + Math.sin(a) * r;
  });
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo}>
      <pointsMaterial size={0.06} color={col3(accent, 1.6)} transparent opacity={1 - dt / 0.9} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation toneMapped={false} />
    </points>
  );
};

const CutMat: React.FC<{ map: THREE.Texture; color: [number, number, number]; side?: THREE.Side }> = ({ map, color, side }) => {
  const u = useMemo(() => ({ uMap: { value: map }, uC: { value: new THREE.Vector3() }, uPx: { value: new THREE.Vector2() } }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const img = map.image as { width?: number; height?: number } | undefined;
  u.uMap.value = map;
  u.uC.value.set(...color);
  u.uPx.value.set(1 / (img?.width || 800), 1 / (img?.height || 600));
  return <shaderMaterial vertexShader={uvVert} fragmentShader={cutFrag} uniforms={u} side={side} />;
};

// A product photo as a solid slab: darker layers stacked behind it give it thickness, and its reflection sits in
// the liquid. y lifts it (falling / sinking); flip 0..1 turns it over like a card, showing `next` on the way back.
// squash is the landing compression (1 = full), dt the time since it landed (drives the reflection wobble).
const Slab: React.FC<{
  tex: THREE.Texture;
  aspect: number;
  next?: { tex: THREE.Texture; aspect: number };
  flip?: number;
  pos: V3;
  yaw: number;
  scale?: number;
  squash?: number;
  sweep?: number;
  lit?: number;
  dt?: number;
  reflect?: boolean;
}> = ({ tex, aspect, next, flip = 0, pos, yaw, scale = 1, squash = 0, sweep = -1, lit = 1, dt = 9, reflect = true }) => {
  const showNext = next && flip >= 0.5;
  const T = showNext ? next.tex : tex;
  const { w, h } = size(showNext ? next.aspect : aspect);
  const turn = next ? (flip < 0.5 ? Math.PI * flip : Math.PI * (flip - 1)) : 0;
  const u = useMemo(() => ({ uMap: { value: T }, uP: { value: 0 } }), []); // eslint-disable-line react-hooks/exhaustive-deps
  u.uMap.value = T;
  u.uP.value = sweep;
  const m = useMemo(() => ({ uMap: { value: T }, uDt: { value: 0 }, uL: { value: 1 } }), []); // eslint-disable-line react-hooks/exhaustive-deps
  m.uMap.value = T;
  m.uDt.value = dt;
  m.uL.value = lit;
  const under = pos[1] < -0.01; // sinking: drawn before the floor so the liquid covers it
  const ro = (k: number) => (under ? 0 : k);
  const L = (0.08 + 0.92 * lit) * (under ? cl(1 + pos[1] / 2.4) * 0.6 : 1);
  const sx = scale * (1 + 0.05 * squash);
  const sy = scale * (1 - 0.09 * squash);
  return (
    <group position={pos}>
      <group rotation={[0, yaw + turn, 0]} scale={[sx, sy, scale]}>
        {Array.from({ length: 7 }, (_, k) => (
          <mesh key={k} position={[0, h / 2, -(k + 1) * 0.022]} renderOrder={ro(3)}>
            <planeGeometry args={[w * (1 - k * 0.004), h * (1 - k * 0.004)]} />
            <CutMat map={T} color={[L * (0.2 - k * 0.012), L * (0.21 - k * 0.012), L * (0.25 - k * 0.012)]} side={THREE.DoubleSide} />
          </mesh>
        ))}
        <mesh position={[0, h / 2, 0]} renderOrder={ro(4)}>
          <planeGeometry args={[w, h]} />
          <CutMat map={T} color={[L, L, L]} />
        </mesh>
        {sweep > -0.5 ? (
          <mesh position={[0, h / 2, 0.004]} renderOrder={5}>
            <planeGeometry args={[w, h]} />
            <shaderMaterial vertexShader={uvVert} fragmentShader={sheenFrag} uniforms={u} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
          </mesh>
        ) : null}
      </group>
      {reflect && !under ? (
        // the reflection mirrors around the floor (y = 0), so it moves opposite to the slab's own height
        <group position={[0, -2 * pos[1], 0]} rotation={[0, yaw + turn, 0]} scale={[sx, sy, scale]}>
          <mesh position={[0, -h / 2 - 0.04, 0]} scale={[1, -1, 1]} renderOrder={0}>
            <planeGeometry args={[w, h]} />
            <shaderMaterial vertexShader={uvVert} fragmentShader={mirrorFrag} uniforms={m} transparent depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ) : null}
    </group>
  );
};

// landing physics, shared by every drop: fall (ease-in), then a damped squash
const FALL = 0.42; // s
const fallY = (dt: number, from = 7) => (dt >= 0 ? 0 : dt < -FALL ? from : from * Math.pow(-dt / FALL, 2));
const squashOf = (dt: number) => (dt < 0 ? 0 : Math.exp(-dt * 7) * Math.cos(dt * 26));
// sinking into the liquid while the next one falls
const sinkY = (dt: number) => (dt <= 0 ? 0 : -3.4 * Math.pow(cl(dt / 0.45), 1.6));

// ---------------------------------------------------------------- camera
type Pose = { pos: THREE.Vector3; tgt: THREE.Vector3; shift: number };
const lerpPose = (a: Pose, b: Pose, k: number): Pose => ({ pos: a.pos.clone().lerp(b.pos, k), tgt: a.tgt.clone().lerp(b.tgt, k), shift: a.shift + (b.shift - a.shift) * k });
const polar = (a: number, r: number, h: number, ty: number, shift = VIEW_SHIFT): Pose => ({ pos: V(r * Math.sin(a), h, r * Math.cos(a)), tgt: V(0, ty, 0), shift });

// Each chapter has its own continuous move, so products in one chapter are one shot; the kinds rotate.
const chapterPose = (ci: number, u: number): Pose => {
  const k = easeIO(cl(u));
  switch (ci % 4) {
    case 0:
      return polar(-0.38 + 0.7 * k, R, 1.3 + 0.6 * k, 1.35); // low, sliding round the front
    case 1:
      return polar(0.62 - 0.5 * k, R + 0.6, 7.2 - 1.4 * k, 1.35); // high three-quarter, settling
    case 2:
      return polar(0.1, R * (1.08 - 0.08 * k), 0.7 + 5.3 * k, 1.35); // crane up
    default:
      return polar(0.75 - 1.1 * k, R + 0.3, 3.4, 1.35); // wide sweep right to left
  }
};

const hookPose = (t: number, beat: number): Pose => {
  const close0 = polar(0.28, 15, 1.0, 1.4, -60);
  const close1 = polar(0.18, 13.8, 1.25, 1.4, -60);
  const wide = (a: number, r: number, h: number): Pose => ({ pos: V(r * Math.sin(a), h, r * Math.cos(a) - 2), tgt: V(0, 0.4, -3), shift: 0 });
  const B = (n: number) => n * beat;
  if (t < B(HOOK.close)) return lerpPose(close0, close1, t / B(HOOK.close));
  if (t < B(HOOK.wide)) return lerpPose(close1, wide(0.05, 36, 13), easeIO(cl((t - B(HOOK.close)) / B(HOOK.wide - HOOK.close))));
  if (t < B(HOOK.dive)) {
    const k = cl((t - B(HOOK.wide)) / B(HOOK.dive - HOOK.wide));
    return wide(0.05 + 0.75 * k, 36 - 5 * k, 13 - 2 * k);
  }
  const k = Easing.in(Easing.cubic)(cl((t - B(HOOK.dive)) / B(2)));
  return lerpPose(wide(0.8, 31, 11), polar(0.8, 7, 1.6, 1.3, 0), k);
};

const helix = (i: number) => ({ a: i * 0.62, y: 0.4 + i * 0.5, r: 5.4 });
const outroPose = (tt: number, beat: number, n: number): Pose => {
  const top = helix(n - 1).y;
  const B = (k: number) => k * beat;
  if (tt < B(OUT.codes)) {
    const k = easeIO(cl(tt / B(OUT.codes)));
    return polar(-0.6 + 0.9 * k, 30, 2 + (top - 2) * 0.55 * k, 1.6 + (top * 0.55 - 0.4) * k, -160);
  }
  if (tt < B(OUT.lockup)) {
    const k = easeIO(cl((tt - B(OUT.codes)) / B(OUT.lockup - OUT.codes)));
    return lerpPose(polar(0.3, 30, 2 + (top - 2) * 0.55, top * 0.55 + 1.2, -160), polar(0.55, 46, top * 0.5, top * 0.5, -360), k);
  }
  const k = cl((tt - B(OUT.lockup)) / B(6));
  return polar(0.55 + 0.35 * k, 46 - 4 * k, top * 0.5 + 4 * k, top * 0.5, -360);
};

const Rig: React.FC<{ pose: Pose; shake: number; t: number }> = ({ pose, shake, t }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(pose.pos);
  camera.position.y += shake * Math.sin(t * 91);
  camera.position.x += shake * 0.6 * Math.cos(t * 67);
  camera.lookAt(pose.tgt);
  camera.fov = 30;
  camera.near = 0.1;
  camera.far = 500;
  camera.setViewOffset(1080, 1920, 0, pose.shift, 1080, 1920); // shift > 0 moves the subject up the frame
  camera.updateProjectionMatrix();
  return null;
};

// ---------------------------------------------------------------- the world
type Cut = { id: string; start: number; len: number };
const World: React.FC<{ p: ImpactProps; tex: Record<string, THREE.Texture>; t: number; cut: Cut; beat: number; start: Record<string, number> }> = ({ p, tex, t, cut, beat, start }) => {
  const { id } = cut;
  const B = (n: number) => n * beat;
  let pose: Pose;
  let accent = p.accent;
  let shake = 0;
  let ca = 0;
  const imps: Impact[] = [];
  const out: React.ReactNode[] = [];

  if (id === "hook") {
    pose = hookPose(t, beat);
    const hero = p.hook.gallery[0];
    const rain = p.hook.gallery.slice(1);
    imps.push({ x: 0, z: 0, t: 0, w: 2.2 });
    const sq = squashOf(t);
    shake = 0.12 * Math.max(0, 1 - t / 0.4);
    ca = Math.max(0, 1 - t / 0.35);
    const hs = size(hero.aspect);
    out.push(<Halo key="halo" accent={p.accent} k={1.2 + 2 * Math.max(0, 1 - t / 0.5)} y={hs.h * 0.55} w={hs.w} />);
    out.push(<Slab key="hero" tex={tex[hero.cut]} aspect={hero.aspect} pos={[0, 0, 0]} yaw={0.18 * Math.sin(t * 1.1)} squash={sq} sweep={iv(t, [0.1, 1.0], [-0.4, 1.4])} dt={t} />);
    out.push(<Sparks key="sp0" t={t} imp={imps[0]} seed="hero" accent={p.accent} n={110} />);
    rain.forEach((c, i) => {
      const a = 1.85 * Math.sin((i + 1) * 2.39996); // -1.85..1.85 rad round the back
      const r = 4.2 + 2.6 * Math.sqrt(i + 1);
      const x = r * Math.sin(a);
      const z = -r * Math.cos(a) - 1;
      const land = B(HOOK.rainFrom + ((HOOK.rainTo - HOOK.rainFrom) * i) / rain.length);
      const dt = t - land;
      if (dt < -FALL) return;
      imps.push({ x, z, t: land, w: 0.75 });
      const face = Math.atan2(pose.pos.x - x, pose.pos.z - z);
      out.push(<Slab key={`r${i}`} tex={tex[c.cut]} aspect={c.aspect} pos={[x, fallY(dt, 9), z]} yaw={face} scale={0.72} squash={squashOf(dt)} dt={dt} />);
    });
  } else if (id === "outro") {
    const tt = t - cut.start;
    const n = p.hook.gallery.length;
    pose = outroPose(tt, beat, n);
    const lock = tt - B(OUT.lockup);
    imps.push({ x: 0, z: 0, t: cut.start, w: 1.6 }, { x: 0, z: 0, t: cut.start + B(OUT.lockup), w: 2.4 });
    shake = lock > 0 ? 0.08 * Math.max(0, 1 - lock / 0.4) : 0;
    ca = lock > 0 ? Math.max(0, 1 - lock / 0.35) : 0;
    const spin = 0.12 * tt + (lock > 0 ? 0.5 * Easing.out(Easing.cubic)(cl(lock / 1.5)) : 0);
    p.hook.gallery.forEach((c, i) => {
      const hx = helix(i);
      const land = 0.15 + (i * (B(OUT.codes) - 0.5)) / n;
      const dt = tt - land;
      if (dt < -FALL) return;
      const a = hx.a + spin;
      const x = hx.r * Math.sin(a);
      const z = hx.r * Math.cos(a);
      const face = Math.atan2(pose.pos.x - x, pose.pos.z - z);
      out.push(<Slab key={`h${i}`} tex={tex[c.cut]} aspect={c.aspect} pos={[x, hx.y + fallY(dt, 5), z]} yaw={face} scale={0.5} squash={squashOf(dt) * 0.6} lit={(0.35 + 0.65 * cl(dt / 0.15)) * (tt > B(OUT.codes) ? 1 - 0.35 * cl((tt - B(OUT.codes)) / 0.4) : 1)} reflect={false} />);
    });
    out.push(<Sparks key="spo" t={t} imp={imps[1]} seed="lock" accent={p.accent} n={140} />);
  } else {
    // a chapter or one of its products: the chapter's camera move runs continuously through all of it
    const ci = Number(id.startsWith("ch") ? id.slice(2) : id.slice(2).split("_")[0]);
    const ch = p.chapters[ci];
    accent = ch.accent;
    const c0 = start[`ch${ci}`];
    const span = start[`it${ci}_${ch.items.length - 1}`] + B(p.beats.item) - c0;
    pose = chapterPose(ci, (t - c0) / span);
    imps.push({ x: 0, z: 0, t: c0, w: 1.4 }); // the shockwave that opens the chapter
    ch.items.forEach((it, ii) => {
      const land = start[`it${ci}_${ii}`];
      const nextLand = ii + 1 < ch.items.length ? start[`it${ci}_${ii + 1}`] : Infinity;
      const dt = t - land;
      if (dt < -FALL || t > nextLand + 0.5) return;
      imps.push({ x: 0, z: 0, t: land, w: 1.2 });
      const local = Math.max(0, dt);
      const cs = colorSlot(local, it.colors.length, beat, p.beats.item);
      const flipK = it.colors.length > 1 && cs.slot > 0 ? cl(cs.since / 0.3) : 1;
      const cur = it.colors[cs.ci];
      const prev = it.colors[(cs.ci - 1 + it.colors.length) % it.colors.length];
      const showFlip = flipK < 1;
      const y = dt < 0 ? fallY(dt) : sinkY(t - (nextLand - FALL * 0.6));
      const sz = size(cur.aspect);
      if (dt > -0.05 && dt < 0.4) {
        shake = Math.max(shake, 0.07 * (1 - dt / 0.4));
        ca = Math.max(ca, 1 - dt / 0.3);
      }
      out.push(<Halo key={`ha${ii}`} accent={ch.accent} k={(1 + 1.6 * Math.max(0, 1 - Math.abs(dt) / 0.4)) * cl(1 + y / 2)} y={sz.h * 0.55} w={sz.w} />);
      out.push(
        <Slab
          key={`s${ii}`}
          tex={tex[showFlip ? prev.cut : cur.cut]}
          aspect={showFlip ? prev.aspect : cur.aspect}
          next={showFlip ? { tex: tex[cur.cut], aspect: cur.aspect } : undefined}
          flip={showFlip ? Easing.inOut(Easing.cubic)(flipK) : 0}
          pos={[0, y, 0]}
          yaw={0.2 * Math.sin((t - land) * 1.2)}
          squash={squashOf(dt)}
          sweep={iv(dt, [0.2, 1.1], [-0.4, 1.4])}
          dt={dt}
        />,
      );
      out.push(<Sparks key={`sp${ii}`} t={t} imp={{ x: 0, z: 0, t: land, w: 1.2 }} seed={`${ci}_${ii}`} accent={ch.accent} />);
    });
  }

  const post = ["bloom", "ca", "vignette", "noise", "smaa"];
  return (
    <>
      <color attach="background" args={["#020205"]} />
      <fog attach="fog" args={["#030308", 26, 90]} />
      <Rig pose={pose} shake={shake} t={t} />
      <HexWall accent={accent} t={t} imps={imps.filter((m) => m.w >= 1)} lit={id === "hook" ? 0.6 + 0.6 * cl(t / B(HOOK.wide)) : 1} />
      <Floor accent={accent} cam={pose.pos} t={t} imps={imps} />
      {out}
      <EffectComposer multisampling={0}>
        {post.includes("bloom") ? <Bloom luminanceThreshold={0.72} luminanceSmoothing={0.2} intensity={1.25} mipmapBlur /> : <></>}
        {post.includes("ca") ? <ChromaticAberration offset={new THREE.Vector2(0.0006 + 0.006 * ca, 0.0004 + 0.002 * ca)} radialModulation modulationOffset={0.3} /> : <></>}
        {post.includes("vignette") ? <Vignette offset={0.22} darkness={0.8} /> : <></>}
        {post.includes("noise") ? <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.05} /> : <></>}
        {post.includes("smaa") ? <SMAA /> : <></>}
      </EffectComposer>
    </>
  );
};

// ---------------------------------------------------------------- type
// Letters that fall in one by one and bounce on landing (gravity, like the products).
const DropText: React.FC<{ text: string; t: number; size: number; stagger?: number; fill?: string; glow?: string; font?: string; weight?: number; style?: CSS }> = ({
  text,
  t,
  size: fs,
  stagger = 0.022,
  fill = TITANIUM,
  glow,
  font = display,
  weight = 800,
  style,
}) => {
  let n = 0;
  // split into graphemes, not code points: Vietnamese letters can carry two combining marks (Ẫ, Ố)
  const seg = new (Intl as unknown as { Segmenter: new (l: string, o: object) => { segment: (s: string) => Iterable<{ segment: string }> } }).Segmenter("vi", { granularity: "grapheme" });
  const words = text.normalize("NFC").split(" ");
  return (
    <div style={{ fontFamily: font, fontWeight: weight, fontSize: fs, lineHeight: 1.04, textWrap: "balance", filter: glow ? `drop-shadow(0 0 16px ${glow}) drop-shadow(0 4px 6px rgba(0,0,0,.85))` : "drop-shadow(0 4px 6px rgba(0,0,0,.85))", ...style }}>
      {words.map((w, wi) => (
        <React.Fragment key={wi}>
          <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
            {Array.from(seg.segment(w), (x) => x.segment).map((ch, ci) => {
              const k = t - n++ * stagger;
              const fall = 0.2;
              const y = k < 0 ? -fs * 0.55 : k < fall ? -fs * 0.55 * (1 - Math.pow(k / fall, 2)) : -fs * 0.1 * Math.exp(-(k - fall) * 9) * Math.abs(Math.sin((k - fall) * 20));
              return (
                <span
                  key={ci}
                  style={{
                    display: "inline-block",
                    paddingTop: "0.32em",
                    marginTop: "-0.32em",
                    transform: `translateY(${y}px)`,
                    opacity: cl(k / 0.06),
                    background: fill,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }}
                >
                  {ch.replace("-", "‑")}
                </span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </div>
  );
};

const Mono: React.FC<{ children: React.ReactNode; style?: CSS }> = ({ children, style }) => (
  <div style={{ fontFamily: mono, fontWeight: 400, fontSize: 30, letterSpacing: "0.32em", textTransform: "uppercase", color: "#c7cdd6", ...style }}>{children}</div>
);

// Chamfered plate (cut corners), the shape used for every tag, chip and the price plate.
const chamfer = (c: number) => `polygon(${c}px 0, calc(100% - ${c}px) 0, 100% ${c}px, 100% calc(100% - ${c}px), calc(100% - ${c}px) 100%, ${c}px 100%, 0 calc(100% - ${c}px), 0 ${c}px)`;
const Plate: React.FC<{ accent: string; c?: number; children: React.ReactNode; style?: CSS; inner?: CSS }> = ({ accent, c = 14, children, style, inner }) => (
  <div style={{ display: "inline-block", clipPath: chamfer(c), background: accent, padding: 2, ...style }}>
    <div style={{ clipPath: chamfer(c - 1), background: "linear-gradient(180deg, rgba(14,16,24,.94), rgba(6,7,12,.94))", ...inner }}>{children}</div>
  </div>
);

const hexClip = "polygon(25% 3%, 75% 3%, 100% 50%, 75% 97%, 25% 97%, 0 50%)";

// The old price: it cracks on the beat (lines grow from the hit point), a few chips fall, it stays readable, dimmed.
const CrackedPrice: React.FC<{ text: string; t: number; at: number }> = ({ text, t, at }) => {
  const k = t - at;
  const grow = cl(k / 0.12);
  const lines = ["M44 50 L32 20 L26 6", "M44 50 L58 30 L70 12", "M44 50 L38 76 L32 94"];
  return (
    <span style={{ position: "relative", display: "inline-block", opacity: k > 0 ? 0.62 + 0.38 * Math.exp(-k * 4) : 1 }}>
      <span style={{ fontFamily: mono, fontWeight: 400, fontSize: 48, color: "#e9edf2", letterSpacing: "0.02em" }}>{text}</span>
      {k > 0 ? (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", left: -6, top: -4, width: "calc(100% + 12px)", height: "calc(100% + 8px)", overflow: "visible" }}>
          {lines.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth={1.2} vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - grow} />
          ))}
          <line x1={0} y1={52} x2={100} y2={48} stroke="#ff5a4e" strokeWidth={4} vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - cl((k - 0.05) / 0.15)} />
        </svg>
      ) : null}
      {k > 0 && k < 0.8
        ? [0, 1, 2, 3].map((i) => (
            <span
              key={i}
              style={{
                position: "absolute",
                left: `${30 + i * 13}%`,
                top: "40%",
                width: 7 + (i % 2) * 4,
                height: 5 + (i % 3) * 3,
                background: "#cfd6df",
                clipPath: "polygon(0 0, 100% 30%, 60% 100%)",
                transform: `translate(${(i - 1.5) * 40 * k}px, ${-30 * k + 420 * k * k}px) rotate(${(i - 1.5) * 300 * k}deg)`,
                opacity: 1 - k / 0.8,
              }}
            />
          ))
        : null}
    </span>
  );
};

// ---------------------------------------------------------------- overlays
const ItemOverlay: React.FC<{ ch: Chapter; it: ImpactItem; lead: number; beat: number; itemBeats: number }> = ({ ch, it, lead, beat, itemBeats }) => {
  const f = useCurrentFrame();
  const t = f / 30 - lead;
  const n = it.colors.length;
  const cs = colorSlot(Math.max(0, t), n, beat, itemBeats);
  const c = it.colors[cs.ci];
  const crackAt = PRICE.crack * beat;
  const landAt = (it.strike ? PRICE.land : 0.75) * beat;
  const lk = t - landAt;
  const drop = lk < 0 ? -90 * (1 - 0) : lk < 0.16 ? -90 * (1 - Math.pow(lk / 0.16, 2)) : 0;
  const sq = lk < 0.16 ? 0 : Math.exp(-(lk - 0.16) * 8) * Math.cos((lk - 0.16) * 30);
  const nameSize = it.name.length > 18 ? 66 : it.name.length > 13 ? 76 : 90;
  const meta = iv(t, [0.25, 0.5], [0, 1]);
  return (
    <AbsoluteFill>
      {/* name block */}
      <div style={{ position: "absolute", top: 226, left: 160, right: 160, textAlign: "center" }}>
        <Mono style={{ color: ch.accent, opacity: iv(t, [0, 0.2], [0, 1]), fontSize: 28 }}>
          {ch.name} · {TYPE[it.type] ?? it.type}
        </Mono>
        <DropText text={it.name.toUpperCase()} t={t - 0.04} size={nameSize} glow={`${ch.accent}55`} style={{ marginTop: 12 }} />
        <div style={{ marginTop: 14, fontFamily: sans, fontWeight: 400, fontSize: 34, color: "#d4dae2", opacity: meta, transform: `translateY(${12 * (1 - meta)}px)`, textShadow: "0 2px 10px rgba(0,0,0,.9)" }}>
          {it.tag}
        </div>
      </div>
      {/* colour rail: hexagons */}
      <div style={{ position: "absolute", top: 1036, left: 0, right: 140, display: "flex", flexDirection: "column", alignItems: "center", paddingLeft: 140, opacity: iv(t, [0.1, 0.35], [0, 1]) }}>
        {n > 1 ? (
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            {it.colors.map((cc, i) => {
              const on = i === cs.ci;
              const s = on ? 58 : 44;
              return (
                <div key={i} style={{ width: s + 8, height: (s + 8) * 0.9, clipPath: hexClip, background: on ? ch.accent : "rgba(255,255,255,.28)", display: "grid", placeItems: "center" }}>
                  <div style={{ width: s, height: s * 0.9, clipPath: hexClip, background: cc.hex }} />
                </div>
              );
            })}
          </div>
        ) : null}
        <div style={{ marginTop: n > 1 ? 12 : 0, fontFamily: sans, fontSize: 34, color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,.9)", whiteSpace: "nowrap" }}>
          <span style={{ fontWeight: 800 }}>{c.label}</span>
          <span style={{ fontWeight: 400, color: "#aeb6c1" }}>{n > 1 ? ` · ${n} màu` : ""}</span>
        </div>
      </div>
      {/* price */}
      <div style={{ position: "absolute", top: 1174, left: 60, right: 140, textAlign: "center" }}>
        {it.strike ? (
          <div style={{ display: "flex", justifyContent: "center", alignItems: "baseline", gap: 16, opacity: iv(t, [0.15, 0.35], [0, 1]) }}>
            <span style={{ fontFamily: sans, fontWeight: 400, fontSize: 30, color: "#aeb6c1" }}>Giá gốc</span>
            <CrackedPrice text={vnd(it.strike)} t={t} at={crackAt} />
          </div>
        ) : null}
        <div style={{ marginTop: it.strike ? 0 : 30, height: 112, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 14, opacity: lk < 0 ? 0 : 1 }}>
          {it.from ? <span style={{ fontFamily: sans, fontWeight: 400, fontSize: 40, color: "#d4dae2" }}>từ</span> : null}
          <span
            style={{
              display: "inline-block",
              fontFamily: display,
              fontWeight: 800,
              fontSize: 100,
              lineHeight: 1.1,
              color: "#ffffff",
              transform: `translateY(${drop}px) scale(${1 + 0.05 * sq}, ${1 - 0.1 * sq})`,
              transformOrigin: "50% 100%",
              textShadow: `0 0 26px ${ch.accent}aa, 0 4px 10px rgba(0,0,0,.9)`,
            }}
          >
            {vnd(it.final)}
          </span>
        </div>
        {/* shock line under the landed price */}
        <div style={{ margin: "2px auto 0", height: 3, width: `${70 * Easing.out(Easing.cubic)(cl(lk / 0.35))}%`, background: `linear-gradient(90deg, transparent, ${ch.accent}, #fff, ${ch.accent}, transparent)`, opacity: lk < 0 ? 0 : 0.4 + 0.6 * Math.exp(-lk * 3) }} />
        {it.chip ? (
          <div style={{ marginTop: 14, opacity: iv(lk, [0.1, 0.3], [0, 1]), transform: `scale(${0.8 + 0.2 * Easing.out(Easing.back(2))(cl((lk - 0.1) / 0.25))})` }}>
            <Plate accent={ch.accent} c={12}>
              <div style={{ padding: "6px 22px 8px", fontFamily: mono, fontWeight: 800, fontSize: 30, letterSpacing: "0.08em", color: "#fff" }}>{it.chip}</div>
            </Plate>
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};

const ChapterOverlay: React.FC<{ ch: Chapter; lead: number }> = ({ ch, lead }) => {
  const f = useCurrentFrame();
  const t = f / 30 - lead;
  const line = Easing.out(Easing.cubic)(cl((t - 0.05) / 0.4));
  const big = ch.name.length > 7 ? 150 : 180;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 300, left: 60, right: 60, textAlign: "center" }}>
        <Mono style={{ color: ch.accent, opacity: iv(t, [0.05, 0.25], [0, 1]) }}>Thương hiệu</Mono>
        <DropText text={ch.name.toUpperCase()} t={t} size={big} stagger={0.035} glow={`${ch.accent}88`} style={{ marginTop: 6 }} />
        <div style={{ margin: "10px auto 0", height: 4, width: `${80 * line}%`, background: `linear-gradient(90deg, transparent, ${ch.accent}, #fff, ${ch.accent}, transparent)` }} />
        {ch.sub ? <div style={{ marginTop: 22, fontFamily: sans, fontWeight: 800, fontSize: 52, color: "#fff", opacity: iv(t, [0.25, 0.45], [0, 1]), textShadow: "0 2px 12px rgba(0,0,0,.9)" }}>{ch.sub}</div> : null}
        <div style={{ marginTop: 22, opacity: iv(t, [0.35, 0.55], [0, 1]) }}>
          <Plate accent={ch.accent} c={12}>
            <div style={{ padding: "6px 24px 8px", fontFamily: mono, fontWeight: 800, fontSize: 32, letterSpacing: "0.12em", color: "#fff" }}>{ch.count.toUpperCase()}</div>
          </Plate>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const HookOverlay: React.FC<{ p: ImpactProps; beat: number }> = ({ p, beat }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const B = (n: number) => n * beat;
  const slam = iv(t, [0, 0.16], [0, 1], Easing.out(Easing.back(1.8)));
  const brands = iv(t, [B(HOOK.wide), B(HOOK.wide) + 0.5], [0, 1]);
  const plate = iv(t, [B(5.5), B(5.5) + 0.25], [0, 1], Easing.out(Easing.back(1.6)));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: iv(t, [0, 0.2], [0.95, 0]), mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", top: 214, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ transform: `scale(${1.9 - 0.9 * slam})`, opacity: cl(slam * 3), filter: `blur(${(1 - slam) * 14}px)` }}>
          <span style={{ fontFamily: display, fontWeight: 800, fontSize: 330, lineHeight: 0.95, display: "inline-block", paddingTop: "0.3em", marginTop: "-0.3em", background: TITANIUM, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 0 30px ${p.accent}aa) drop-shadow(0 8px 10px rgba(0,0,0,.8))` }}>
            {p.hook.big}
          </span>
        </div>
        <DropText text={p.hook.line1} t={t - B(HOOK.close)} size={88} stagger={0.03} style={{ marginTop: 4 }} />
        <DropText text={p.hook.line2} t={t - B(HOOK.close) - 0.25} size={112} stagger={0.03} fill={`linear-gradient(180deg, #ffffff 0%, ${p.accent} 100%)`} glow={`${p.accent}aa`} style={{ marginTop: 2 }} />
      </div>
      <div style={{ position: "absolute", top: 1150, left: 60, right: 60, textAlign: "center", opacity: brands }}>
        <Mono style={{ fontSize: 28, letterSpacing: "0.2em", color: "#e3e8ef", textShadow: "0 2px 10px rgba(0,0,0,.9)" }}>{p.hook.brands.slice(0, Math.ceil(brands * p.hook.brands.length))}</Mono>
      </div>
      <div style={{ position: "absolute", top: 1220, left: 0, right: 0, textAlign: "center", opacity: cl(plate * 2), transform: `scale(${0.7 + 0.3 * plate})` }}>
        <Plate accent={p.accent} c={20}>
          <div style={{ padding: "14px 46px 18px" }}>
            <div style={{ fontFamily: sans, fontWeight: 400, fontSize: 40, color: "#e3e8ef" }}>{p.hook.lead}</div>
            <div style={{ fontFamily: display, fontWeight: 800, fontSize: 92, lineHeight: 1.05, color: "#fff", textShadow: `0 0 24px ${p.accent}` }}>{vnd(p.hook.price)}</div>
          </div>
        </Plate>
      </div>
    </AbsoluteFill>
  );
};

const OutroOverlay: React.FC<{ p: ImpactProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = f / fps - lead;
  const B = (n: number) => n * beat;
  const act = (a: number, b: number) => (t < a ? iv(t, [a, a + 0.3], [0, 1]) : iv(t, [b - 0.3, b], [1, 0]));
  const a1 = act(0.1, B(OUT.codes));
  const a2 = t < B(OUT.codes) ? 0 : act(B(OUT.codes), B(OUT.lockup));
  const a3 = t < B(OUT.lockup) ? 0 : iv(t, [B(OUT.lockup), B(OUT.lockup) + 0.25], [0, 1]);
  const pop = (at: number) => iv(t, [at, at + 0.3], [0, 1], Easing.out(Easing.back(1.6)));
  const names = [...new Set(p.chapters.map((c) => c.name))];
  const accentOf = (n: string) => p.chapters.find((c) => c.name === n)!.accent;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(2,2,6,.82) 0%, rgba(2,2,6,.7) 34%, rgba(2,2,6,0) 46%)", opacity: Math.max(a1, a2, a3) }} />
      {/* act 1 */}
      <div style={{ position: "absolute", top: 236, left: 60, right: 60, textAlign: "center", opacity: a1 }}>
        <Mono style={{ color: p.accent }}>{p.outro.title}</Mono>
        <DropText text={`${p.hook.big} ${p.hook.line1}`} t={t - 0.1} size={92} stagger={0.025} style={{ marginTop: 8 }} />
        <DropText text={p.hook.line2} t={t - 0.4} size={104} stagger={0.03} fill={`linear-gradient(180deg, #ffffff 0%, ${p.accent} 100%)`} glow={`${p.accent}aa`} />
        <div style={{ marginTop: 24, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
          {names.map((n, i) => {
            const k = pop(B(1.5 + i * 0.5));
            return (
              <span key={n} style={{ opacity: cl(k * 2), transform: `scale(${0.6 + 0.4 * k})`, display: "inline-block" }}>
                <Plate accent={accentOf(n)} c={10}>
                  <div style={{ padding: "6px 18px 8px", fontFamily: mono, fontWeight: 800, fontSize: 28, letterSpacing: "0.08em", color: "#fff" }}>{n.toUpperCase()}</div>
                </Plate>
              </span>
            );
          })}
        </div>
      </div>
      {/* act 2: codes */}
      <div style={{ position: "absolute", top: 250, left: 60, right: 60, textAlign: "center", opacity: a2 }}>
        <Mono style={{ color: p.accent }}>Mã giảm giá</Mono>
        <div style={{ marginTop: 18, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
          {p.outro.codes.map((c, i) => {
            const k = pop(B(OUT.codes + 0.5 + i));
            return (
              <div key={c.code} style={{ opacity: cl(k * 2), transform: `translateY(${-60 * (1 - k)}px)` }}>
                <Plate accent={i === 0 ? p.accent : "#cfd6df"} c={18}>
                  <div style={{ padding: "16px 44px 20px" }}>
                    <div style={{ fontFamily: display, fontWeight: 800, fontSize: i === 0 ? 96 : 78, lineHeight: 1.05, paddingTop: "0.3em", marginTop: "-0.3em", background: TITANIUM, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{c.code}</div>
                    <div style={{ fontFamily: sans, fontWeight: 400, fontSize: 38, color: "#e3e8ef", marginTop: 4 }}>{c.text}</div>
                  </div>
                </Plate>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 22, fontFamily: sans, fontWeight: 400, fontSize: 40, color: "#e3e8ef", opacity: iv(t, [B(OUT.codes + 2.5), B(OUT.codes + 2.5) + 0.3], [0, 1]), textShadow: "0 2px 10px rgba(0,0,0,.9)" }}>{p.outro.note}</div>
      </div>
      {/* act 3: end card */}
      <div style={{ position: "absolute", top: 250, left: 60, right: 60, textAlign: "center", opacity: a3 }}>
        {p.logo ? <img src={staticFile(p.logo)} style={{ height: 180, transform: `scale(${0.6 + 0.4 * pop(B(OUT.lockup))})`, filter: `drop-shadow(0 0 26px ${p.accent}) drop-shadow(0 6px 14px rgba(0,0,0,.6))` }} /> : null}
        <DropText text={p.outro.site} t={t - B(OUT.lockup) - 0.2} size={140} stagger={0.04} glow={`${p.accent}aa`} style={{ marginTop: 16 }} />
        <div style={{ marginTop: 26, opacity: iv(t, [B(OUT.lockup + 1.5), B(OUT.lockup + 1.5) + 0.3], [0, 1]) }}>
          <Plate accent={p.accent} c={16}>
            <div style={{ padding: "10px 30px 14px", fontFamily: sans, fontWeight: 800, fontSize: 38, color: "#fff" }}>{p.outro.cta}</div>
          </Plate>
        </div>
      </div>
      <AbsoluteFill style={{ background: "#000", opacity: iv(f, [durationInFrames - 0.5 * fps, durationInFrames - 1], [0, 1]) }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- transitions (overlay layer; the 3D world is continuous)
// gravity: the old text falls out of frame, the new text's own letters drop in.
TRANSITIONS.gravity = (q) => {
  const k = cl(q);
  return { a: { opacity: 1 - cl(k * 1.6), transform: `translateY(${220 * k * k}px)` }, b: { opacity: cl(k * 2 - 0.4) } };
};
// shock: a bright ring blasts out from the product's spot and the new scene is revealed inside it.
TRANSITIONS.shock = (q) => {
  const k = Easing.out(Easing.cubic)(cl(q));
  const r = 1500 * k;
  return {
    a: { opacity: 1 - cl(q * 2) },
    b: { clipPath: `circle(${r}px at 540px 760px)` },
    over: (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{ position: "absolute", left: 540 - r, top: 760 - r, width: 2 * r, height: 2 * r, borderRadius: "50%", border: `${Math.max(1, 14 * (1 - k))}px solid rgba(255,255,255,${1 - k})`, boxShadow: `0 0 80px rgba(200,210,255,${0.8 * (1 - k)})` }} />
      </AbsoluteFill>
    ),
  };
};

// ---------------------------------------------------------------- sound
// One sample per role: slam (frame 0), rain (three groups of the hook cascade), riser → shock (each chapter cut and
// the outro), land (every product landing), crack (every old price cracking), swell (the helix building), logo (end card).
const impactSfx = (p: ImpactProps, start: Record<string, number>, beat: number): Hit[] => {
  const k = p.sfxKit;
  const h = (role: Role, at: number, extra: Partial<Hit> = {}): Hit => ({ ...k[role], at, ...extra });
  const out: Hit[] = [h("slam", 0, { dur: 2.6 })];
  [2, 3, 4].forEach((b, i) => out.push(h("rain", b * beat, { vol: k.rain.vol * (0.8 + 0.1 * i), dur: 1.2 })));
  const cuts = [...p.chapters.map((_, i) => start[`ch${i}`]), start.outro];
  for (const c of cuts) out.push(h("riser", c), h("shock", c, { dur: 2.2 }));
  p.chapters.forEach((ch, ci) =>
    ch.items.forEach((it, ii) => {
      const at = start[`it${ci}_${ii}`];
      out.push(h("land", at, { dur: 1.4 }));
      if (it.strike) out.push(h("crack", at + PRICE.crack * beat, { dur: 1.2 }));
    }),
  );
  out.push(h("swell", start.outro + OUT.codes * beat, { skip: Math.max(0, k.swell.peak - (OUT.codes * beat - 0.3)), dur: OUT.codes * beat + 0.8 }));
  out.push(h("logo", start.outro + OUT.lockup * beat));
  return out;
};

// ---------------------------------------------------------------- composition
export const Impact: React.FC<ImpactProps> = (p) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = f / fps;
  const { scenes, start, beat } = impactTimeline(p);
  const tex = useTextures([...p.chapters.flatMap((c) => c.items.flatMap((it) => it.colors.map((cc) => cc.cut))), ...p.hook.gallery.map((c) => c.cut)]);
  let idx = scenes.length - 1;
  while (idx > 0 && t < start[scenes[idx].id]) idx--;
  const cur = scenes[idx];
  // the 3D world hard-cuts at a chapter change; a flash and a push hide it under the overlay's shock ring
  const shockCuts = scenes.filter((s, i) => i > 0 && scenes[i - 1].tr === "shock").map((s) => start[s.id]);
  const dCut = Math.min(...shockCuts.map((c) => Math.abs(t - c)));
  const flash = dCut < TD / 2 ? 1 - dCut / (TD / 2) : 0;
  const dur = (s: string) => scenes.find((x) => x.id === s)!.len;
  return (
    <AbsoluteFill style={{ background: "#020205" }}>
      <AbsoluteFill style={{ filter: flash > 0 ? `brightness(${1 + 1.6 * flash}) blur(${6 * flash}px)` : undefined, transform: flash > 0 ? `scale(${1 + 0.1 * flash})` : undefined }}>
        <ThreeCanvas width={width} height={height} flat gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, near: 0.1, far: 500, position: [0, 2, 18] }}>
          <World p={p} tex={tex} t={t} cut={{ id: cur.id, start: start[cur.id], len: dur(cur.id) }} beat={beat} start={start} />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* scrims: top for the name, bottom for the price */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(180deg, rgba(2,2,5,.6) 0%, rgba(2,2,5,.3) 20%, transparent 30%, transparent 56%, rgba(2,2,5,.55) 66%, rgba(2,2,5,.7) 76%, rgba(2,2,5,.25) 90%)" }} />
      <AbsoluteFill style={{ zIndex: 1 }}>
        <Scenes
          scenes={scenes}
          bg="transparent"
          render={(id, lead) => {
            if (id === "hook") return <HookOverlay p={p} beat={beat} />;
            if (id === "outro") return <OutroOverlay p={p} lead={lead} beat={beat} />;
            if (id.startsWith("ch")) return <ChapterOverlay ch={p.chapters[Number(id.slice(2))]} lead={lead} />;
            const [ci, ii] = id.slice(2).split("_").map(Number);
            return <ItemOverlay ch={p.chapters[ci]} it={p.chapters[ci].items[ii]} lead={lead} beat={beat} itemBeats={p.beats.item} />;
          }}
        />
      </AbsoluteFill>
      <Shell p={{ ...p, duck: [0, ...p.chapters.map((_, i) => start[`ch${i}`]), start.outro, start.outro + OUT.lockup * beat] }} sfx={impactSfx(p, start, beat)} />
      {p.safeGuide ? <SafeGuide /> : null}
    </AbsoluteFill>
  );
};

// for the JSON builder / checks
export const impactShowcase = (cs: Color[]) => [...cs].sort((a, b) => chroma(b.hex) - chroma(a.hex))[0];
