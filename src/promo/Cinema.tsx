import React, { useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Easing, random, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Bloom, ChromaticAberration, DepthOfField, EffectComposer, Noise, SMAA, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import * as THREE from "three";
import { loadGFont } from "../stylelab/gfonts";
import { TRANSITIONS, iv } from "../stylelab/fx";
import { Scenes, Shell, TD, type Hit } from "./kit";
import { BrandScene, ChromeWord, ItemScene, Label, SafeGuide, chroma, colorSlot, showroomTimeline, type Brand, type Color, type ShowroomProps } from "./Showroom";

// "Cinema": the showroom collection rebuilt as a real WebGL world (Three.js), shot like a film.
// - Hook: a dark corridor. On the first beat a spotlight slams onto one hero bag in extreme close-up and "25" lands;
//   the camera pulls back and rises while the corridor's spotlights ignite pair by pair on the music, then it flies
//   over the hero and down the corridor of 24 lit pedestals into a warp.
// - Each brand: its bags stand in a line on pedestals over a glossy reflective floor, each under a volumetric
//   spotlight with dust in the beam, before a shader-made fluted-glass wall in the brand's accent. A high crane
//   establishes the line-up, then one camera move per bag (dolly, orbit, crane, low push) and a motion-blurred
//   whip-pan to the next. The hero swaps colour on the beat with a pop and a flash of its back-light.
// - Outro (18 beats, three acts): a low orbit inside a ring of all 25 bags whose pedestals light up one after another
//   ("25 MẪU BALO" and the four brands); a crane up over the ring for the voucher codes; then the end card: the shop
//   mark, lucas.vn and the main code, with the light pillar flaring, and a fade to black.
// Post: bloom, depth of field, chromatic aberration, vignette, grain, SMAA. Text, prices and colour rails are the
// showroom's HTML overlays inside the phone safe zone. The bags are product photos (no 3D models exist): each
// cut-out gets real thickness from stacked back layers, so it reads as solid while it yaws ±20°.
type Sfx = { file: string; peak: number; vol: number };
// One sound per role, used everywhere that role occurs, so the whole video sounds like one family.
type SfxKit = Record<"hit" | "ignite" | "riser" | "impact" | "whip" | "tick" | "sweep" | "swell" | "logo", Sfx>;
export type CinemaProps = ShowroomProps & { hook: ShowroomProps["hook"] & { gallery?: Color[] }; post?: string[]; sfxKit: SfxKit };

const S = 5.2; // spacing between bags in a brand line
const BAG_H = 2.4; // bag height in world units
const D = 18; // camera distance in product shots
const CORRIDOR_X = -600;
const HERO_Z = 8; // hook hero pedestal, in front of the corridor
const RING_X = -1200;
const RING_R = 7.5;
const brandX = (b: number) => b * 300;
const easeIO = Easing.bezier(0.65, 0, 0.35, 1);
const cl = (x: number) => Math.min(1, Math.max(0, x));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const col3 = (hex: string, k = 1) => new THREE.Color(hex).multiplyScalar(k);
const showcase = (cs: Color[]) => [...cs].sort((a, b) => chroma(b.hex) - chroma(a.hex))[0];
const hud = loadGFont("chakra_petch").family;
const serif = loadGFont("noto_serif_display").family;

// ---------------------------------------------------------------- textures (all loaded before the first frame)
const useTextures = (srcs: string[]) => {
  const [handle] = useState(() => delayRender("cinema textures"));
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
const localVert = /* glsl */ `
varying vec3 vL; void main(){ vL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;

// Glossy floor: dark, partly see-through (mirrored bags below show as reflections), fine grid, light pools.
// uMode 0: a line of bags along x; 1: the corridor; 2: a ring of bags around (uX0, 0).
const floorFrag = /* glsl */ `
uniform vec3 uAccent; uniform vec3 uCam; uniform float uMode; uniform float uX0; uniform float uLit;
varying vec3 vW;
void main(){
  vec2 p = vW.xz / 2.2;
  vec2 g = abs(fract(p - 0.5) - 0.5) / fwidth(p);
  float line = 1.0 - min(min(g.x, g.y), 1.0);
  float fade = exp(-length(vW.xz - uCam.xz) * 0.035);
  float pool;
  if (uMode < 0.5) { float px = vW.x - uX0; float c = px - ${S.toFixed(1)} * floor(px / ${S.toFixed(1)} + 0.5); pool = exp(-(c*c + vW.z*vW.z) / 1.6); }
  else if (uMode < 1.5) { float px = abs(vW.x - uX0) - 2.4; float cz = vW.z - 5.5 * floor(vW.z / 5.5 + 0.5); pool = exp(-(px*px + cz*cz) / 1.4) * step(vW.z, 1.0); }
  else { float r = length(vW.xz - vec2(uX0, 0.0)); pool = exp(-pow(r - ${RING_R.toFixed(1)}, 2.0) / 1.2) + 0.8 * exp(-r * r / 3.0); }
  pool *= uLit;
  vec3 c = vec3(0.010, 0.013, 0.019) + uAccent * line * 0.13 * fade * (0.35 + 0.65 * uLit) + vec3(0.55, 0.65, 0.8) * pool * 0.09;
  gl_FragColor = vec4(c, 0.80 - pool * 0.28);
}`;

// Fluted (reeded) glass wall in world space, with light beams drifting behind the reeds.
const flutedFrag = /* glsl */ `
uniform float uT; uniform vec3 uA; uniform vec3 uB; uniform float uCols;
varying vec2 vUv; varying vec3 vW;
float wave(float x, float k, float s, float ph, float p){ return pow(0.5 + 0.5 * sin(x * k + uT * s + ph), p); }
void main(){
  float x = vW.x / uCols; float f = fract(x); float n = (f - 0.5) * 2.0;
  float u = vW.x + n * 0.35; // each reed bends the light behind it
  float L = wave(u, 0.21, 0.35, 0.0, 6.0) + 0.7 * wave(u, 0.37, -0.5, 1.3, 9.0) + 0.45 * wave(u, 0.63, 0.27, 2.0, 12.0);
  L *= smoothstep(-2.0, 9.0, vW.y) * (1.0 - smoothstep(16.0, 30.0, vW.y));
  float shade = 0.55 + 0.45 * cos(n * 1.5708);
  float edge = 1.0 - 0.6 * smoothstep(0.86, 1.0, abs(n));
  float spec = pow(max(0.0, 1.0 - abs(n - 0.35) * 3.0), 6.0) * 0.35 * (0.3 + L);
  vec3 c = uB + uA * L * shade * edge * 0.95 + vec3(1.0) * spec * 0.25 * length(uA);
  gl_FragColor = vec4(c, 1.0);
}`;

// Volumetric light cone: bright where it faces the camera, fading toward its rim and its foot.
const coneVert = /* glsl */ `
varying vec3 vN; varying vec3 vV; varying vec2 vUv;
void main(){ vUv = uv; vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = -normalize(mv.xyz); gl_Position = projectionMatrix * mv; }`;
const coneFrag = /* glsl */ `
uniform vec3 uC; uniform float uI;
varying vec3 vN; varying vec3 vV; varying vec2 vUv;
void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, 2.2) * pow(vUv.y, 0.7) * uI; gl_FragColor = vec4(uC * a, a); }`;
const ringFrag = /* glsl */ `
uniform vec3 uC; uniform float uT;
varying vec3 vL;
void main(){ float a = atan(vL.y, vL.x) / 6.28318; float d = step(fract(a * 56.0 + uT), 0.22); gl_FragColor = vec4(uC * d, d); }`;
// A specular band sweeping across the bag (masked by its alpha).
const sheenFrag = /* glsl */ `
uniform sampler2D uMap; uniform float uP;
varying vec2 vUv;
void main(){ float a = step(0.5, texture2D(uMap, vUv).a); float b = exp(-pow((vUv.x * 0.7 + (1.0 - vUv.y) * 0.3 - uP) * 5.0, 2.0)); vec3 c = vec3(0.85, 0.95, 1.0) * b * 0.30 * a; gl_FragColor = vec4(c, 1.0); }`;
const haloFrag = /* glsl */ `
uniform vec3 uC; varying vec2 vUv;
void main(){ vec2 d = vUv - vec2(0.5, 0.45); float a = exp(-dot(d, d) * 9.0); gl_FragColor = vec4(uC * a, a); }`;

// ---------------------------------------------------------------- world pieces
type V3 = [number, number, number];

const Floor: React.FC<{ accent: string; cam: THREE.Vector3; mode: 0 | 1 | 2; x0: number; at: V3; lit?: number }> = ({ accent, cam, mode, x0, at, lit = 1 }) => {
  const u = useMemo(() => ({ uAccent: { value: col3(accent) }, uCam: { value: V(0, 0, 0) }, uMode: { value: mode }, uX0: { value: x0 }, uLit: { value: 1 } }), [accent, mode, x0]);
  u.uCam.value.copy(cam);
  u.uLit.value = lit;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={at} renderOrder={1}>
      <planeGeometry args={[420, 420]} />
      <shaderMaterial vertexShader={vWorld} fragmentShader={floorFrag} uniforms={u} transparent depthWrite={false} />
    </mesh>
  );
};

const Fluted: React.FC<{ t: number; accent: string; base: string; at: V3; w: number; h: number; cols: number; k?: number }> = ({ t, accent, base, at, w, h, cols, k = 0.42 }) => {
  const u = useMemo(() => ({ uT: { value: 0 }, uA: { value: col3(accent, k) }, uB: { value: col3(base) }, uCols: { value: cols } }), [accent, base, cols, k]);
  u.uT.value = t;
  return (
    <mesh position={at}>
      <planeGeometry args={[w, h]} />
      <shaderMaterial vertexShader={vWorld} fragmentShader={flutedFrag} uniforms={u} fog={false} />
    </mesh>
  );
};

const Cone: React.FC<{ at: V3; color?: string; i?: number; h?: number; r?: number }> = ({ at, color = "#cfe4ff", i = 0.32, h = 7.2, r = 1.7 }) => {
  const u = useMemo(() => ({ uC: { value: col3(color) }, uI: { value: i } }), [color, i]);
  u.uI.value = i;
  return i <= 0.001 ? null : (
    <mesh position={[at[0], at[1] + h / 2, at[2]]}>
      <cylinderGeometry args={[0.06, r, h, 48, 1, true]} />
      <shaderMaterial vertexShader={coneVert} fragmentShader={coneFrag} uniforms={u} transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
    </mesh>
  );
};

const Dust: React.FC<{ t: number; seed: string; box: [number, number, number, number, number, number]; n: number }> = ({ t, seed, box, n }) => {
  const [x0, x1, y0, y1, z0, z1] = box;
  const base = useMemo(() => Array.from({ length: n }, (_, i) => [random(`${seed}x${i}`), random(`${seed}y${i}`), random(`${seed}z${i}`), random(`${seed}s${i}`)]), [seed, n]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const pos = new Float32Array(n * 3);
  base.forEach(([rx, ry, rz, rs], i) => {
    pos[i * 3] = x0 + (x1 - x0) * rx + 0.15 * Math.sin(t * 0.7 + rs * 20);
    pos[i * 3 + 1] = y0 + (y1 - y0) * ((ry + t * 0.02 * (0.5 + rs)) % 1);
    pos[i * 3 + 2] = z0 + (z1 - z0) * rz + 0.15 * Math.cos(t * 0.5 + rs * 30);
  });
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return (
    <points geometry={geo}>
      <pointsMaterial size={0.028} color="#d8ebff" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation />
    </points>
  );
};

// Pedestal: dark disc, a glowing rim (blooms) and a dashed ring turning around it. lit 0..1 powers it up.
const Pedestal: React.FC<{ at: V3; accent: string; t: number; lit?: number }> = ({ at, accent, t, lit = 1 }) => {
  const u = useMemo(() => ({ uC: { value: col3(accent, 0.9) }, uT: { value: 0 } }), [accent]);
  u.uT.value = t * 0.25;
  u.uC.value.copy(col3(accent, 0.9 * lit));
  return (
    <group position={at}>
      <mesh position={[0, 0.04, 0]} renderOrder={2}>
        <cylinderGeometry args={[1.05, 1.1, 0.08, 64]} />
        <meshBasicMaterial color="#141a23" />
      </mesh>
      <mesh position={[0, 0.085, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
        <torusGeometry args={[1.06, 0.012, 8, 96]} />
        <meshBasicMaterial color={col3(accent, 0.08 + 1.17 * lit)} toneMapped={false} />
      </mesh>
      {lit > 0.01 ? (
        <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2}>
          <ringGeometry args={[1.2, 1.24, 192]} />
          <shaderMaterial vertexShader={localVert} fragmentShader={ringFrag} uniforms={u} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ) : null}
    </group>
  );
};

const Halo: React.FC<{ at: V3; accent: string; k: number; y?: number }> = ({ at, accent, k, y = 1.35 }) => {
  const u = useMemo(() => ({ uC: { value: col3(accent, 0.55) } }), [accent]);
  u.uC.value.copy(col3(accent, 0.55 * k));
  return k <= 0.01 ? null : (
    <mesh position={[at[0], y, at[2] - 0.9]}>
      <planeGeometry args={[5, 5]} />
      <shaderMaterial vertexShader={uvVert} fragmentShader={haloFrag} uniforms={u} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </mesh>
  );
};

// A backpack photo standing on its pedestal, made solid by darker layers stacked behind it, mirrored below the floor.
// lit 0..1 dims it in the dark before its spotlight comes on; pop briefly scales it up on a colour swap.
const Bag: React.FC<{ tex: THREE.Texture; aspect: number; at: V3; yaw: number; sweep: number; h?: number; lit?: number; pop?: number }> = ({
  tex,
  aspect,
  at,
  yaw,
  sweep,
  h = BAG_H,
  lit = 1,
  pop = 0,
}) => {
  const w = h * aspect;
  const u = useMemo(() => ({ uMap: { value: tex }, uP: { value: 0 } }), [tex]);
  u.uP.value = sweep;
  const L = 0.1 + 0.9 * lit;
  const layers = 8;
  return (
    <group position={[at[0], at[1] + 0.08, at[2]]} rotation={[0, yaw, 0]} scale={1 + 0.05 * pop}>
      {Array.from({ length: layers }, (_, k) => (
        <mesh key={k} position={[0, h / 2, -(k + 1) * 0.018]} renderOrder={3}>
          <planeGeometry args={[w * (1 - k * 0.004), h * (1 - k * 0.003)]} />
          <meshBasicMaterial map={tex} color={new THREE.Color(L * (0.22 - k * 0.012), L * (0.23 - k * 0.012), L * (0.26 - k * 0.012))} alphaTest={0.5} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <mesh position={[0, h / 2, 0]} renderOrder={4}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} color={new THREE.Color(L, L, L)} alphaTest={0.5} toneMapped={false} />
      </mesh>
      {sweep > -0.5 ? (
        <mesh position={[0, h / 2, 0.004]} renderOrder={5}>
          <planeGeometry args={[w, h]} />
          <shaderMaterial vertexShader={uvVert} fragmentShader={sheenFrag} uniforms={u} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </mesh>
      ) : null}
      {/* reflection, seen through the semi-transparent floor */}
      <mesh position={[0, -h / 2 - 0.16, 0]} scale={[1, -1, 1]} renderOrder={0}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} color={new THREE.Color(L, L, L)} transparent opacity={0.32} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

// ---------------------------------------------------------------- hook timing (in beats of the music)
const HOOK = { close: 1.5, reveal: 4, pairs: 12, groups: 5 }; // close-up until beat 1.5, pull-back until 4, then fly-through
// the corridor lights up in 5 groups of pairs, one group per half-beat from beat 1.5
const igniteGroup = (g: number, beat: number) => (HOOK.close + 0.5 * g) * beat;
const ignite = (k: number, beat: number) => igniteGroup(Math.floor((k * HOOK.groups) / HOOK.pairs), beat);
const OUT = { codes: 6, lockup: 12, beats: 18 }; // outro acts, in beats

// ---------------------------------------------------------------- camera
type Pose = { pos: THREE.Vector3; tgt: THREE.Vector3; focus: number; range: number };
const lerpPose = (a: Pose, b: Pose, k: number): Pose => ({
  pos: a.pos.clone().lerp(b.pos, k),
  tgt: a.tgt.clone().lerp(b.tgt, k),
  focus: a.focus + (b.focus - a.focus) * k,
  range: a.range + (b.range - a.range) * k,
});
// One camera move per product, cycling through four kinds so consecutive shots differ.
const itemPose = (x: number, i: number, u: number): Pose => {
  const k = easeIO(cl(u));
  const tgt = V(x, 0.1, 0);
  const kind = i % 4;
  let pos: THREE.Vector3;
  if (kind === 0) pos = V(x, 2.6, D * (1.1 - 0.14 * k)); // dolly in
  else if (kind === 1) {
    const a = THREE.MathUtils.degToRad(-22 + 30 * k); // orbit
    pos = V(x + D * Math.sin(a), 2.3, D * Math.cos(a));
  } else if (kind === 2) pos = V(x, 7.5 - 4.9 * k, D * 1.02); // crane down
  else pos = V(x - 1.5 + 2.2 * k, 0.7 + 0.6 * k, D * (1.04 - 0.08 * k)); // low push with a drift
  return { pos, tgt, focus: pos.distanceTo(V(x, 1.2, 0)), range: 3 };
};

const hookPose = (t: number, beat: number): Pose => {
  const hero = V(CORRIDOR_X, 1.25, HERO_Z);
  const a0: Pose = { pos: V(CORRIDOR_X + 1.8, 0.55, HERO_Z + 8.2), tgt: V(CORRIDOR_X, 1.2, HERO_Z), focus: 8.4, range: 2 };
  const a1: Pose = { pos: V(CORRIDOR_X + 1.2, 0.75, HERO_Z + 7.0), tgt: V(CORRIDOR_X, 1.2, HERO_Z), focus: 7.1, range: 2 };
  const b1: Pose = { pos: V(CORRIDOR_X + 2.6, 5.6, 27), tgt: V(CORRIDOR_X, 0.8, -12), focus: 19, range: 14 };
  if (t < HOOK.close * beat) return lerpPose(a0, a1, t / (HOOK.close * beat));
  if (t < HOOK.reveal * beat) {
    const k = easeIO(cl((t - HOOK.close * beat) / ((HOOK.reveal - HOOK.close) * beat)));
    const p = lerpPose(a1, b1, k);
    return { ...p, focus: p.pos.distanceTo(hero) };
  }
  // fly over the hero and down the corridor
  const k = (t - HOOK.reveal * beat) / ((10 - HOOK.reveal) * beat);
  const e = Easing.bezier(0.45, 0, 0.75, 1)(cl(k));
  const z = 27 - 78 * e;
  const y = 1.8 + 3.8 * Math.pow(1 - cl(k), 1.4);
  return { pos: V(CORRIDOR_X + 2.6 * (1 - e), y, z), tgt: V(CORRIDOR_X, 1.0 + 0.3 * (1 - e), z - 15), focus: 13, range: 12 };
};

const ringPose = (tt: number, beat: number): Pose => {
  const p1 = (k: number): Pose => {
    const a = -0.95 + 0.55 * k; // rising orbit just outside the ring, the near arc low in frame
    const r = 20 - 1.5 * k;
    return { pos: V(RING_X + r * Math.sin(a), 3.4 + 1.6 * k, r * Math.cos(a)), tgt: V(RING_X, 2.2, 0), focus: r - RING_R + 1, range: 6 };
  };
  const high = (a: number, r: number, h: number): Pose => ({ pos: V(RING_X + r * Math.sin(a), h, r * Math.cos(a)), tgt: V(RING_X, 4.6, 0), focus: r, range: 14 });
  if (tt < OUT.codes * beat) return p1(easeIO(cl(tt / (OUT.codes * beat))));
  if (tt < OUT.lockup * beat) return lerpPose(p1(1), high(0.05, 25, 12), easeIO(cl((tt - OUT.codes * beat) / ((OUT.lockup - OUT.codes) * beat))));
  const k = cl((tt - OUT.lockup * beat) / ((OUT.beats - OUT.lockup) * beat));
  return high(0.05 + 0.3 * k, 25 - 2.5 * k, 12 - 1.2 * k);
};

type Shot = { pose: Pose; whip: number; warp: number; set: string };
const makeCamera = (p: CinemaProps) => {
  const { scenes, start, beat } = showroomTimeline(p);
  const pad = TD / 2;
  const poseOf = (id: string, u: number, tt: number): Pose => {
    if (id === "hook") return hookPose(tt, beat);
    if (id === "outro") return ringPose(tt, beat);
    if (id.startsWith("brand")) {
      const b = Number(id.slice(5));
      const x = brandX(b);
      const n = p.brands[b].items.length;
      const from: Pose = { pos: V(x - 6, 10, 32), tgt: V(x + Math.min(12, (n - 1) * S * 0.5), 0.6, 0), focus: 0, range: 8 };
      const pose = lerpPose(from, itemPose(x, 0, 0), easeIO(cl(u)));
      return { ...pose, focus: pose.pos.distanceTo(V(x, 1.2, 0)) };
    }
    const [b, i] = id.slice(4).split("_").map(Number);
    return itemPose(brandX(b) + i * S, i, u);
  };
  const setOf = (id: string) => (id === "hook" ? "hook" : id === "outro" ? "ring" : `b${id.startsWith("brand") ? id.slice(5) : id.slice(4).split("_")[0]}`);
  return (t: number): Shot => {
    let idx = scenes.length - 1;
    while (idx > 0 && t < start[scenes[idx].id]) idx--;
    const s = scenes[idx];
    const at = (j: number, tt: number) => poseOf(scenes[j].id, (tt - start[scenes[j].id]) / scenes[j].len, tt - start[scenes[j].id]);
    let pose = at(idx, t);
    let whip = 0;
    let warp = 0;
    const next = scenes[idx + 1];
    const prev = idx > 0 ? scenes[idx - 1] : null;
    // item → item of the same brand: whip-pan along the line (blend the two moves across the overlap)
    const glide = (a: string, b: string) => a.startsWith("item") && b.startsWith("item") && a.split("_")[0] === b.split("_")[0];
    if (next && glide(s.id, next.id) && t > start[next.id] - pad) {
      const k = (t - (start[next.id] - pad)) / (2 * pad);
      pose = lerpPose(pose, at(idx + 1, start[next.id]), easeIO(cl(k)));
      whip = Math.sin(Math.PI * cl(k));
    } else if (prev && glide(prev.id, s.id) && t < start[s.id] + pad) {
      const k = (t - (start[s.id] - pad)) / (2 * pad);
      pose = lerpPose(at(idx - 1, start[s.id]), pose, easeIO(cl(k)));
      whip = Math.sin(Math.PI * cl(k));
    } else {
      // hard cut between sets (hook → chapter, last bag → next chapter / outro): a warp flash covers it
      const continuous = (a: string, b: string) => glide(a, b) || (a.startsWith("brand") && b.startsWith("item"));
      const dStart = prev && !continuous(prev.id, s.id) ? Math.abs(t - start[s.id]) : 9;
      const dEnd = next && !continuous(s.id, next.id) ? Math.abs(t - start[next.id]) : 9;
      const d = Math.min(dStart, dEnd);
      if (d < pad) warp = 1 - d / pad;
    }
    return { pose, whip, warp, set: setOf(s.id) };
  };
};

const Rig: React.FC<{ pose: Pose; shake: number }> = ({ pose, shake }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  camera.position.copy(pose.pos);
  camera.position.x += shake * Math.sin(pose.pos.z * 97);
  camera.position.y += shake * Math.cos(pose.pos.z * 61);
  camera.lookAt(pose.tgt);
  camera.fov = 30;
  camera.near = 0.1;
  camera.far = 600;
  camera.updateProjectionMatrix();
  return null;
};

// ---------------------------------------------------------------- the 3D world (only the set the camera is in is drawn)
const World: React.FC<{
  p: CinemaProps;
  tex: Record<string, THREE.Texture>;
  t: number;
  shot: Shot;
  activeId: string;
  local: number;
  beat: number;
}> = ({ p, tex, t, shot, activeId, local, beat }) => {
  const { pose, set } = shot;
  const gallery = p.hook.gallery ?? p.brands.flatMap((b) => b.items.map((it) => showcase(it.colors)));
  const hero = [...gallery].sort((a, b) => chroma(b.hex) - chroma(a.hex))[0];
  const corridor = gallery.filter((c) => c !== hero).slice(0, HOOK.pairs * 2);
  const yaw = (i: number) => 0.34 * Math.sin((2 * Math.PI * (t + i * 0.7)) / 3.4);
  const post = p.post ?? ["dof", "bloom", "ca", "vignette", "noise", "smaa"];
  const slam = Math.max(0, 1 - t / 0.35); // first-beat light slam on the hero
  const outT = t - showroomTimeline(p).start.outro; // seconds into the outro
  return (
    <>
      <color attach="background" args={["#020306"]} />
      <fog attach="fog" args={["#03050a", 22, 75]} />
      <Rig pose={pose} shake={set === "hook" ? 0.05 * slam : 0} />

      {set === "hook" ? (
        <group>
          <Fluted t={t} accent="#2f6fd6" base="#02040a" at={[CORRIDOR_X, 14, -90]} w={160} h={70} cols={1.4} k={0.42 * cl((t - ignite(0, beat)) / 0.4) + 0.08} />
          <Floor accent="#7fb8ff" cam={pose.pos} mode={1} x0={CORRIDOR_X} at={[CORRIDOR_X, 0, -40]} lit={0.4 + 0.6 * cl((t - ignite(0, beat)) / 0.6)} />
          {/* the hero, lit from the first frame */}
          <Halo at={[CORRIDOR_X, 0, HERO_Z]} accent="#ffb36b" k={1 + 2 * slam} />
          <Pedestal at={[CORRIDOR_X, 0, HERO_Z]} accent="#ffd9a8" t={t} />
          <Bag tex={tex[hero.cut]} aspect={hero.aspect} at={[CORRIDOR_X, 0, HERO_Z]} yaw={0.3 * Math.sin(t * 1.4) - 0.15} sweep={iv(t, [0.05, 0.9], [-0.4, 1.4])} />
          <Cone at={[CORRIDOR_X, 0, HERO_Z]} i={0.5 + 1.2 * slam} />
          {corridor.map((c, i) => {
            const side = i % 2 ? 1 : -1;
            const pair = Math.floor(i / 2);
            const lit = cl((t - ignite(pair, beat)) / 0.12);
            const at: V3 = [CORRIDOR_X + side * 2.4, 0, -pair * 5.5];
            return (
              <group key={`c${i}`}>
                <Pedestal at={at} accent={side > 0 ? "#9fe8ff" : "#b9a4ff"} t={t} lit={lit} />
                <Bag tex={tex[c.cut]} aspect={c.aspect} at={at} yaw={-side * 0.42 + 0.15 * Math.sin(t + i)} sweep={-1} h={2.0} lit={lit} />
                <Cone at={at} i={0.22 * lit + 0.5 * Math.max(0, 1 - (t - ignite(pair, beat)) / 0.25) * lit} />
              </group>
            );
          })}
          <Dust t={t} seed="corr" box={[CORRIDOR_X - 4, CORRIDOR_X + 4, 0, 6, -70, 14]} n={700} />
        </group>
      ) : null}

      {p.brands.map((b: Brand, bi) => {
        if (set !== `b${bi}`) return null;
        const x0 = brandX(bi);
        return (
          <group key={`b${bi}`}>
            <Fluted t={t + bi * 7} accent={b.accent} base="#020306" at={[x0 + 40, 10, -26]} w={260} h={60} cols={0.9} />
            <Floor accent={b.accent} cam={pose.pos} mode={0} x0={x0} at={[x0 + 40, 0, 0]} />
            {b.items.map((it, ii) => {
              const at: V3 = [x0 + ii * S, 0, 0];
              const active = activeId === `item${bi}_${ii}`;
              const cs = colorSlot(local, it.colors.length, beat);
              const c = active ? it.colors[cs.ci] : showcase(it.colors);
              const pop = active && it.colors.length > 1 && cs.slot > 0 ? Math.max(0, 1 - cs.since / 0.25) : 0;
              return (
                <group key={ii}>
                  <Halo at={at} accent={b.accent} k={active ? 1 + 1.2 * pop : 0.5} />
                  <Pedestal at={at} accent={b.accent} t={t} />
                  <Bag tex={tex[c.cut]} aspect={c.aspect} at={at} yaw={yaw(ii)} sweep={active ? iv(local, [0.15, 1.1], [-0.4, 1.4]) : -1} pop={pop} />
                  <Cone at={at} i={active ? 0.38 + 0.25 * pop : 0.2} />
                </group>
              );
            })}
            <Dust t={t} seed={`b${bi}`} box={[x0 - 6, x0 + b.items.length * S, 0, 7, -4, 4]} n={260 + b.items.length * 40} />
          </group>
        );
      })}

      {set === "ring" ? (
        <group>
          <Fluted t={t} accent="#4f86ff" base="#020306" at={[RING_X, 10, -32]} w={200} h={60} cols={1.1} k={0.35} />
          <Floor accent="#9fe8ff" cam={pose.pos} mode={2} x0={RING_X} at={[RING_X, 0, 0]} />
          {/* light pillar in the middle */}
          <Cone at={[RING_X, 0, 0]} i={0.45 + 0.3 * cl(outT / (OUT.codes * beat)) + 0.9 * Math.max(0, 1 - Math.abs(outT - OUT.lockup * beat) / 0.5)} h={14} r={1.4} color="#d6ecff" />
          <Halo at={[RING_X, 0, 0.9]} accent="#9fe8ff" k={1 + 0.6 * cl(outT / (OUT.codes * beat)) + 1.5 * Math.max(0, 1 - Math.abs(outT - OUT.lockup * beat) / 0.6)} y={2} />
          {gallery.map((c, i) => {
            const a = (2 * Math.PI * i) / gallery.length;
            const at: V3 = [RING_X + RING_R * Math.sin(a), 0, RING_R * Math.cos(a)];
            const face = Math.atan2(pose.pos.x - at[0], pose.pos.z - at[2]); // every bag turns to the camera
            const lit = cl((outT - (0.25 + (i * (OUT.codes * beat - 0.6)) / gallery.length)) / 0.15); // a light runs round the ring
            return (
              <group key={`r${i}`}>
                <Pedestal at={at} accent={["#9fe8ff", "#ffb36b", "#5ff2d0", "#f3d38c"][i % 4]} t={t} lit={lit} />
                <Bag tex={tex[c.cut]} aspect={c.aspect} at={at} yaw={face} sweep={-1} h={2.1} lit={0.3 + 0.7 * lit} />
              </group>
            );
          })}
          <Dust t={t} seed="ring" box={[RING_X - 12, RING_X + 12, 0, 9, -12, 12]} n={600} />
        </group>
      ) : null}

      {post.length ? (
        // multisampling must stay 0: with MSAA the composer outputs black under ANGLE (headless render)
        <EffectComposer multisampling={0}>
          {post.includes("dof") ? <DepthOfField worldFocusDistance={pose.focus} worldFocusRange={pose.range} bokehScale={5} /> : <></>}
          {post.includes("bloom") ? <Bloom luminanceThreshold={0.78} luminanceSmoothing={0.2} intensity={1.15} mipmapBlur /> : <></>}
          {post.includes("ca") ? <ChromaticAberration offset={new THREE.Vector2(0.0009, 0.0006)} radialModulation modulationOffset={0.35} /> : <></>}
          {post.includes("vignette") ? <Vignette offset={0.25} darkness={0.75} /> : <></>}
          {post.includes("noise") ? <Noise premultiply blendFunction={BlendFunction.SCREEN} opacity={0.06} /> : <></>}
          {post.includes("smaa") ? <SMAA /> : <></>}
        </EffectComposer>
      ) : null}
    </>
  );
};

// ---------------------------------------------------------------- hook text (cinema version)
const CinemaHook: React.FC<{ p: CinemaProps; beat: number }> = ({ p, beat }) => {
  const f = useCurrentFrame();
  const t = f / 30;
  const slam = iv(t, [0, 0.18], [0, 1], Easing.out(Easing.back(1.6)));
  const line2 = iv(t, [HOOK.close * beat, HOOK.close * beat + 0.3], [0, 1], Easing.out(Easing.cubic));
  const brands = iv(t, [HOOK.reveal * beat, HOOK.reveal * beat + 0.45], [0, 1]);
  const pill = iv(t, [5 * beat, 5 * beat + 0.3], [0, 1], Easing.out(Easing.back(1.4)));
  const sweep = iv(t, [5 * beat + 0.3, 5 * beat + 1.1], [-30, 130]);
  const priceTxt = p.hook.sub.match(/[\d.]+₫?$/)?.[0] ?? "";
  const lead = p.hook.sub.replace(priceTxt, "").trim();
  return (
    <AbsoluteFill>
      {/* white flash on the first beat */}
      <AbsoluteFill style={{ background: "#fff", opacity: iv(t, [0, 0.22], [0.9, 0]), mixBlendMode: "screen" }} />
      <div style={{ position: "absolute", top: 236, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ transform: `scale(${2.1 - 1.1 * slam})`, opacity: cl(slam * 3), filter: `blur(${(1 - slam) * 16}px)` }}>
          <ChromeWord text={p.hook.big} size={300} t={t} sweepAt={0.25} />
        </div>
        <div style={{ marginTop: 10, opacity: line2, transform: `translateY(${(1 - line2) * 60}px)`, clipPath: `inset(0 0 ${(1 - line2) * 100}% 0)` }}>
          <ChromeWord text={p.hook.line} size={110} t={t - HOOK.close * beat} depth={8} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1170, left: 0, right: 0, textAlign: "center", opacity: brands }}>
        <Label style={{ fontSize: 34, letterSpacing: "0.18em", color: "#cfe9ff", textShadow: "0 2px 12px rgba(0,0,0,.9)" }}>
          {p.hook.brands.slice(0, Math.ceil(brands * p.hook.brands.length))}
        </Label>
      </div>
      <div style={{ position: "absolute", top: 1240, left: 0, right: 0, textAlign: "center", opacity: cl(pill * 2), transform: `scale(${0.7 + 0.3 * pill})` }}>
        <div
          style={{
            position: "relative",
            display: "inline-block",
            padding: "14px 40px 18px",
            borderRadius: 26,
            background: "linear-gradient(135deg, rgba(255,255,255,.16), rgba(255,255,255,.05))",
            border: "1.5px solid rgba(159,232,255,.55)",
            boxShadow: "0 0 40px rgba(159,232,255,.35), inset 0 1px 0 rgba(255,255,255,.4)",
            overflow: "hidden",
          }}
        >
          <div style={{ fontFamily: serif, fontSize: 40, color: "#fff" }}>{lead}</div>
          <div style={{ fontFamily: hud, fontWeight: 700, fontSize: 84, lineHeight: 1, color: "#9fe8ff", textShadow: "0 0 24px rgba(159,232,255,.7)" }}>{priceTxt}</div>
          <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sweep - 12}%, rgba(255,255,255,.55) ${sweep}%, transparent ${sweep + 12}%)` }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- outro text, in three acts
const CinemaOutro: React.FC<{ p: CinemaProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = f / fps - lead;
  const B = (n: number) => n * beat;
  const act = (a: number, b: number) => (t < a ? iv(t, [a, a + 0.35], [0, 1]) : iv(t, [b - 0.3, b], [1, 0])); // fade in at a, out by b
  const [main, ...rest] = p.outro.codes;
  const brands = p.brands.map((b) => ({ name: b.name, accent: b.accent }));
  const a1 = act(0.15, B(OUT.codes));
  const a2 = t < B(OUT.codes) ? 0 : act(B(OUT.codes), B(OUT.lockup));
  const a3 = t < B(OUT.lockup) ? 0 : iv(t, [B(OUT.lockup), B(OUT.lockup) + 0.3], [0, 1]);
  const pop = (at: number) => iv(t, [at, at + 0.35], [0, 1], Easing.out(Easing.back(1.5)));
  const sweep = iv(t, [B(OUT.codes) + 0.2, B(OUT.codes) + 1.0], [-30, 130]);
  return (
    <AbsoluteFill>
      {/* act 1: the whole range */}
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", opacity: a1, transform: `translateY(${-40 * (1 - a1)}px)` }}>
        <Label style={{ fontSize: 34, letterSpacing: "0.4em", color: "#cfe9ff" }}>Trọn bộ</Label>
        <div style={{ marginTop: 10 }}>
          <ChromeWord text={`${p.hook.big} MẪU BALO`} size={104} t={t - 0.3} depth={9} />
        </div>
        <div style={{ marginTop: 26, display: "flex", justifyContent: "center", gap: 14 }}>
          {brands.map((b, i) => {
            const k = pop(B(1 + i));
            return (
              <span key={b.name} style={{ display: "inline-block", padding: "8px 18px", borderRadius: 12, border: `1.5px solid ${b.accent}`, color: "#fff", background: "rgba(6,10,16,.55)", fontFamily: hud, fontWeight: 700, fontSize: 30, letterSpacing: "0.08em", boxShadow: `0 0 18px ${b.accent}55`, opacity: cl(k * 2), transform: `scale(${0.6 + 0.4 * k})` }}>
                {b.name.toUpperCase()}
              </span>
            );
          })}
        </div>
      </div>
      {/* act 2: the voucher codes */}
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", opacity: a2 }}>
        <Label style={{ fontSize: 34, color: "#cfe9ff" }}>{p.outro.title}</Label>
        <div style={{ marginTop: 22, transform: `scale(${0.85 + 0.15 * pop(B(OUT.codes))})` }}>
          <div style={{ position: "relative", display: "inline-block", padding: "22px 48px", borderRadius: 24, border: "2px dashed rgba(255,255,255,.7)", background: "linear-gradient(135deg, rgba(127,231,255,.22), rgba(139,123,255,.18))", boxShadow: "0 0 40px rgba(127,231,255,.25)", overflow: "hidden" }}>
            <ChromeWord text={main.code} size={104} t={t - B(OUT.codes)} depth={8} />
            <div style={{ fontFamily: serif, fontSize: 50, color: "#fff", marginTop: 8 }}>{main.text}</div>
            <div style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${sweep - 12}%, rgba(255,255,255,.45) ${sweep}%, transparent ${sweep + 12}%)` }} />
          </div>
        </div>
        {rest.map((c, i) => (
          <div key={c.code} style={{ marginTop: 24, opacity: iv(t, [B(OUT.codes + 2 + i), B(OUT.codes + 2 + i) + 0.3], [0, 1]), fontFamily: hud, fontSize: 34, color: "#e6eef6" }}>
            <span style={{ padding: "4px 14px", borderRadius: 8, background: "#5ff2d0", color: "#061018", fontWeight: 700, marginRight: 14 }}>{c.code}</span>
            {c.text}
          </div>
        ))}
        <div style={{ marginTop: 24, fontFamily: serif, fontSize: 44, color: "rgba(255,255,255,.88)", opacity: iv(t, [B(OUT.codes + 3), B(OUT.codes + 3) + 0.35], [0, 1]) }}>{p.outro.note}</div>
      </div>
      {/* act 3: end card */}
      <div style={{ position: "absolute", top: 240, left: 0, right: 0, textAlign: "center", opacity: a3 }}>
        {p.logo ? (
          <img
            src={staticFile(p.logo)}
            style={{ height: 190, transform: `scale(${0.7 + 0.3 * pop(B(OUT.lockup))})`, filter: "drop-shadow(0 0 24px rgba(127,200,255,.75)) drop-shadow(0 6px 16px rgba(0,0,0,.6))" }}
          />
        ) : null}
        <div style={{ marginTop: 18, opacity: iv(t, [B(OUT.lockup) + 0.25, B(OUT.lockup) + 0.6], [0, 1]) }}>
          <ChromeWord text={p.outro.site} size={140} t={t - B(OUT.lockup) - 0.3} depth={10} />
        </div>
        <div style={{ marginTop: 26, opacity: iv(t, [B(OUT.lockup + 2), B(OUT.lockup + 2) + 0.35], [0, 1]) }}>
          <span style={{ display: "inline-block", padding: "10px 28px", borderRadius: 40, background: "linear-gradient(90deg, #9fe8ff, #b9a4ff)", color: "#061018", fontFamily: hud, fontWeight: 700, fontSize: 36, letterSpacing: "0.06em", boxShadow: "0 0 30px rgba(159,232,255,.5)" }}>
            {`Nhập mã ${main.code} khi thanh toán`}
          </span>
        </div>
      </div>
      {/* fade to black over the last half second */}
      <AbsoluteFill style={{ background: "#000", opacity: iv(f, [durationInFrames - 0.5 * fps, durationInFrames - 1], [0, 1]) }} />
    </AbsoluteFill>
  );
};

// Overlay text slides with the camera's whip instead of swinging (the 3D world does the swinging).
TRANSITIONS.slide_x = (q) => {
  const k = easeIO(cl(q));
  return { a: { opacity: 1 - cl(q * 2), transform: `translateX(${-260 * k}px)` }, b: { opacity: cl(q * 2 - 0.6) * 2.5, transform: `translateX(${260 * (1 - k)}px)` } };
};

// ---------------------------------------------------------------- sound
// One sample per role (p.sfxKit, levels set against the music by capcut_autopilot.loudness), each placed so its
// loudest moment lands on the visual event it belongs to:
//   hit: first-beat slam · ignite: each group of corridor lights · riser → impact: every set change (into each
//   chapter, into the outro) · whip: the middle of each bag-to-bag whip-pan · tick: each price strike ·
//   sweep: the light sweeping the hook's price pill and the outro's code card · swell: the ring lighting up ·
//   logo: the end card. No sound on colour swaps, so the beat-synced bag changes stay clean.
const cinemaSfx = (p: CinemaProps, start: Record<string, number>, beat: number): Hit[] => {
  const k = p.sfxKit;
  const h = (role: keyof SfxKit, at: number, extra: Partial<Hit> = {}): Hit => ({ ...k[role], at, ...extra });
  const out: Hit[] = [h("hit", 0, { dur: 2.4 })];
  for (let g = 0; g < HOOK.groups; g++) out.push(h("ignite", igniteGroup(g, beat), { vol: k.ignite.vol * (0.8 + 0.1 * g) }));
  out.push(h("sweep", 5 * beat + 0.45, { dur: 1.6 }));
  const cuts = [...p.brands.map((_, i) => start[`brand${i}`]), start.outro];
  for (const c of cuts) out.push(h("riser", c), h("impact", c, { dur: 2.2 }));
  p.brands.forEach((b, bi) =>
    b.items.forEach((_, ii) => {
      const at = start[`item${bi}_${ii}`];
      if (ii > 0) out.push(h("whip", at, { dur: 1.6 }));
      out.push(h("tick", at + 1.5 * beat));
    }),
  );
  out.push(h("swell", start.outro + OUT.codes * beat, { skip: Math.max(0, k.swell.peak - (OUT.codes * beat - 0.3)), dur: OUT.codes * beat + 0.8 }));
  out.push(h("sweep", start.outro + OUT.codes * beat + 0.45, { dur: 1.6 }));
  out.push(h("logo", start.outro + OUT.lockup * beat, { skip: Math.max(0, k.logo.peak - (OUT.lockup - OUT.codes) * beat * 0.5) }));
  return out;
};
const duckTimes = (p: CinemaProps, start: Record<string, number>, beat: number) => [0, ...p.brands.map((_, i) => start[`brand${i}`]), start.outro, start.outro + OUT.lockup * beat];

// ---------------------------------------------------------------- composition
export const Cinema: React.FC<CinemaProps> = (p) => {
  const f = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = f / fps;
  const { scenes, start, beat } = showroomTimeline(p);
  const overlayScenes = scenes.map((s) => ({ ...s, tr: s.tr === "orbit" ? "slide_x" : s.tr }));
  const gallery = p.hook.gallery ?? p.brands.flatMap((b) => b.items.map((it) => showcase(it.colors)));
  const tex = useTextures([...p.brands.flatMap((b) => b.items.flatMap((it) => it.colors.map((c) => c.cut))), ...gallery.map((c) => c.cut)]);
  const camera = useMemo(() => makeCamera(p), [p]);
  const shot = camera(t);
  const { whip, warp } = shot;
  let idx = scenes.length - 1;
  while (idx > 0 && t < start[scenes[idx].id]) idx--;
  const active = scenes[idx];
  const local = t - start[active.id];
  return (
    <AbsoluteFill style={{ background: "#020306" }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="whip">
          <feGaussianBlur stdDeviation={`${(28 * whip).toFixed(2)} 0`} />
        </filter>
      </svg>
      <AbsoluteFill
        style={{
          filter: `${whip > 0.02 ? "url(#whip) " : ""}${warp > 0 ? `blur(${10 * warp}px) brightness(${1 + 1.4 * warp})` : ""}` || undefined,
          transform: warp > 0 ? `scale(${1 + 0.18 * warp})` : undefined,
        }}
      >
        <ThreeCanvas width={width} height={height} flat gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, near: 0.1, far: 600, position: [0, 2, 18] }}>
          <World p={p} tex={tex} t={t} shot={shot} activeId={active.id} local={local} beat={beat} />
        </ThreeCanvas>
      </AbsoluteFill>
      {/* anamorphic flare on each chapter hit */}
      {p.brands.map((b, i) => {
        const k = t - start[`brand${i}`];
        return k > -0.1 && k < 1.2 ? (
          <AbsoluteFill key={i} style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: k < 0.1 ? iv(k, [-0.1, 0.1], [0, 1]) : iv(k, [0.1, 1.2], [1, 0]) }}>
            <div style={{ position: "absolute", left: -200, right: -200, top: 300, height: 6, background: `linear-gradient(90deg, transparent, ${b.accent}, #ffffff, ${b.accent}, transparent)`, filter: "blur(2px)" }} />
            <div style={{ position: "absolute", left: 540 - 160, top: 303 - 160, width: 320, height: 320, borderRadius: "50%", background: `radial-gradient(closest-side, #ffffffcc, ${b.accent}55 40%, transparent 70%)` }} />
          </AbsoluteFill>
        ) : null;
      })}
      {/* soft scrim behind the name block so chrome type reads over the lit wall */}
      <AbsoluteFill style={{ pointerEvents: "none", background: "linear-gradient(180deg, rgba(2,3,6,.55) 0%, rgba(2,3,6,.35) 22%, transparent 32%)" }} />
      <AbsoluteFill style={{ zIndex: 1 }}>
        <Scenes
          scenes={overlayScenes}
          bg="transparent"
          render={(id, lead) => {
            if (id === "hook") return <CinemaHook p={p} beat={beat} />;
            if (id === "outro") return <CinemaOutro p={p} lead={lead} beat={beat} />;
            if (id.startsWith("brand")) return <BrandScene b={p.brands[Number(id.slice(5))]} lead={lead} />;
            const [bi, ii] = id.slice(4).split("_").map(Number);
            return <ItemScene b={p.brands[bi]} it={p.brands[bi].items[ii]} lead={lead} beat={beat} flat />;
          }}
        />
      </AbsoluteFill>
      <Shell p={{ ...p, duck: duckTimes(p, start, beat) }} sfx={cinemaSfx(p, start, beat)} />
      {p.safeGuide ? <SafeGuide /> : null}
    </AbsoluteFill>
  );
};
