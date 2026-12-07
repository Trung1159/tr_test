import React, { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, Easing, random, staticFile, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { Bloom, ChromaticAberration, EffectComposer, SMAA, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { loadGFont } from "../stylelab/gfonts";
import { TRANSITIONS, iv } from "../stylelab/fx";
import { Scenes, Shell, vnd, useT, type BaseProps, type CSS, type Hit } from "./kit";
import * as S from "./galaxyShaders";

// "Galaxy": a single product floating in deep space, shot like a film. One WebGL world per video (spec: scratchpad
// galaxy/SPEC.md); the product is a photo cut-out lit only by a rim halo, a neutral sheen and exposure, never a hue.
// - Sky: a domain-warped nebula baked once per tab to a 2048x1024 equirect texture, plus one live noise octave,
//   cell stars and a wrapped field of point stars with depth bokeh. 60-70 % of the frame stays near-black.
// - Each scene is a station 60 units down -z; the camera always looks at x = 0, so the product is dead centre.
// - Per video: world piece, camera language, signature cut (x3), hook reveal on the drop, HUD motif, layout preset
//   and text-motion register all come from `variant` in the JSON.
// Built so far: planet_rings / crane / gx_eclipse / diamond_ring / orbit_ticks (V1); singularity / dolly_zoom / gx_lens /
// disk_ignite / dimension_lines (V5); aurora_limb / parallax_orbit / gx_portal / scan / wire_globe (V2).
// Layouts and text motions: all 5.

// ---------------------------------------------------------------- types (spec §D1)
export type GxRole = "hit" | "riser" | "whoosh" | "impact" | "shimmer" | "tick" | "swell" | "logo";
export type GxSig = "gx_eclipse" | "gx_portal" | "gx_wormhole" | "gx_starzoom" | "gx_lens";
export type GxTr = GxSig | "gx_punch" | "gx_glide" | "cut";
// fadeBottom: fraction of the source height (from its bottom) the alpha fades over, for photos cropped by the frame
export type GxCut = { src: string; aspect: number; fadeBottom?: number };
export type GxColor = { label: string; hex: string; accent: string; cuts: Record<string, GxCut> };
export type GxShow = { color: string; view: string; at?: number }; // at = beat offset in scene
// crop: aspect of the pane actually shown (w/h), cropped around focusX/focusY; default = the photo's aspect
// scale: pane size multiplier (default 1 = 3.0 world units on the longest side)
export type GxPhoto = { src: string; aspect: number; label?: string; focusX?: number; focusY?: number; at?: number; crop?: number; scale?: number };
export type GxScene = {
  id: string;
  kind: "hook" | "hero" | "colors" | "feature" | "life" | "price" | "cta";
  beats: number;
  tr: GxTr;
  show?: GxShow[];
  photos?: GxPhoto[];
  kicker?: string;
  big?: string;
  title?: string;
  sub?: string;
  line?: string;
  tagline?: string;
  timing?: Record<string, number>; // hook: {kicker?,big?,title?,line?} beat offsets
  chips?: string[];
  chip?: string;
  callouts?: { label: string; at: [number, number]; side: "left" | "right"; beat: number }[];
  lens?: [number, number, number];
  dims?: [string, string, string];
  weight?: { value: number; unit: string };
  protractor?: boolean;
  scanRing?: boolean;
  glint?: [number, number];
  hud?: boolean; // draw the video's HUD motif in this scene
  swapSec?: number; // colour-swap sweep length in this scene (default 0.5 s; shorter so each colour holds clean)
  priceBeats?: { old: number; code: number; glint: number; strike: number; final: number };
};
export type GxVariant = {
  seed: string;
  palette: { void: string; deep: string; mid: string; light: string; accent: string; accent2?: string };
  world: "planet_rings" | "aurora_limb" | "spiral_particles" | "nebula_flythrough" | "singularity";
  camera: "crane" | "parallax_orbit" | "top_to_profile" | "flythrough" | "dolly_zoom";
  signature: GxSig;
  reveal: "diamond_ring" | "scan" | "particles" | "rack_focus" | "disk_ignite";
  hud: "orbit_ticks" | "wire_globe" | "holo_label" | "constellation" | "dimension_lines";
  layout: "crown" | "rail" | "stack" | "low" | "split";
  text: "track" | "wipe" | "rise" | "focus" | "type";
  // numeralWeight: weight for a big display word that contains a digit (V1: 700); default displayWeight
  type: { display: string; text: string; mono: string; displayWeight: 400 | 700 | 800; numeralWeight?: 400 | 700 | 800; metal: string };
  stars: { count: number; bokeh: number };
  bloom: number;
  bloomRadius?: number; // mipmap bloom spread (0..1, library default 0.85); tighter keeps disk glow off the product
  nebula: number;
  lobe2?: number; // second, fainter nebula lobe on the right half of the frame (0..1, default off)
  cool?: string; // tint for the thin nebula outskirts and the second lobe (default off)
  diskCool?: string; // singularity: outer accretion-disk colour (default palette.light)
  haloLuma?: number; // rim halo falls off with the colourway's luminance: x mix(1, 1 - haloLuma, luma) (default 0 = off)
  pane?: { exposure: number; rim: string; yaw?: number }; // photo panes as lit glass plates: exposure, inner vignette, accent rim + glow; yaw: extra in-world turn (deg) that follows the orbit
  aperture: boolean;
  band: [number, number, number];
  quality: 1 | 0.75 | 0.5;
  sfxScale: number; // documentation: the kit's vols already include it
};
export type GalaxyProps = BaseProps & {
  style: "galaxy";
  source: string;
  brand: string;
  model: string;
  colors: GxColor[];
  prices?: { color: string; price: number }[]; // per-colour prices, lowest drives "CHỈ TỪ"
  voucher: { code: string; off: number; note: string };
  perks: string[];
  site: string;
  musicSrc: { mixkit: number; title: string; trimStart: number };
  beats: { drop: number };
  scenes: GxScene[];
  sfxKit: Record<GxRole, { file: string; peak: number; vol: number }>;
  variant: GxVariant;
  debugGlyphs?: boolean; // renders "Ẫ Ố Ữ Ặ Ỹ ₫" in all 3 fonts at y 600-760
};

const ENUMS: Record<string, string[]> = {
  world: ["planet_rings", "aurora_limb", "spiral_particles", "nebula_flythrough", "singularity"],
  camera: ["crane", "parallax_orbit", "top_to_profile", "flythrough", "dolly_zoom"],
  signature: ["gx_eclipse", "gx_portal", "gx_wormhole", "gx_starzoom", "gx_lens"],
  reveal: ["diamond_ring", "scan", "particles", "rack_focus", "disk_ignite"],
  hud: ["orbit_ticks", "wire_globe", "holo_label", "constellation", "dimension_lines"],
  layout: ["crown", "rail", "stack", "low", "split"],
  text: ["track", "wipe", "rise", "focus", "type"],
};
// what this file can draw today (later checkpoints add the rest)
const BUILT: Record<string, string[]> = {
  world: ["planet_rings", "singularity", "aurora_limb"],
  camera: ["crane", "dolly_zoom", "parallax_orbit"],
  signature: ["gx_eclipse", "gx_lens", "gx_portal"],
  reveal: ["diamond_ring", "disk_ignite", "scan"],
  hud: ["orbit_ticks", "dimension_lines", "wire_globe"],
};

// ---------------------------------------------------------------- helpers
const cl = (x: number) => Math.min(1, Math.max(0, x));
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const col3 = (hex: string, k = 1) => new THREE.Color(hex).multiplyScalar(k);
const DEG = Math.PI / 180;
const clampAbs = (x: number, m: number) => Math.max(-m, Math.min(m, x));
const outCubic = Easing.out(Easing.cubic);
const inOutCubic = Easing.inOut(Easing.cubic);
const outExpo = Easing.out(Easing.exp);
// sRGB luma of a #rrggbb colour (0..1), as the eye reads the swatch
const lumaHex = (hex: string) => {
  const n = parseInt(hex.replace("#", ""), 16);
  return (0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
};
const rgba = (hex: string, a: number) => {
  const c = new THREE.Color(hex);
  return `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
};
type Seg = { segment: (s: string) => Iterable<{ segment: string }> };
const SEG = new (Intl as unknown as { Segmenter: new (l: string, o: object) => Seg }).Segmenter("vi", { granularity: "grapheme" });
const graphemes = (s: string) => Array.from(SEG.segment(s.normalize("NFC")), (x) => x.segment);

// ---------------------------------------------------------------- timeline
type TlScene = { id: string; len: number; tr: string; start: number; idx: number; s: GxScene };
export const galaxyTimeline = (p: GalaxyProps) => {
  const beat = 60 / p.music.bpm;
  let at = 0;
  const scenes: TlScene[] = p.scenes.map((s, idx) => {
    const o = { id: s.id, len: s.beats * beat, tr: s.tr, start: at, idx, s };
    at += o.len;
    return o;
  });
  if (Math.abs(at - (p.seconds ?? 30)) > 0.02) cancelRender(new Error(`galaxy: seconds ${p.seconds} != timeline ${at.toFixed(3)}`));
  const sigs = scenes.filter((s) => s.tr === p.variant.signature).map((s) => s.start + s.len);
  if (sigs.length !== 3) cancelRender(new Error(`galaxy: ${sigs.length} signature cuts, need 3`));
  const drop = p.beats.drop * beat;
  return { scenes, beat, total: at, drop, sigs, duck: galaxyDuck(scenes, beat, drop, sigs) };
};
type Tl = ReturnType<typeof galaxyTimeline>;
const galaxyDuck = (scenes: TlScene[], beat: number, drop: number, sigs: number[]) => {
  const price = scenes.find((s) => s.s.kind === "price");
  const cta = scenes.find((s) => s.s.kind === "cta");
  return [drop, ...sigs, ...(price ? [price.start + (price.s.priceBeats?.final ?? 4) * beat] : []), ...(cta ? [cta.start + beat] : [])];
};

const validate = (p: GalaxyProps) => {
  const v = p.variant;
  for (const [k, list] of Object.entries(ENUMS)) {
    const val = (v as unknown as Record<string, string>)[k];
    if (!list.includes(val)) throw new Error(`galaxy: unknown variant.${k} "${val}"`);
    if (BUILT[k] && !BUILT[k].includes(val)) throw new Error(`galaxy: variant.${k} "${val}" is not built yet`);
  }
  const base = loadGFont("be_vietnam_pro").family;
  for (const id of [v.type.display, v.type.text, v.type.mono])
    if (id !== "be_vietnam_pro" && loadGFont(id).family === base) throw new Error(`galaxy: unknown font id "${id}"`);
  for (const s of p.scenes)
    for (const sh of s.show ?? []) {
      const c = p.colors.find((x) => x.label === sh.color);
      if (!c) throw new Error(`galaxy: scene ${s.id}: colour "${sh.color}" not in colors[]`);
      if (!c.cuts[sh.view]) throw new Error(`galaxy: scene ${s.id}: view "${sh.view}" not in ${sh.color}'s cuts`);
    }
};

// ---------------------------------------------------------------- fonts (overlays wait for them, so measureText is real)
type Fonts = { display: string; text: string; mono: string };
// @remotion/google-fonts adds each FontFace to document.fonts only after it has loaded, so document.fonts.load()
// can resolve before the face exists. Wait until every (family, weight) has its vietnamese + latin faces loaded.
const useFontsReady = (f: Fonts, ids: GxVariant["type"]) => {
  const [ready, setReady] = useState(false);
  const [h] = useState(() => delayRender("galaxy fonts", { timeoutInMilliseconds: 60000 }));
  useEffect(() => {
    const want: [string, number][] = [];
    for (const [fam, id] of [[f.display, ids.display], [f.text, ids.text], [f.mono, ids.mono]]) for (const w of new Set([400, loadGFont(id).weight])) want.push([fam, w]);
    const faces = (fam: string, w: number) => {
      let n = 0;
      document.fonts.forEach((ff) => {
        if (ff.family.replace(/["']/g, "") === fam && ff.weight === String(w) && ff.status === "loaded") n++;
      });
      return n;
    };
    const t0 = Date.now();
    const poll = () => {
      if (want.every(([fam, w]) => faces(fam, w) >= 2)) {
        document.fonts.ready.then(() => {
          setReady(true);
          continueRender(h);
        });
      } else if (Date.now() - t0 > 45000) cancelRender(new Error(`galaxy: fonts not loaded: ${want.filter(([fam, w]) => faces(fam, w) < 2).map((x) => x.join(" ")).join(", ")}`));
      else setTimeout(poll, 50);
    };
    poll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return ready;
};

let measureCtx: CanvasRenderingContext2D | null = null;
const textW = (text: string, family: string, weight: number, size: number, track = 0) => {
  measureCtx ??= document.createElement("canvas").getContext("2d");
  if (!measureCtx) return text.length * size * 0.55;
  measureCtx.font = `${weight} 100px "${family}"`;
  return (measureCtx.measureText(text).width * size) / 100 + track * size * Math.max(0, graphemes(text).length - 1);
};
// size so the text fits maxW on one line (never above nominal)
export const fitSize = (text: string, family: string, weight: number, nominal: number, maxW = 800, track = 0) => Math.min(nominal, (maxW * nominal) / textW(text, family, weight, nominal, track));

// ---------------------------------------------------------------- textures (copied from Impact.tsx:84-106, galaxy)
type TexSet = { tex: Record<string, THREE.Texture>; ready: Promise<void>; done: () => void };
// The set re-renders the composition once every texture is in (image sizes drive the product height and the HUD), and
// the frame is released only after that commit, so no frame is ever drawn with the 800 px fallback size.
const useTextures = (srcs: string[]): TexSet => {
  const [handle] = useState(() => delayRender("galaxy textures", { timeoutInMilliseconds: 120000 }));
  const [loaded, setLoaded] = useState(false);
  const set = useMemo(() => {
    let done: () => void = () => undefined;
    const ready = new Promise<void>((r) => (done = r));
    const loader = new THREE.TextureLoader();
    const uniq = [...new Set(srcs)];
    let left = uniq.length;
    const finish = () => setLoaded(true);
    if (!left) finish();
    const tex: Record<string, THREE.Texture> = {};
    for (const s of uniq) {
      const t = loader.load(
        staticFile(s),
        () => --left === 0 && finish(),
        undefined,
        () => cancelRender(new Error(`texture failed: ${s}`)),
      );
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 8;
      tex[s] = t;
    }
    return { tex, ready, done: () => done() };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!loaded) return;
    set.done();
    continueRender(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded]);
  return set;
};
const imgSize = (t: THREE.Texture) => {
  const img = t.image as { width?: number; height?: number } | undefined;
  return { w: img?.width || 800, h: img?.height || 800 };
};

// ---------------------------------------------------------------- camera
// roll is applied in CSS (product stays at x 540); shift > 0 moves the subject up the frame (centre y = 960 - shift)
type Pose = { pos: THREE.Vector3; tgt: THREE.Vector3; fov: number; shift: number; roll: number };
type V3 = [number, number, number];
const pose = (pos: V3, tgt: V3 = [0, 0, 0], shift = 60, fov = 30, roll = 0): Pose => ({ pos: V(...pos), tgt: V(...tgt), fov, shift, roll });
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const applyPose = (cam: THREE.PerspectiveCamera, ps: Pose) => {
  cam.position.copy(ps.pos);
  cam.up.set(0, 1, 0);
  cam.lookAt(ps.tgt);
  cam.fov = ps.fov;
  cam.near = 0.1;
  cam.far = 1000;
  cam.aspect = 1080 / 1920;
  cam.setViewOffset(1080, 1920, 0, ps.shift, 1080, 1920);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
};
// camera basis: forward, right, up (world)
const basisOf = (ps: Pose) => {
  const f = ps.tgt.clone().sub(ps.pos).normalize();
  const r = f.clone().cross(V(0, 1, 0)).normalize();
  const u = r.clone().cross(f).normalize();
  return { f, r, u };
};
type Basis = ReturnType<typeof basisOf>;
const billboardQ = (b: Basis) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(b.r, b.u, b.f.clone().negate()));
const projCam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 1000);
const project = (ps: Pose, w: THREE.Vector3) => {
  applyPose(projCam, ps);
  const v = w.clone().project(projCam);
  return { x: ((v.x + 1) / 2) * 1080, y: ((1 - v.y) / 2) * 1920, ndc: new THREE.Vector2(v.x, v.y), behind: v.z > 1 };
};
// world units per screen px at distance d (1920 px tall frame)
const pxW = (d: number, fov = 30) => (2 * d * Math.tan((fov * DEG) / 2)) / 1920;

type MoveCtx = { beat: number; parity: number; tt: number };
// crane (V1): relative to the station; holds ease out and lock at 70 %
const crane = (kind: GxScene["kind"], u: number, c: MoveCtx): Pose => {
  const B = c.beat;
  const ez = (x: number) => outCubic(Math.min(1, cl(x) / 0.7));
  switch (kind) {
    case "hook": {
      if (c.tt < 3 * B) {
        const k = inOutCubic(cl(c.tt / (3 * B)));
        return pose(lerp3([0, 1.2, 34], [0, 0.8, 24], k), lerp3([0, 2.2, -40], [0, 0, 0], k));
      }
      return pose(lerp3([0, 3.2, 19], [0, 0.6, 17], ez((c.tt - 3 * B) / (3 * B))));
    }
    case "hero":
      return pose(lerp3([0, -1.6, 16], [0, 1.4, 16.5], ez(u)));
    case "feature":
    case "colors":
      return c.parity === 0 ? pose(lerp3([0, 3, 18], [0, 0.4, 17], ez(u))) : pose(lerp3([0, 0.5, 19], [0, 0.5, 16.5], ez(u)));
    case "life":
      return pose(lerp3([0, 1.8, 16], [0, -0.4, 16], ez(u)));
    case "price":
      return pose(lerp3([0, 2, 25], [0, 0.6, 24], ez(u)), [0, 0, 0], 260);
    case "cta":
      return pose(lerp3([0, 0.4, 24], [0, 5, 28], ez(u)), [0, 0, 0], 220);
  }
};
// dolly_zoom (V5): fovDZ keeps the product at a constant third of the frame while the space behind it swells or
// shrinks (the singularity is camera-anchored, so it grows as the fov narrows). Roll in degrees (CSS only).
const DZ_H = 0.4;
const fovDZ = (r: number) => (2 * Math.atan(4.556 / r)) / DEG;
const dz = (r: number, fov = fovDZ(r), shift = 60, roll = 0) => pose([0, DZ_H, r], [0, 0, 0], shift, fov, roll);
const dollyZoom = (kind: GxScene["kind"], u: number, c: MoveCtx): Pose => {
  const B = c.beat;
  const e = inOutCubic(cl(u));
  switch (kind) {
    case "hook":
      // a steady creep to the drop, then a lurch on it that settles at the cut
      if (c.tt < 3 * B) return dz(40 - 10 * cl(c.tt / (3 * B)));
      return dz(30 - 15 * outCubic(cl((c.tt - 3 * B) / (3 * B))));
    case "hero":
      return dz(18 - 2 * e, 30, 60, -2 * e);
    case "colors":
      return dz(17, 30);
    case "feature":
      return c.parity === 0 ? dz(26 - 11 * e, undefined, 60, 1.5 * e) : dz(15 + 11 * e, undefined, 60, -1.5 * e);
    case "life":
      return dz(17 - 2 * e, 30, 60, 1.5 * e);
    case "price":
      return dz(24.5 - 0.5 * e, 30, 260);
    case "cta":
      return dz(24 + 10 * e, 30 - 6 * e, 220);
  }
};
// parallax_orbit (V2): pos = (r sin a, h, r cos a) around the station, inOut(sine); the camera always looks at a point
// on the station's vertical axis, so the product stays at x 540 however far it swings (the spec's hook target
// (0,4,-60) would have put it off centre: here the hook tilts down from (0,3,0) instead)
const sineIO = Easing.inOut(Easing.sin);
const orb = (r: number, a: number, h: number, tgt: V3 = [0, 0, 0], shift = 60): Pose => pose([r * Math.sin(a * DEG), h, r * Math.cos(a * DEG)], tgt, shift);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const parallaxOrbit = (kind: GxScene["kind"], u: number, c: MoveCtx): Pose => {
  const B = c.beat;
  const e = sineIO(cl(u));
  switch (kind) {
    case "hook": {
      // fix round 1: the spec's r 44 -> 30 left a ~250 px black blob low in the frame for 1.5 s; one continuous push
      // r 25 -> 21 -> 17 keeps the silhouette ~430 px tall and centred near y 950 (no jump at the drop: the scan
      // reveal carries it)
      if (c.tt < 3 * B) {
        const k = sineIO(cl(c.tt / (3 * B)));
        return orb(mix(25, 21, k), mix(-40, -24, k), mix(2.4, 1.6, k), [0, 0.35 * (1 - k), 0]);
      }
      const k = sineIO(cl((c.tt - 3 * B) / (3 * B)));
      return orb(mix(21, 17, k), mix(-24, -8, k), mix(1.6, 0.8, k));
    }
    case "hero":
      // r 18 / shift 35 (spec r 16 / 60): ~40 px clear between the swatch rail and the bag top
      return orb(18, mix(26, -6, e), 0.6, [0, 0, 0], 35);
    case "feature":
    case "colors":
      return c.parity === 0 ? orb(17, mix(-28, 8, e), 0.8) : orb(17, mix(28, -8, e), 0.8);
    case "life":
      return orb(16, mix(-14, 14, e), 0.8);
    case "price":
      return orb(24, mix(10, -10, e), 1, [0, 0, 0], 260);
    case "cta":
      return orb(26, mix(-20, 30, e), 1.2, [0, 0, 0], 220);
  }
};
const MOVES: Record<string, (kind: GxScene["kind"], u: number, c: MoveCtx) => Pose> = { crane, dolly_zoom: dollyZoom, parallax_orbit: parallaxOrbit };
const station = (i: number) => V(0, 0, -60 * i);

const scenePose = (p: GalaxyProps, tl: Tl, i: number, tt: number): Pose => {
  const sc = tl.scenes[i];
  const parity = tl.scenes.slice(0, i).filter((x) => x.s.kind === "feature" || x.s.kind === "colors").length % 2;
  const ps = MOVES[p.variant.camera](sc.s.kind, tt / sc.len, { beat: tl.beat, parity, tt });
  const P = station(i);
  ps.pos.add(P);
  ps.tgt.add(P);
  return ps;
};

type Clock = { t: number; i: number; u: number; tt: number; pose: Pose; sig: { k: number; s: number; n: number; j: number } | null; flash: number; glide: number; ca: number };

// gx_portal (V2): the camera flies a Catmull-Rom path from A (0.4 s before the cut) up over A, through the chrome ring
// halfway between the stations (exactly at k = 0) and on to B's pose 0.3 s after the cut. Ease in to the ring, out of
// it (cubic: the spec's expo crammed the whole flight into 2 frames). Target: A -> past the ring, then B (so B is
// dead centre from the ring on: the camera is on the z axis there).
export const portalZ = (j: number) => (station(j - 1).z + station(j).z) / 2;
// fix round 1: the orbit's last few degrees put the camera off the z axis, so A, the ring and B (all on that axis)
// projected to different x (ring ~x 300, B ~x 215). The flight now (1) finishes the orbit onto the axis around A
// (k -0.40..-0.28, A stays dead centre), (2) then turns the aim from A to the ring centre (k -0.33..-0.19) while
// rising, so A slides down as it fades, and (3) hands the aim on to B (k -0.18..-0.02). Every station and the
// ring are then on the frame's centre line (x 540).
const portalPose = (p: GalaxyProps, tl: Tl, j: number, k: number): Pose => {
  const a0 = scenePose(p, tl, j - 1, tl.scenes[j - 1].len - 0.4);
  const b1 = scenePose(p, tl, j, 0.3);
  const PA = station(j - 1);
  const PB = station(j);
  const zr = portalZ(j);
  const rel = a0.pos.clone().sub(PA);
  const a0c = PA.clone().add(V(0, rel.y, Math.hypot(rel.x, rel.z))); // a0 swung onto the axis
  const off = a0.pos.clone().sub(a0c);
  const curve = new THREE.CatmullRomCurve3([a0c, V(0, 2.8, PA.z), V(0, 0, zr), b1.pos]);
  if (k < 0) {
    const x = cl((k + 0.4) / 0.4);
    const pos = curve.getPoint((2 / 3) * x * x).add(off.multiplyScalar(1 - sineIO(cl(x / 0.3))));
    const ring = V(0, 0, zr);
    const tgt = PA.clone().lerp(ring, sineIO(cl((x - 0.18) / 0.35))).lerp(PB, THREE.MathUtils.smoothstep(x, 0.55, 0.95));
    return { pos, tgt, fov: a0.fov, shift: a0.shift, roll: 0 };
  }
  const x = outCubic(cl(k / 0.3));
  return { pos: curve.getPoint(2 / 3 + x / 3), tgt: PB.clone(), fov: mix(a0.fov, b1.fov, x), shift: mix(a0.shift, b1.shift, x), roll: 0 };
};
// the outgoing (A) product, its HUD and callouts fade out early in the flight: A stays centred while the camera
// swings onto the axis, then slides down as the aim turns to the ring
const portalFadeA = (k: number) => 1 - THREE.MathUtils.smoothstep(k, -0.34, -0.22);
// the incoming (B) station only shows once the ring frames it (and A's text is mostly gone)
const portalInB = (k: number) => (k < 0 ? THREE.MathUtils.smoothstep(k, -0.22, -0.1) : 1);
export const gxClock = (frame: number, tl: Tl, p: GalaxyProps): Clock => {
  const t = frame / 30;
  let i = tl.scenes.length - 1;
  while (i > 0 && t < tl.scenes[i].start) i--;
  const sc = tl.scenes[i];
  const tt = t - sc.start;
  const ps = scenePose(p, tl, i, tt);
  let flash = 0;
  let glide = 0;
  let ca = 0;
  let sig: Clock["sig"] = null;
  for (let j = 1; j < tl.scenes.length; j++) {
    const k = t - tl.scenes[j].start;
    const tr = tl.scenes[j - 1].tr;
    if (tr === p.variant.signature) {
      ca = Math.max(ca, Math.exp(-Math.abs(k) / 0.12));
      if (k >= -0.4 && k <= 0.3) sig = { k, s: 1 - Math.abs(k) / (k < 0 ? 0.4 : 0.3), n: tl.scenes.slice(0, j - 1).filter((x) => x.tr === p.variant.signature).length, j };
    } else if (tr === "gx_glide" && Math.abs(k) < 0.1) glide = 1 - Math.abs(k) / 0.1;
    else if (tr === "gx_punch" && k >= 0 && k < 0.25) {
      ps.fov -= 4 * Math.exp(-k / 0.07);
      flash = 0.15 * Math.exp(-k / 0.05);
    }
  }
  // gx_lens: CSS roll +1.5° into the cut, -1.5° out of it (total capped at ±2°)
  if (sig && p.variant.signature === "gx_lens") ps.roll += (sig.k < 0 ? 1.5 : -1.5) * sig.s;
  ps.roll = clampAbs(ps.roll, 2);
  if (sig && p.variant.signature === "gx_portal") return { t, i, u: tt / sc.len, tt, pose: portalPose(p, tl, sig.j, sig.k), sig, flash, glide, ca };
  return { t, i, u: tt / sc.len, tt, pose: ps, sig, flash, glide, ca };
};

// ---------------------------------------------------------------- what a station shows
type Shot =
  | { kind: "cut"; a: GxCut; b: GxCut; swap: number; color: GxColor; prev: GxColor; box: { w: number; h: number; asp: number }; sweep: number }
  | { kind: "pane"; photo: GxPhoto; w: number; h: number };
const sweepAt = (tt: number, at: number, dur = 0.5) => (tt >= at && tt <= at + dur ? -0.2 + (1.4 * (tt - at)) / dur : -1);
const slotOf = <T extends { at?: number }>(list: T[], tt: number, beat: number) => {
  const sorted = [...list].sort((a, b) => (a.at ?? 0) - (b.at ?? 0));
  let n = 0;
  for (let k = 0; k < sorted.length; k++) if ((sorted[k].at ?? 0) * beat <= tt + 0.04) n = k;
  return { cur: sorted[n], prev: n > 0 ? sorted[n - 1] : null, since: tt - (sorted[n].at ?? 0) * beat, list: sorted };
};
const shotOf = (p: GalaxyProps, tl: Tl, i: number, tt: number, tex: Record<string, THREE.Texture>): Shot => {
  const sc = tl.scenes[i];
  const s = sc.s;
  if (!s.show?.length) {
    const ph = s.photos?.length ? slotOf(s.photos, tt, tl.beat).cur : null;
    if (!ph) throw new Error(`galaxy: scene ${s.id} has neither show nor photos`);
    const a = ph.crop ?? ph.aspect;
    const M = 3.0 * (ph.scale ?? 1); // longest side; with the pane dropped PANE_DROP below the station it spans ~y 625..1295
    return { kind: "pane", photo: ph, w: a >= 1 ? M : M * a, h: a >= 1 ? M / a : M };
  }
  const colorOf = (sh: GxShow) => p.colors.find((c) => c.label === sh.color)!;
  const cutOf = (sh: GxShow) => colorOf(sh).cuts[sh.view];
  // product height: the closest camera distance in the scene caps the upscale (<= 1.15x the source at 1440)
  let dmin = Infinity;
  // (fov-equivalent distance at 30°, so a dolly-zoom shot counts as the distance it looks like)
  for (let k = 0; k <= 12; k++) {
    const sp = scenePose(p, tl, i, (k / 12) * sc.len);
    dmin = Math.min(dmin, (sp.pos.distanceTo(station(i)) * Math.tan((sp.fov * DEG) / 2)) / Math.tan(15 * DEG));
  }
  const cuts = s.show.map(cutOf);
  let H = Math.min(3, ...cuts.map((c) => 2.4e-4 * imgSize(tex[c.src]).h * dmin));
  const maxAsp = Math.max(...cuts.map((c) => c.aspect));
  if (H * maxAsp > 2.6) H = 2.6 / maxAsp;
  const box = { w: H * maxAsp, h: H, asp: maxAsp };
  const sl = slotOf(s.show, tt, tl.beat);
  const swapDur = s.swapSec ?? 0.5;
  const swapping = sl.prev && sl.since < swapDur;
  const sw = swapping ? sweepAt(sl.since, 0, swapDur) : -1;
  // sheen: hook (drop + 1 beat), hero and cta (+1 beat)
  const sheenAt = s.kind === "hook" ? tl.drop + tl.beat : s.kind === "hero" || s.kind === "cta" ? tl.beat : -9;
  const sweep = swapping ? sw : sweepAt(tt, sheenAt);
  return {
    kind: "cut",
    a: swapping ? cutOf(sl.prev!) : cutOf(sl.cur),
    b: cutOf(sl.cur),
    swap: swapping ? cl(sw) : 0,
    color: colorOf(sl.cur),
    prev: colorOf(sl.prev ?? sl.cur),
    box,
    sweep,
  };
};
const PANE_DROP = 0.3; // world units the life pane sits below the station (clears the crown title band)
// the product's world anchor (centre) for a scene at local time tt: station + zero-g float
const floatY = (t: number, beat: number) => 0.04 * Math.sin((2 * Math.PI * t) / (8 * beat));

// ---------------------------------------------------------------- 3D pieces
// Every material in this world is `transparent` (alpha 1 where opaque): three draws the opaque list before the
// transparent one whatever the renderOrder, so mixing them broke the layer order (moon under the product, stars
// over the planet). One list keeps renderOrder authoritative: sky -10, stars -9, planet -8, atmosphere -7,
// rings -6, sun -5, scrim -4, HUD back 1, halo 2, slab back 3, front 4, HUD front 6, moon 10, flare 11.
// galaxy bake: render target made in a memo (no GL), filled once in a layout effect under delayRender
const useBake = (p: GalaxyProps) => {
  const gl = useThree((s) => s.gl);
  const v = p.variant;
  const rt = useMemo(() => {
    const half = gl.extensions.has("EXT_color_buffer_float") || gl.extensions.has("EXT_color_buffer_half_float");
    const [w, h] = v.quality <= 0.5 ? [1024, 512] : [2048, 1024];
    const r = new THREE.WebGLRenderTarget(w, h, { type: half ? THREE.HalfFloatType : THREE.UnsignedByteType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false });
    r.texture.wrapS = THREE.RepeatWrapping;
    return r;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const bake = useMemo(() => {
    const scene = new THREE.Scene();
    const mat = new THREE.ShaderMaterial({
      vertexShader: S.bakeVert,
      fragmentShader: S.skyBakeFrag,
      uniforms: { uSeed: { value: seedVec(v.seed) }, uBand: { value: V(...v.band).normalize() } },
      depthTest: false,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { scene, cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    const h = delayRender("galaxy bake");
    const prev = gl.getRenderTarget();
    gl.setRenderTarget(rt);
    gl.render(bake.scene, bake.cam);
    gl.setRenderTarget(prev);
    continueRender(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return rt.texture;
};
const seedVec = (seed: string) => V(random(`${seed}-a`) * 100, random(`${seed}-b`) * 100, random(`${seed}-c`) * 100);

// first frame of every render tab: draw again once textures (and the bake) are in, then release the frame
const useFirstDraw = (ready: Promise<void>) => {
  const get = useThree((s) => s.get);
  const [h] = useState(() => delayRender("galaxy first draw", { timeoutInMilliseconds: 120000 }));
  useLayoutEffect(() => {
    ready
      .then(
        () =>
          new Promise<void>((res) =>
            requestAnimationFrame(() => {
              get().advance(performance.now());
              res();
            }),
          ),
      )
      .then(() => continueRender(h))
      .catch((e) => cancelRender(e));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
};

type Lay = (typeof LAYOUTS)[keyof typeof LAYOUTS];
const calmOf = (lay: Lay) => ({ t: new THREE.Vector4(...lay.calmT), b: new THREE.Vector4(...lay.calmB) });

const Sky: React.FC<{ p: GalaxyProps; tex: THREE.Texture; cam: THREE.Vector3; t: number; frame: number; lay: Lay; bh?: Bh | null }> = ({ p, tex, cam, t, frame, lay, bh }) => {
  const gl = useThree((s) => s.gl);
  const v = p.variant;
  const pal = v.palette;
  const u = useMemo(
    () => ({
      uSky: { value: tex },
      uCam: { value: V(0, 0, 0) },
      uBand: { value: V(...v.band).normalize() },
      uSeed: { value: seedVec(v.seed) },
      uT: { value: 0 },
      uDetail: { value: 48 },
      uNebula: { value: v.nebula },
      uCalm: { value: 0.7 }, // spec: 0.55, raised to 0.7 after gx_check (cta top band)
      uFrame: { value: 0 },
      uResY: { value: 1920 },
      uVoid: { value: col3(pal.void) },
      uDeep: { value: col3(pal.deep) },
      uMid: { value: col3(pal.mid) },
      uAccent: { value: col3(pal.accent) },
      uStar: { value: col3(pal.light) },
      uCalmT: { value: calmOf(lay).t },
      uCalmB: { value: calmOf(lay).b },
      uLobe2: { value: v.lobe2 ?? 0 },
      uCool: { value: col3(v.cool ?? pal.deep) },
      uCoolK: { value: v.cool ? 0.3 : 0 },
      uResX: { value: 1080 },
      uBhOn: { value: 0 },
      uBh: { value: V(0, 0, -1) },
      uRs: { value: 0.01 },
      uSwirl: { value: 0 },
      uLensDim: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  u.uSky.value = tex;
  u.uCam.value.copy(cam);
  u.uT.value = t;
  u.uFrame.value = frame % 64;
  const dbs = gl.getDrawingBufferSize(new THREE.Vector2());
  u.uResY.value = dbs.y;
  u.uResX.value = dbs.x;
  u.uBhOn.value = bh ? 1 : 0;
  if (bh) {
    u.uBh.value.copy(bh.dir);
    u.uRs.value = bh.rs;
    u.uSwirl.value = bh.swirl;
  }
  // gx_lens: the lensed sky dims with the B-side gate and the band calm rises with the cut progress
  u.uLensDim.value = bh ? 0.75 * (1 - bh.gate) : 0;
  u.uCalm.value = bh ? bh.calm : 0.7;
  return (
    <mesh position={cam} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[450, 64, 32]} />
      <shaderMaterial vertexShader={S.vWorld} fragmentShader={S.skyFrag} uniforms={u} side={THREE.BackSide} transparent depthWrite={false} depthTest={false} />
    </mesh>
  );
};

const Stars: React.FC<{ p: GalaxyProps; cam: THREE.Vector3; t: number; focus: number; prodNdc: THREE.Vector2; prodDepth: number; lay: Lay }> = ({ p, cam, t, focus, prodNdc, prodDepth, lay }) => {
  const gl = useThree((s) => s.gl);
  const v = p.variant;
  const n = Math.round(v.stars.count * (v.quality >= 1 ? 1 : v.quality >= 0.75 ? 0.75 : 0.5));
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      for (let a = 0; a < 3; a++) {
        pos[i * 3 + a] = (random(`${v.seed}-s${i}-${a}`) - 0.5) * 160;
        seed[i * 3 + a] = random(`${v.seed}-k${i}-${a}`);
      }
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 3));
    return g;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const u = useMemo(
    () => ({
      uCam: { value: V(0, 0, 0) },
      uT: { value: 0 },
      uBokeh: { value: v.stars.bokeh },
      uFocus: { value: 17 },
      uDpr: { value: 1 },
      uCalm: { value: 0.7 }, // spec: 0.55, raised to 0.7 after gx_check (cta top band)
      uProdNdc: { value: new THREE.Vector2() },
      uProdDepth: { value: 17 },
      uCalmT: { value: calmOf(lay).t },
      uCalmB: { value: calmOf(lay).b },
      uCol: { value: col3(v.palette.light).lerp(new THREE.Color(1, 1, 1), 0.5) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  u.uCam.value.copy(cam);
  u.uT.value = t;
  u.uFocus.value = focus;
  u.uDpr.value = gl.getPixelRatio();
  u.uProdNdc.value.copy(prodNdc);
  u.uProdDepth.value = prodDepth;
  return (
    <points geometry={geo} renderOrder={-9} frustumCulled={false}>
      <shaderMaterial vertexShader={S.starVert} fragmentShader={S.starFrag} uniforms={u} transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

// camera-facing glow quad (sun, diamond, streak, satellite)
const Glow: React.FC<{ at: THREE.Vector3; q: THREE.Quaternion; w: number; h: number; color: string; i: number; shape?: 0 | 1; order: number }> = ({ at, q, w, h, color, i, shape = 0, order }) => {
  const u = useMemo(() => ({ uCol: { value: new THREE.Color() }, uI: { value: 0 }, uShape: { value: 0 } }), []);
  u.uCol.value.set(color);
  u.uI.value = i;
  u.uShape.value = shape;
  return i <= 0.001 ? null : (
    <mesh position={at} quaternion={q} renderOrder={order} frustumCulled={false}>
      <planeGeometry args={[w, h]} />
      <shaderMaterial vertexShader={S.uvVert} fragmentShader={S.glowFrag} uniforms={u} transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
};

// planet_rings (V1): a ringed planet, night side to camera, low in the frame with its limb behind the product.
// Camera-anchored with 30 % parallax, so it rises and sets a little with the crane but never fills the frame.
const PLANET = { dist: 520, R: 60, below: -6.8 * DEG, parallax: 0.3, ringIn: 75 / 60, ringOut: 130 / 60, tilt: 18 * DEG, sunAt: 40 * DEG };
const planetGeom = (ps: Pose) => {
  const b = basisOf(ps);
  const pitch = Math.asin(b.f.y);
  const th = PLANET.below - PLANET.parallax * pitch;
  const dir = b.f.clone().multiplyScalar(Math.cos(th)).add(b.u.clone().multiplyScalar(Math.sin(th))).normalize();
  const C = ps.pos.clone().add(dir.clone().multiplyScalar(PLANET.dist));
  // in the planet's frame: right r, up pu (perpendicular to the view direction), toward-camera -dir
  const pu = b.r.clone().cross(dir).normalize();
  const L = b.r.clone().multiplyScalar(0.35).add(pu.clone().multiplyScalar(0.4)).add(dir.clone().multiplyScalar(0.85)).normalize();
  const sun = C.clone()
    .add(b.r.clone().multiplyScalar(Math.sin(PLANET.sunAt) * PLANET.R * 1.02))
    .add(pu.clone().multiplyScalar(Math.cos(PLANET.sunAt) * PLANET.R * 1.02))
    .sub(dir.clone().multiplyScalar(PLANET.R * 0.3));
  const n = pu.clone().multiplyScalar(Math.cos(PLANET.tilt)).sub(dir.clone().multiplyScalar(Math.sin(PLANET.tilt))).normalize();
  const ringQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(b.r, n.clone().cross(b.r).normalize(), n));
  const bodyQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(b.r, pu, dir.clone().negate()));
  return { C, L, sun, ringQ, bodyQ, b };
};

const PlanetRings: React.FC<{ p: GalaxyProps; ps: Pose; t: number; drop: number }> = ({ p, ps, t, drop }) => {
  const v = p.variant;
  const pal = v.palette;
  const g = planetGeom(ps);
  const seed = useMemo(() => seedVec(`${v.seed}-planet`), [v.seed]);
  const pu = useMemo(
    () => ({ uC: { value: V(0, 0, 0) }, uL: { value: V(0, 0, 1) }, uCam: { value: V(0, 0, 0) }, uDeep: { value: col3(pal.deep) }, uMid: { value: col3(pal.mid) }, uAtm: { value: col3(pal.mid) }, uSeed: { value: seed }, uK: { value: 1 } }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const au = useMemo(() => ({ uC: { value: V(0, 0, 0) }, uL: { value: V(0, 0, 1) }, uCam: { value: V(0, 0, 0) }, uAtm: { value: col3(pal.mid) }, uR: { value: PLANET.R }, uK: { value: 1 } }), [pal.mid]);
  const ru = useMemo(
    () => ({ uL: { value: V(0, 0, 1) }, uCam: { value: V(0, 0, 0) }, uCol: { value: col3(pal.mid).lerp(col3(pal.light), 0.35) }, uSeed: { value: seed }, uRin: { value: PLANET.ringIn * PLANET.R }, uRout: { value: PLANET.ringOut * PLANET.R }, uK: { value: 0.16 } }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const ringGeo = useMemo(() => new THREE.RingGeometry(PLANET.ringIn * PLANET.R, PLANET.ringOut * PLANET.R, 256, 1), []);
  const pre = t < drop;
  const k = pre ? 0.3 : 0.3 + 0.7 * cl((t - drop) / 0.5);
  for (const u of [pu, au]) {
    u.uC.value.copy(g.C);
    u.uL.value.copy(g.L);
    u.uCam.value.copy(ps.pos);
  }
  pu.uK.value = k;
  au.uK.value = k;
  ru.uL.value.copy(g.L);
  ru.uCam.value.copy(ps.pos);
  ru.uK.value = 0.16 * (0.6 + 0.4 * k);
  // diamond ring reveal: the sun clears the limb on the drop (0 -> 8 in 4 frames, then 6), streak decays over 0.6 s
  const dt = t - drop;
  const sunI = dt < 0 ? 0 : dt < 4 / 30 ? (8 * dt) / (4 / 30) : 6 + 2 * Math.exp(-(dt - 4 / 30) / 0.25);
  const streakI = dt < 0 || dt > 0.6 ? 0 : 3 * Math.pow(1 - dt / 0.6, 2);
  const sd = g.sun.distanceTo(ps.pos);
  const q = billboardQ(g.b);
  return (
    <>
      <mesh position={g.C} quaternion={g.bodyQ} renderOrder={-8} frustumCulled={false}>
        <sphereGeometry args={[PLANET.R, 128, 64]} />
        <shaderMaterial vertexShader={S.vWorld} fragmentShader={S.planetFrag} uniforms={pu} transparent />
      </mesh>
      <mesh position={g.C} renderOrder={-7} frustumCulled={false}>
        <sphereGeometry args={[PLANET.R * 1.15, 96, 48]} />
        <shaderMaterial vertexShader={S.vWorld} fragmentShader={S.atmoFrag} uniforms={au} transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh position={g.C} quaternion={g.ringQ} renderOrder={-6} frustumCulled={false} geometry={ringGeo}>
        <shaderMaterial vertexShader={S.vLocal} fragmentShader={S.ringFrag} uniforms={ru} transparent depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
      </mesh>
      <Glow at={g.sun} q={q} w={pxW(sd) * 220} h={pxW(sd) * 220} color={pal.accent} i={sunI} order={-5} />
      <Glow at={g.sun} q={q} w={pxW(sd) * 1300} h={pxW(sd) * 80} color={pal.accent} i={streakI} shape={1} order={-5} />
    </>
  );
};

// background scrim in the text bands (in-scene, so it darkens the sky but never the product)
const Scrim3D: React.FC<{ lay: Lay; pal: GxVariant["palette"]; kind: GxScene["kind"] }> = ({ lay, pal, kind }) => {
  const gl = useThree((s) => s.gl);
  const u = useMemo(() => ({ uCol: { value: col3(pal.void) }, uT: { value: new THREE.Vector4() }, uB: { value: new THREE.Vector4() }, uA: { value: new THREE.Vector2() }, uResY: { value: 1920 } }), [pal.void]);
  // price and cta stack their text lower (price 990-1390, cta 400-480 and 1000-1370) than the preset bands
  const [T, B, A] = kind === "price" ? [[0, 0, 0, 0], [930, 990, 1400, 1460], [0, 0.86]] : kind === "cta" ? [[330, 390, 490, 550], [950, 1000, 1380, 1440], [0.8, 0.86]] : [lay.scrimT, lay.scrimB, lay.scrimA];
  u.uT.value.set(T[0], T[1], T[2], T[3]);
  u.uB.value.set(B[0], B[1], B[2], B[3]);
  u.uA.value.set(A[0], A[1]);
  u.uResY.value = gl.getDrawingBufferSize(new THREE.Vector2()).y;
  return (
    <mesh renderOrder={-4} frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial vertexShader={S.bakeVert} fragmentShader={SCRIM_FRAG} uniforms={u} transparent depthWrite={false} depthTest={false} />
    </mesh>
  );
};
const SCRIM_FRAG = /* glsl */ `
uniform vec3 uCol; uniform vec4 uT; uniform vec4 uB; uniform vec2 uA; uniform float uResY;
float bandW(float y, vec4 b){ return smoothstep(b.x, b.y, y) * (1. - smoothstep(b.z, b.w, y)); }
void main(){ float y = (1. - gl_FragCoord.y / uResY) * 1920.; float a = max(uA.x * bandW(y, uT), uA.y * bandW(y, uB)); gl_FragColor = vec4(uCol, a); }`;

// one layer of the cut-out (front face or a darker back layer)
const CutLayer: React.FC<{
  sh: Extract<Shot, { kind: "cut" }>;
  tex: Record<string, THREE.Texture>;
  w: number;
  h: number;
  z: number;
  L: number;
  back: boolean;
  op: number;
  bias: number;
  scan: number;
  lens: [number, number, number];
  order: number;
  noSweep?: boolean;
}> = ({ sh, tex, w, h, z, L, back, op, bias, scan, lens, order, noSweep = false }) => {
  const u = useMemo(
    () => ({
      uMapA: { value: null as THREE.Texture | null },
      uMapB: { value: null as THREE.Texture | null },
      uAspA: { value: 1 },
      uAspB: { value: 1 },
      uBoxAsp: { value: 1 },
      uPxA: { value: new THREE.Vector2() },
      uPxB: { value: new THREE.Vector2() },
      uSwap: { value: 0 },
      uSweep: { value: -1 },
      uL: { value: 1 },
      uBias: { value: 0 },
      uScan: { value: 1 },
      uLens: { value: new THREE.Vector3() },
      uOp: { value: 1 },
      uBack: { value: 0 },
      uFadeA: { value: 0 },
      uFadeB: { value: 0 },
    }),
    [],
  );
  const ta = tex[sh.a.src];
  const tb = tex[sh.b.src];
  u.uMapA.value = ta;
  u.uMapB.value = tb;
  u.uAspA.value = sh.a.aspect;
  u.uAspB.value = sh.b.aspect;
  u.uBoxAsp.value = sh.box.asp;
  const ia = imgSize(ta);
  const ib = imgSize(tb);
  u.uPxA.value.set(1 / ia.w, 1 / ia.h);
  u.uPxB.value.set(1 / ib.w, 1 / ib.h);
  u.uSwap.value = sh.swap;
  u.uSweep.value = back || noSweep ? -1 : sh.sweep;
  u.uL.value = L;
  u.uBias.value = bias;
  u.uScan.value = scan;
  u.uLens.value.set(...lens);
  u.uOp.value = op;
  u.uBack.value = back ? 1 : 0;
  u.uFadeA.value = sh.a.fadeBottom ?? 0;
  u.uFadeB.value = sh.b.fadeBottom ?? 0;
  return (
    <mesh position={[0, 0, z]} renderOrder={order}>
      <planeGeometry args={[w, h]} />
      <shaderMaterial vertexShader={S.uvVert} fragmentShader={S.gxCutFrag} uniforms={u} transparent side={back ? THREE.DoubleSide : THREE.FrontSide} />
    </mesh>
  );
};

const HALO_GAIN = 3.2;
// backlight direction on screen (y up): upper right, toward the sun and the lit planet limb behind the product
const SUN_DIR = new THREE.Vector2(0.6, 0.8).normalize();
const RimHalo: React.FC<{ sh: Extract<Shot, { kind: "cut" }>; tex: Record<string, THREE.Texture>; color: THREE.Color; k: number; q: number; shadow: number; hPx: number }> = ({ sh, tex, color, k, q, shadow, hPx }) => {
  const u = useMemo(
    () => ({
      uMapA: { value: null as THREE.Texture | null },
      uMapB: { value: null as THREE.Texture | null },
      uAspA: { value: 1 },
      uAspB: { value: 1 },
      uBoxAsp: { value: 1 },
      uPxA: { value: new THREE.Vector2() },
      uPxB: { value: new THREE.Vector2() },
      uSwap: { value: 0 },
      uCol: { value: new THREE.Color() },
      uK: { value: 1 },
      uQ: { value: 1 },
      uSunDir: { value: SUN_DIR.clone() },
      uShadow: { value: 0.25 },
      uRad: { value: new THREE.Vector2(6, 6) },
      uFadeA: { value: 0 },
      uFadeB: { value: 0 },
    }),
    [],
  );
  const ta = tex[sh.a.src];
  const tb = tex[sh.b.src];
  u.uMapA.value = ta;
  u.uMapB.value = tb;
  u.uAspA.value = sh.a.aspect;
  u.uAspB.value = sh.b.aspect;
  u.uBoxAsp.value = sh.box.asp;
  const ia = imgSize(ta);
  const ib = imgSize(tb);
  u.uPxA.value.set(1 / ia.w, 1 / ia.h);
  u.uPxB.value.set(1 / ib.w, 1 / ib.h);
  u.uSwap.value = sh.swap;
  u.uCol.value.copy(color);
  u.uK.value = k;
  u.uQ.value = q;
  u.uShadow.value = shadow;
  // ~7 screen px per ring step (the box is height-fit, so source px per screen px = source h / box h on screen)
  u.uRad.value.set((7 * ia.h) / Math.max(hPx, 1), (7 * ib.h) / Math.max(hPx, 1));
  u.uFadeA.value = sh.a.fadeBottom ?? 0;
  u.uFadeB.value = sh.b.fadeBottom ?? 0;
  return (
    <mesh position={[0, 0, -0.05]} renderOrder={2}>
      <planeGeometry args={[sh.box.w * 1.18, sh.box.h * 1.18]} />
      <shaderMaterial vertexShader={S.uvVert} fragmentShader={S.haloFrag} uniforms={u} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
};

// the product slab (copied from Impact.tsx:294-355 Slab, galaxy): 7 darker back layers give it thickness; halo behind
// scan (V2 reveal): the lit face is shown above the scan line only, over a silhouette face at exposure silL, with a
// laser hairline at the line; lens: [u, v (from the top), zoom] magnifier on the front face (zoom <= 1 = off)
const Hero: React.FC<{
  sh: Extract<Shot, { kind: "cut" }>;
  tex: Record<string, THREE.Texture>;
  L: number;
  haloK: number;
  shadow?: number;
  hPx: number;
  pal: GxVariant["palette"];
  q: number;
  op?: number;
  bias?: number;
  haloLuma?: number;
  scan?: number;
  silL?: number;
  lens?: [number, number, number];
}> = ({
  sh,
  tex,
  L,
  haloK,
  shadow = 0.25,
  hPx,
  pal,
  q,
  op = 1,
  bias = 0,
  haloLuma = 0,
  scan = 1,
  silL = 0.006,
  lens,
}) => {
  const { w, h } = sh.box;
  const scanning = scan < 1;
  const Lb = scanning ? silL + (L - silL) * scan : L;
  const lz: [number, number, number] = lens && lens[2] > 1.001 ? [lens[0], 1 - lens[1], lens[2]] : [0, 0, 0];
  // pale colourways need less backlight than black ones (it read as a sticker outline on the grey bag)
  const luma = lumaHex(sh.prev.hex) + (lumaHex(sh.color.hex) - lumaHex(sh.prev.hex)) * sh.swap;
  const hk = haloK * (1 - haloLuma * luma);
  const accent = new THREE.Color(sh.color.accent).lerp(new THREE.Color(sh.prev.accent), 1 - sh.swap);
  // HDR (above the 1.05 bloom threshold on the sun side only once pow/direction are applied in haloFrag)
  const halo = col3(pal.mid).lerp(accent, 0.4).multiplyScalar(HALO_GAIN);
  return (
    <>
      <RimHalo sh={sh} tex={tex} color={halo} k={hk} q={q} shadow={shadow} hPx={hPx} />
      {Array.from({ length: 7 }, (_, k) => (
        <CutLayer key={k} sh={sh} tex={tex} w={w * (1 - k * 0.004)} h={h * (1 - k * 0.004)} z={-(k + 1) * 0.022} L={Lb * (0.2 - k * 0.012)} back op={op} bias={bias} scan={1} lens={[0, 0, 0]} order={3} />
      ))}
      {scanning ? <CutLayer sh={sh} tex={tex} w={w} h={h} z={0} L={silL} back={false} noSweep op={op} bias={bias} scan={1} lens={[0, 0, 0]} order={4} /> : <></>}
      {!scanning || scan > 0 ? <CutLayer sh={sh} tex={tex} w={w} h={h} z={scanning ? 0.002 : 0} L={L} back={false} op={op} bias={bias} scan={scan} lens={lz} order={scanning ? 5 : 4} /> : <></>}
      {scanning && scan > 0 ? <Laser sh={sh} tex={tex} scan={scan} color={pal.accent} op={op} /> : <></>}
    </>
  );
};

// photo pane: true colour, rounded rect, 1.5 px glass edge; with variant.pane, a lit glass plate (exposure, inner
// vignette, 2 px accent rim at 40 % and a soft outer glow drawn in a 40 px margin around the card)
const Pane: React.FC<{ photo: GxPhoto; tex: THREE.Texture; w: number; h: number; d: number; fov?: number; light: string; op?: number; L?: number; glass?: GxVariant["pane"] }> = ({ photo, tex, w, h, d, fov = 30, light, op = 1, L = 1, glass }) => {
  const u = useMemo(
    () => ({
      uMap: { value: null as THREE.Texture | null },
      uSrcAsp: { value: 1 },
      uSize: { value: new THREE.Vector2() },
      uFocus: { value: new THREE.Vector2() },
      uRad: { value: 0.12 },
      uEdge: { value: 0.01 },
      uGlass: { value: new THREE.Color() },
      uOp: { value: 1 },
      uL: { value: 1 },
      uMargin: { value: 0 },
      uVig: { value: 0 },
      uRimCol: { value: new THREE.Color() },
      uRimA: { value: 0 },
      uRimW: { value: 0.01 },
      uGlowW: { value: 0.01 },
    }),
    [],
  );
  const px = pxW(d, fov);
  const m = glass ? px * 40 : 0;
  u.uMargin.value = m;
  u.uVig.value = glass ? 0.15 : 0;
  u.uRimCol.value.set(glass?.rim ?? light);
  u.uRimA.value = glass ? 0.4 : 0;
  u.uRimW.value = px * 2;
  u.uGlowW.value = px * 10;
  u.uMap.value = tex;
  u.uSrcAsp.value = photo.aspect;
  u.uSize.value.set(w, h);
  u.uFocus.value.set(photo.focusX ?? 0.5, 1 - (photo.focusY ?? 0.5));
  u.uEdge.value = px * 1.5;
  u.uGlass.value.set(light);
  u.uOp.value = op;
  u.uL.value = L * (glass?.exposure ?? 1);
  return (
    <mesh renderOrder={4}>
      <planeGeometry args={[w + 2 * m, h + 2 * m]} />
      <shaderMaterial vertexShader={S.uvVert} fragmentShader={S.paneFrag} uniforms={u} transparent />
    </mesh>
  );
};

// orbit_ticks HUD (V1): a gold ring around the product, inclined 76°, turning 8°/s, drawn on by angle;
// back half before the product, front half after it, so it passes behind and then in front of the bag
const ORBIT = { R: 1.75, tilt: -76 * DEG, spin: 8 * DEG, sat: 40 * DEG };
const orbitPoint = (P: THREE.Vector3, tt: number, ang: number) => {
  const a = ang + ORBIT.spin * tt;
  const x = ORBIT.R * Math.cos(a);
  const y = ORBIT.R * Math.sin(a);
  return V(P.x + x, P.y + y * Math.cos(ORBIT.tilt), P.z + y * Math.sin(ORBIT.tilt));
};
const orbitDraw = (tt: number, beat: number, len: number) => ({ draw: cl((tt - 0.25 * beat) / 0.5), fade: 1 - cl((tt - (len - 0.3)) / 0.3) });
const OrbitHalf: React.FC<{ side: 1 | -1; P: THREE.Vector3; camDir: THREE.Vector3; draw: number; op: number; color: string; geo: THREE.RingGeometry; R?: number }> = ({ side, P, camDir, draw, op, color, geo, R = ORBIT.R }) => {
  const u = useMemo(
    () => ({ uCol: { value: new THREE.Color() }, uR: { value: ORBIT.R }, uDraw: { value: 0 }, uA0: { value: -0.5 * Math.PI }, uOp: { value: 1 }, uP: { value: V(0, 0, 0) }, uCamDir: { value: V(0, 0, 1) }, uSide: { value: side }, uW: { value: 0.01 } }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  u.uCol.value.copy(col3(color, 1.4));
  u.uR.value = R;
  u.uDraw.value = draw;
  u.uOp.value = op;
  u.uP.value.copy(P);
  u.uCamDir.value.copy(camDir);
  return (
    <mesh geometry={geo} renderOrder={side > 0 ? 6 : 1} frustumCulled={false}>
      <shaderMaterial vertexShader={S.vLocal} fragmentShader={S.orbitFrag} uniforms={u} transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
};
const OrbitRing: React.FC<{ P: THREE.Vector3; ps: Pose; tt: number; beat: number; len: number; color: string }> = ({ P, ps, tt, beat, len, color }) => {
  const geo = useMemo(() => new THREE.RingGeometry(ORBIT.R - 0.03, ORBIT.R + 0.14, 256, 1), []);
  const { draw, fade } = orbitDraw(tt, beat, len);
  const camDir = ps.pos.clone().sub(P).normalize();
  if (draw <= 0 || fade <= 0) return null;
  const satAng = -0.5 * Math.PI + ORBIT.sat * tt;
  const sat = orbitPoint(P, tt, satAng - ORBIT.spin * tt);
  const satFront = sat.clone().sub(P).dot(camDir) > 0;
  const satOn = (((satAng - ORBIT.spin * tt + 0.5 * Math.PI) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) <= draw * 2 * Math.PI;
  const b = basisOf(ps);
  const d = sat.distanceTo(ps.pos);
  return (
    <group>
      <group position={P} rotation={[ORBIT.tilt, 0, ORBIT.spin * tt]}>
        <OrbitHalf side={-1} P={P} camDir={camDir} draw={draw} op={0.6 * fade} color={color} geo={geo} />
        <OrbitHalf side={1} P={P} camDir={camDir} draw={draw} op={0.4 * fade} color={color} geo={geo} />
      </group>
      {satOn ? <Glow at={sat} q={billboardQ(b)} w={pxW(d) * 40} h={pxW(d) * 40} color={color} i={2 * fade} order={satFront ? 6 : 1} /> : null}
    </group>
  );
};

// gx_eclipse (V1): a black moon slides across the lens, the frame is black at the cut, a diamond flare peaks on it
// each of the 3 cuts flares a little differently (x offset, intensity, streak angle), always inside the top band
const ECLIPSE_VAR = [
  { dx: 0, i: 1, ang: 0 },
  { dx: -0.12, i: 0.85, ang: 4 * DEG },
  { dx: 0.1, i: 1.15, ang: -4 * DEG },
];
const Eclipse: React.FC<{ ps: Pose; k: number; n: number; pal: GxVariant["palette"] }> = ({ ps, k, n, pal }) => {
  const ev = ECLIPSE_VAR[n % ECLIPSE_VAR.length];
  const u = useMemo(() => ({ uC: { value: V(0, 0, 0) }, uCam: { value: V(0, 0, 0) }, uRim: { value: new THREE.Color() } }), []);
  const b = basisOf(ps);
  const x = k < 0 ? 3.1 * (-k / 0.4) : -3.1 * (k / 0.3);
  const C = ps.pos.clone().add(b.f.clone().multiplyScalar(4)).add(b.r.clone().multiplyScalar(x));
  u.uC.value.copy(C);
  u.uCam.value.copy(ps.pos);
  u.uRim.value.copy(col3(pal.mid, 1.2));
  const D = ps.pos.clone().add(b.f.clone().multiplyScalar(3.9)).add(b.r.clone().multiplyScalar(0.28 + ev.dx)).add(b.u.clone().multiplyScalar(0.5));
  const I = 10 * ev.i * Math.exp(-((k / 0.08) ** 2));
  const q = billboardQ(b);
  const qs = q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ev.ang));
  const d = D.distanceTo(ps.pos);
  return (
    <>
      <mesh position={C} renderOrder={10} frustumCulled={false}>
        <sphereGeometry args={[1.4, 96, 48]} />
        <shaderMaterial vertexShader={S.vWorld} fragmentShader={S.moonFrag} uniforms={u} transparent depthTest={false} depthWrite={false} toneMapped={false} />
      </mesh>
      <Glow at={D} q={q} w={pxW(d) * 260} h={pxW(d) * 260} color={pal.light} i={I} order={11} />
      <Glow at={D} q={qs} w={pxW(d) * 1300} h={pxW(d) * 80} color={pal.accent} i={I * 0.35} shape={1} order={11} />
    </>
  );
};

// ---------------------------------------------------------------- singularity (V5)
// The hole sits right behind the product (camera-anchored on the camera -> station ray, 300 units out), so its shadow
// hides behind the bag and the disk wings, lensed arc and photon ring frame it. Angular sizes: shadow 120 px and
// disk edge 520 px at fov 30; a narrower dolly-zoom fov makes them bigger on screen.
// gate: B side of a gx_lens cut, the disk, arc and ring stay off until the shrinking shadow has cleared the text bands
// (0 for s > .55, 1 by s .25); calm: the text-band calm mask rises with the cut progress
type Bh = { dir: THREE.Vector3; right: THREE.Vector3; up: THREE.Vector3; rs: number; swirl: number; disk: number; ring: number; fade: number; gate: number; calm: number };
const BH_RS0 = (120 * 2 * Math.tan(15 * DEG)) / 1920 / 2.6; // tangent units
const bhOf = (ps: Pose, S: THREE.Vector3, t: number, drop: number, s: number, k: number): Bh => {
  const dir = S.clone().sub(ps.pos).normalize();
  const right = dir.clone().cross(V(0, 1, 0)).normalize();
  const up = right.clone().cross(dir).normalize();
  // gx_lens: the shadow swells until it covers the whole frame at the cut (1450 px from its centre in any shift)
  const need = (Math.tan((ps.fov * DEG) / 2) * 1450) / 960 / 2.6;
  // B side (k > 0) collapses faster (s^4): the ring is back inside ~240 px of the centre by s .55, clear of the bands
  const rs = BH_RS0 + (Math.max(need, BH_RS0) - BH_RS0) * (k > 0 ? s ** 4 : s * s);
  // disk_ignite: 0.15 before the drop, full 0.3 s after it; photon ring flashes x4 on the drop
  const dt = t - drop;
  const disk = dt < 0 ? 0.15 : 0.15 + 0.85 * outCubic(cl(dt / 0.3));
  const ring = (dt < 0 ? 0.35 : 1 + 3 * Math.exp(-dt / 0.25)) * (1 + 1.5 * s);
  const gate = k > 0 && s > 0 ? 1 - THREE.MathUtils.smoothstep(s, 0.25, 0.55) : 1;
  return { dir, right, up, rs, swirl: 2.4 * s * s, disk, ring, fade: 1 - THREE.MathUtils.smoothstep(s, 0.45, 0.9), gate, calm: 0.7 + 0.25 * s };
};
const Singularity: React.FC<{ p: GalaxyProps; ps: Pose; bh: Bh; t: number; lay: Lay }> = ({ p, ps, bh, t, lay }) => {
  const gl = useThree((s) => s.gl);
  const pal = p.variant.palette;
  const u = useMemo(
    () => ({
      uCam: { value: V(0, 0, 0) },
      uBh: { value: V(0, 0, -1) },
      uRight: { value: V(1, 0, 0) },
      uUp: { value: V(0, 1, 0) },
      uRs: { value: BH_RS0 },
      uDisk: { value: 1 },
      uRing: { value: 1 },
      uT: { value: 0 },
      uPx: { value: 1e-3 },
      uFade: { value: 1 },
      uWarm: { value: col3(pal.accent) },
      uCool: { value: col3(p.variant.diskCool ?? pal.light) },
      uCalm: { value: 0.7 },
      uGate: { value: 1 },
      uCalmT: { value: calmOf(lay).t },
      uCalmB: { value: calmOf(lay).b },
      uResY: { value: 1920 },
      uVoid: { value: col3(pal.void) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const dbh = gl.getDrawingBufferSize(new THREE.Vector2()).y;
  u.uCam.value.copy(ps.pos);
  u.uBh.value.copy(bh.dir);
  u.uRight.value.copy(bh.right);
  u.uUp.value.copy(bh.up);
  u.uRs.value = bh.rs;
  u.uDisk.value = bh.disk;
  u.uRing.value = bh.ring;
  u.uT.value = t;
  u.uPx.value = (2 * Math.tan((ps.fov * DEG) / 2)) / dbh;
  u.uFade.value = bh.fade;
  u.uGate.value = bh.gate;
  u.uCalm.value = bh.calm;
  u.uResY.value = dbh;
  const C = ps.pos.clone().add(bh.dir.clone().multiplyScalar(300));
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(bh.right, bh.up, bh.dir.clone().negate()));
  return (
    <mesh position={C} quaternion={q} renderOrder={-8} frustumCulled={false}>
      <planeGeometry args={[340, 340]} />
      <shaderMaterial
        vertexShader={S.vWorld}
        fragmentShader={S.singFrag}
        uniforms={u}
        transparent
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
        blending={THREE.CustomBlending}
        blendSrc={THREE.OneFactor}
        blendDst={THREE.OneMinusSrcAlphaFactor}
      />
    </mesh>
  );
};

// ---------------------------------------------------------------- dimension_lines HUD (V5), in the product's own frame
// one quad .014 wide with .12 end ticks; draw-on k 0..1 grows it from its start
const HudLine: React.FC<{ a: THREE.Vector2; b: THREE.Vector2; k: number; op: number; color: string; ticks?: boolean; z?: number }> = ({ a, b, k, op, color, ticks = true, z = 0.02 }) => {
  const u = useMemo(() => ({ uCol: { value: new THREE.Color() }, uOp: { value: 1 } }), []);
  u.uCol.value.copy(col3(color, 1.2));
  u.uOp.value = op;
  if (k <= 0 || op <= 0) return null;
  const e = a.clone().lerp(b, k);
  const d = e.clone().sub(a);
  const len = d.length();
  const ang = Math.atan2(d.y, d.x);
  const mid = a.clone().add(e).multiplyScalar(0.5);
  const mat = <shaderMaterial vertexShader={S.uvVert} fragmentShader={S.flatFrag} uniforms={u} transparent depthWrite={false} depthTest={false} toneMapped={false} />;
  return (
    <group>
      <mesh position={[mid.x, mid.y, z]} rotation={[0, 0, ang]} renderOrder={6}>
        <planeGeometry args={[len, 0.014]} />
        {mat}
      </mesh>
      {ticks
        ? [a, k >= 1 ? b : null].map((pt, j) =>
            pt ? (
              <mesh key={j} position={[pt.x, pt.y, z]} rotation={[0, 0, ang + Math.PI / 2]} renderOrder={6}>
                <planeGeometry args={[0.12, 0.014]} />
                {mat}
              </mesh>
            ) : null,
          )
        : null}
    </group>
  );
};
// the three dimension lines on the product box (w x h): height on the left, width below, depth along the bag's
// top-right receding edge (from the front panel's top corner back toward the handle, offset ~18 px outward; at the
// top-left it crowded the title); one per beat from the HUD start, each drawn on in 0.5 s, gone by the scene end
const dimGeom = (w: number, h: number) => ({
  height: [new THREE.Vector2(-w / 2 - 0.07, -h / 2), new THREE.Vector2(-w / 2 - 0.07, h / 2 - 0.22)],
  width: [new THREE.Vector2(-w / 2, -h / 2 - 0.13), new THREE.Vector2(w / 2, -h / 2 - 0.13)],
  depth: [new THREE.Vector2(w / 2 - 0.054, h / 2 - 0.4), new THREE.Vector2(w / 2 - 0.31, h / 2 - 0.215)],
});
const hudFade = (tt: number, len: number) => 1 - cl((tt - (len - 0.3)) / 0.3);
// HUD draw-on start: +0.25 beat, but never inside a signature cut's B window (0.30 s), where the product is still
// scaled and turned in plane
const hudT0 = (p: GalaxyProps, tl: Tl, i: number) => (i > 0 && tl.scenes[i - 1].tr === p.variant.signature ? Math.max(0.25 * tl.beat, 0.3) : 0.25 * tl.beat);
const dimDraw = (tt: number, t0: number, beat: number, j: number) => outCubic(cl((tt - t0 - j * beat) / 0.5));
const DimLines: React.FC<{ w: number; h: number; tt: number; t0: number; beat: number; len: number; color: string }> = ({ w, h, tt, t0, beat, len, color }) => {
  const g = dimGeom(w, h);
  const f = hudFade(tt, len);
  return (
    <>
      {[g.height, g.width, g.depth].map(([a, b], j) => (
        <HudLine key={j} a={a} b={b} k={dimDraw(tt, t0, beat, j)} op={0.55 * f} color={color} />
      ))}
    </>
  );
};
// protractor (open scene): a half circle over the open bag, drawn 180 -> 0 deg
const Protractor: React.FC<{ R: number; tt: number; t0: number; len: number; color: string }> = ({ R, tt, t0, len, color }) => {
  const geo = useMemo(() => new THREE.RingGeometry(R - 0.17, R + 0.02, 192, 1, 0, Math.PI), [R]);
  const u = useMemo(() => ({ uCol: { value: new THREE.Color() }, uR: { value: R }, uDraw: { value: 0 }, uOp: { value: 1 }, uW: { value: 0.012 } }), [R]);
  const draw = outCubic(cl((tt - t0) / 0.5));
  const f = hudFade(tt, len);
  u.uCol.value.copy(col3(color, 1.2));
  u.uDraw.value = draw;
  u.uOp.value = 0.55 * f;
  if (draw <= 0 || f <= 0) return null;
  return (
    <mesh geometry={geo} renderOrder={6} position={[0, 0, 0.02]} frustumCulled={false}>
      <shaderMaterial vertexShader={S.vLocal} fragmentShader={S.arcFrag} uniforms={u} transparent depthWrite={false} depthTest={false} toneMapped={false} />
    </mesh>
  );
};
// scan ring (laptop scene): a near-horizontal ticked ring (the orbit ring's geometry, no spin) that passes down the
// bag and back up, behind it on the far side and in front on the near side
const ScanRing: React.FC<{ P: THREE.Vector3; R: number; h: number; ps: Pose; tt: number; t0: number; len: number; color: string }> = ({ P, R, h, ps, tt, t0, len, color }) => {
  const geo = useMemo(() => new THREE.RingGeometry(R - 0.03, R + 0.14, 256, 1), [R]);
  const t1 = len - 0.35;
  const k = cl((tt - t0) / (t1 - t0));
  const draw = cl((tt - t0) / 0.5);
  const f = hudFade(tt, len);
  // down over the first 60 %, back up over the rest
  const yTop = h / 2 + 0.05;
  const yBot = -h / 2 + 0.4;
  const y = k < 0.6 ? yTop + (yBot - yTop) * inOutCubic(k / 0.6) : yBot + (yTop - yBot) * inOutCubic((k - 0.6) / 0.4);
  const C = P.clone().add(V(0, y, 0));
  const camDir = ps.pos.clone().sub(C).normalize();
  if (draw <= 0 || f <= 0) return null;
  return (
    <group position={C} rotation={[ORBIT.tilt, 0, 0]}>
      <OrbitHalf side={-1} P={C} camDir={camDir} draw={draw} op={0.55 * f} color={color} geo={geo} R={R} />
      <OrbitHalf side={1} P={C} camDir={camDir} draw={draw} op={0.4 * f} color={color} geo={geo} R={R} />
    </group>
  );
};

// ---------------------------------------------------------------- V2 pieces
// scan laser: a 1.3W-wide hairline at the scan height, in the product's plane (rides its float and residual turn)
const LASER_QH = 0.08; // quad height in box-height units (core + glow)
const Laser: React.FC<{ sh: Extract<Shot, { kind: "cut" }>; tex: Record<string, THREE.Texture>; scan: number; color: string; op: number }> = ({ sh, tex, scan, color, op }) => {
  const u = useMemo(() => ({ uMap: { value: null as THREE.Texture | null }, uAsp: { value: 1 }, uBoxAsp: { value: 1 }, uScan: { value: 0 }, uQh: { value: LASER_QH }, uCol: { value: new THREE.Color() }, uK: { value: 1 } }), []);
  u.uMap.value = tex[sh.b.src];
  u.uAsp.value = sh.b.aspect;
  u.uBoxAsp.value = sh.box.asp;
  u.uScan.value = scan;
  u.uCol.value.set(color);
  // in at the top, out at the bottom
  u.uK.value = op * cl(scan / 0.05) * cl((1 - scan) / 0.05);
  return (
    <mesh position={[0, (0.5 - scan) * sh.box.h, 0.01]} renderOrder={6}>
      <planeGeometry args={[sh.box.w * 1.3, sh.box.h * LASER_QH]} />
      <shaderMaterial vertexShader={S.uvVert} fragmentShader={S.laserFrag} uniforms={u} transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
};

// aurora_limb (V2): a huge night planet (R 400 at 520) whose limb sits low in the frame (y ~1480 in product shots,
// rising to ~1330 in the wide hook shots), teal atmosphere line, aurora curtains rising behind the product.
// Camera-anchored like the V1 planet: placed from the camera's own pitch, so it never fills the frame.
const AUR = { R: 400, dist: 520 };
const AuroraLimb: React.FC<{ p: GalaxyProps; ps: Pose; t: number; k: number; dist: number; lay: Lay; frame: number }> = ({ p, ps, t, k, dist, lay, frame }) => {
  const gl = useThree((s) => s.gl);
  const v = p.variant;
  const pal = v.palette;
  const u = useMemo(
    () => ({
      uCam: { value: V(0, 0, 0) },
      uC: { value: V(0, 0, 0) },
      uR: { value: AUR.R },
      uT: { value: 0 },
      uPx: { value: 1e-3 },
      uK: { value: 1 },
      uAur: { value: 0.55 },
      uRim: { value: col3(pal.accent) },
      uBase: { value: col3(pal.accent) },
      uTip: { value: col3(pal.accent2 ?? pal.accent) },
      uDeep: { value: col3(pal.deep) },
      uVoid: { value: col3(pal.void) },
      uSeed: { value: seedVec(`${v.seed}-planet`) },
      uCalm: { value: 0.85 }, // the curtain bases sit in the bottom band: calmer than the sky (0.7), gx_check
      uCalmT: { value: calmOf(lay).t },
      uCalmB: { value: calmOf(lay).b },
      uResY: { value: 1920 },
      uFrame: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const b = basisOf(ps);
  const limbY = 1480 - 150 * THREE.MathUtils.smoothstep(dist, 20, 40);
  const half = Math.tan((ps.fov * DEG) / 2);
  const th = Math.atan(((limbY - (960 - ps.shift)) / 960) * half) + Math.asin(AUR.R / AUR.dist);
  const dir = b.f.clone().multiplyScalar(Math.cos(th)).sub(b.u.clone().multiplyScalar(Math.sin(th))).normalize();
  const dbh = gl.getDrawingBufferSize(new THREE.Vector2()).y;
  u.uCam.value.copy(ps.pos);
  u.uC.value.copy(ps.pos).add(dir.multiplyScalar(AUR.dist));
  u.uT.value = t;
  u.uPx.value = (2 * half) / dbh;
  u.uK.value = k;
  u.uAur.value = 1.25 * k;
  u.uResY.value = dbh;
  u.uFrame.value = frame % 64;
  const C = ps.pos.clone().add(b.f.clone().multiplyScalar(300));
  return (
    <mesh position={C} quaternion={billboardQ(b)} renderOrder={-8} frustumCulled={false}>
      <planeGeometry args={[340, 340]} />
      <shaderMaterial
        vertexShader={S.vWorld}
        fragmentShader={S.auroraFrag}
        uniforms={u}
        transparent
        depthWrite={false}
        depthTest={false}
        toneMapped={false}
        blending={THREE.CustomBlending}
        blendSrc={THREE.OneFactor}
        blendDst={THREE.OneMinusSrcAlphaFactor}
      />
    </mesh>
  );
};

// wire_globe HUD (V2): lat/long grid sphere centred on the product (drawn before it, no depth test, so the bag
// always covers it), turning 12°/s, drawn on by longitude in 0.5 s from +0.25 beat, gone by the scene end.
// R 1.9 (spec 2.2): at 2.2 it ran past x 940 into the right phone-UI zone.
const GLOBE_R = 1.9;
const WireGlobe: React.FC<{ P: THREE.Vector3; tt: number; t0: number; len: number; color: string; lay: Lay; op?: number }> = ({ P, tt, t0, len, color, lay, op = 1 }) => {
  const gl = useThree((s) => s.gl);
  const geo = useMemo(() => new THREE.SphereGeometry(GLOBE_R, 96, 64), []);
  const u = useMemo(() => ({ uCol: { value: new THREE.Color() }, uOp: { value: 0.4 }, uDraw: { value: 0 }, uCalmT: { value: calmOf(lay).t }, uCalmB: { value: calmOf(lay).b }, uResY: { value: 1920 } }), [lay]);
  const draw = outCubic(cl((tt - t0) / 0.5));
  const f = hudFade(tt, len);
  u.uResY.value = gl.getDrawingBufferSize(new THREE.Vector2()).y;
  u.uCol.value.copy(col3(color, 1));
  u.uOp.value = 0.32 * f * op;
  u.uDraw.value = draw;
  if (draw <= 0 || f * op <= 0) return null;
  return (
    <mesh geometry={geo} position={P} rotation={[0.35, 12 * DEG * tt, 0]} renderOrder={1} frustumCulled={false}>
      <shaderMaterial vertexShader={S.globeVert} fragmentShader={S.globeFrag} uniforms={u} transparent depthWrite={false} depthTest={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
  );
};

// gx_portal ring: chrome torus (PMREM of RoomEnvironment, built once in a layout effect under delayRender) plus a thin
// emissive teal torus inside it; halfway between the stations, faded in over the first 0.1 s of the window
const usePortalEnv = (on: boolean) => {
  const gl = useThree((s) => s.gl);
  const mat = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: 0xe8eef2, metalness: 1, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, envMapIntensity: 1 }),
    [],
  );
  useLayoutEffect(() => {
    if (!on) return;
    const h = delayRender("galaxy pmrem");
    const pm = new THREE.PMREMGenerator(gl);
    const env = new RoomEnvironment();
    mat.envMap = pm.fromScene(env, 0.04).texture;
    mat.needsUpdate = true;
    pm.dispose();
    continueRender(h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return mat;
};
const PortalRing: React.FC<{ z: number; k: number; s: number; mat: THREE.MeshPhysicalMaterial; accent: string }> = ({ z, k, s, mat, accent }) => {
  const geo = useMemo(() => new THREE.TorusGeometry(3.0, 0.07, 32, 256), []);
  const inner = useMemo(() => new THREE.TorusGeometry(2.93, 0.02, 16, 256), []);
  const imat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false }), []);
  // in once the A side is fading (its text starts to go at k -0.225)
  const fade = THREE.MathUtils.smoothstep(k, -0.3, -0.18);
  mat.opacity = fade;
  imat.color.set(accent).multiplyScalar(2.5 * s * fade);
  return (
    <group position={[0, 0, z]}>
      <mesh geometry={geo} material={mat} renderOrder={5} frustumCulled={false} />
      <mesh geometry={inner} material={imat} renderOrder={5} frustumCulled={false} />
    </group>
  );
};

const Rig: React.FC<{ ps: Pose }> = ({ ps }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  applyPose(camera, ps);
  return null;
};

const Post: React.FC<{ v: GxVariant; ca: number }> = ({ v, ca }) => (
  <EffectComposer multisampling={0}>
    <Bloom luminanceThreshold={1.05} luminanceSmoothing={0.08} intensity={v.bloom} mipmapBlur levels={v.quality < 1 ? 5 : 7} radius={v.bloomRadius ?? 0.85} />
    <ChromaticAberration offset={new THREE.Vector2(0.0003 + 0.004 * ca, 0.0002 + 0.0015 * ca)} radialModulation modulationOffset={0.35} />
    <Vignette offset={0.25} darkness={0.72} />
    <SMAA />
  </EffectComposer>
);

// ---------------------------------------------------------------- the world
// the product's anchor at station i (station + zero-g float) and its facing residual toward the camera: the cut-out
// turns at most 12° (yaw) / 8° (pitch) short of facing it. Shared by the world and the HTML overlays (A9).
const stationXform = (tl: Tl, i: number, ps: Pose, t: number) => {
  const P = station(i).add(V(0, floatY(t, tl.beat), 0));
  const rel = ps.pos.clone().sub(P);
  const a = Math.atan2(rel.x, rel.z);
  const phi = Math.atan2(rel.y, Math.hypot(rel.x, rel.z));
  const yaw = a - clampAbs(0.4 * a, 12 * DEG) + 2 * DEG * Math.sin((2 * Math.PI * t) / 6);
  const pitch = -(phi - clampAbs(0.4 * phi, 8 * DEG));
  return { P, yaw, pitch, phi, d: rel.length(), az: a };
};
// a point on the product plane (station-local x, y) -> world, through the facing residual
const onProduct = (X: ReturnType<typeof stationXform>, x: number, y: number, z = 0.01) => X.P.clone().add(V(x, y, z).applyEuler(new THREE.Euler(X.pitch, X.yaw, 0)));

const World: React.FC<{ p: GalaxyProps; tl: Tl; clock: Clock; ts: TexSet; frame: number }> = ({ p, tl, clock, ts, frame }) => {
  const v = p.variant;
  const pal = v.palette;
  const lay = LAYOUTS[v.layout];
  const skyTex = useBake(p);
  useFirstDraw(ts.ready);
  const portalMat = usePortalEnv(v.signature === "gx_portal");
  const { pose: ps, i, tt, t } = clock;
  const sc = tl.scenes[i];
  const portal = clock.sig && v.signature === "gx_portal" ? clock.sig : null;
  // stations drawn: the active one, plus the other side of a gx_portal cut (both are in view through the ring)
  const list = [{ i, tt, main: true }];
  if (portal) {
    const o = i === portal.j ? portal.j - 1 : portal.j;
    list.push({ i: o, tt: t - tl.scenes[o].start, main: false });
  }
  const mainX = stationXform(tl, i, ps, t);
  const d = mainX.d;
  const pr = project(ps, mainX.P);
  // gx_lens: the outgoing product shrinks to .15, turns +35° in plane and goes dark into the swelling shadow; the
  // incoming one mirrors it (-35° -> 0). In plane only, so no paper edge shows.
  const lensS = clock.sig && v.signature === "gx_lens" ? clock.sig.s : 0;
  const lensK = Math.pow(lensS, 1.3);
  const lensScale = 1 - 0.85 * lensK;
  const lensRot = (clock.sig && clock.sig.k < 0 ? 35 : -35) * DEG * lensK;
  const lensOp = 1 - THREE.MathUtils.smoothstep(lensS, 0.82, 0.97);
  const bh = v.world === "singularity" ? bhOf(ps, station(i), t, tl.drop, lensS, clock.sig?.k ?? 0) : null;
  const revealK = sc.s.kind === "hook" ? cl((t - tl.drop) / (2 * tl.beat)) : 1;

  const product = (st: { i: number; tt: number; main: boolean }) => {
    const ss = tl.scenes[st.i];
    const stt = Math.max(0, st.tt);
    const sh = shotOf(p, tl, st.i, stt, ts.tex);
    const X = st.main ? mainX : stationXform(tl, st.i, ps, t);
    // slab hidden while the camera is steeply above it (paper edge); in a portal flight also while it is close
    let op = 1 - THREE.MathUtils.smoothstep(Math.abs(X.phi), 15 * DEG, 20 * DEG);
    if (portal) op *= THREE.MathUtils.smoothstep(X.d, 8, 12) * (st.i === portal.j - 1 ? portalFadeA(portal.k) : portalInB(portal.k));
    // a faded-out slab would still write depth and cut the ring behind it
    if (portal && op <= 0.001) return <group key={st.i} />;
    const isHook = ss.s.kind === "hook";
    let L: number, haloK: number, shadow: number;
    let scan = 1;
    let silL: number | undefined;
    if (v.reveal === "disk_ignite") {
      // disk_ignite: a dark silhouette rimmed by the disk light, lit over one beat from the drop (exposure 0.025: uL
      // scales linear light, so the spec's 0.08 read as a mid-grey bag, not a silhouette)
      const hookK = isHook ? (t < tl.drop ? 0 : outCubic(cl((t - tl.drop) / tl.beat))) : 1;
      L = 0.025 + 0.975 * hookK;
      haloK = 1.6 - 0.6 * hookK;
      shadow = 0.25 + 0.1 * hookK;
    } else if (v.reveal === "scan") {
      // scan: a dim titanium silhouette (exposure 0.035, stronger rim) until the drop, then the lit face is revealed
      // top-down over 2 beats
      const hookK = isHook ? (t < tl.drop ? 0 : cl((t - tl.drop) / (2 * tl.beat))) : 1;
      L = 1;
      scan = hookK;
      silL = 0.035;
      haloK = 2.4 - 1.4 * hookK;
      shadow = 0.1 + 0.15 * hookK;
    } else {
      // hook: an eclipse silhouette until the drop (exposure 0.006, a black shape; spec said 0.08, which read as a grey,
      // i.e. black-colourway, bag), full rim on the sun side only (shadow side 0.1), then lit over 0.5 s
      const hookK = isHook ? (t < tl.drop ? 0 : cl((t - tl.drop) / 0.5)) : 1;
      L = 0.006 + 0.994 * hookK;
      haloK = 1.8 - 0.8 * hookK; // the rim carries the eclipse shape pre-drop
      shadow = 0.1 + 0.15 * hookK;
    }
    L *= 1 - lensK;
    haloK *= (1 - lensK) * op;
    const hPx = sh.kind === "cut" ? sh.box.h / pxW(X.d, ps.fov) : 0;
    // zip lens (wire_globe): from +1 beat, zoom 1 -> lens[2] over 0.4 s
    const lens: [number, number, number] | undefined = ss.s.lens ? [ss.s.lens[0], ss.s.lens[1], 1 + (ss.s.lens[2] - 1) * outCubic(cl((stt - tl.beat) / 0.4))] : undefined;
    return (
      <group key={st.i}>
        <group position={X.P} rotation={[X.pitch, X.yaw, 0]}>
          <group scale={lensScale} rotation={[0, 0, lensRot]}>
            {sh.kind === "cut" ? (
              <Hero sh={sh} tex={ts.tex} L={L} haloK={haloK} shadow={shadow} hPx={hPx * lensScale} pal={pal} q={v.quality} op={op * lensOp} haloLuma={v.haloLuma ?? 0} scan={scan} silL={silL} lens={lens} />
            ) : (
              // pane yaw (variant.pane.yaw): an extra in-world turn that follows the orbit, so the card reads as an object
              <group position={[0, -PANE_DROP, 0]} rotation={[0, -(v.pane?.yaw ?? 0) * DEG * Math.max(-1, Math.min(1, X.az / (20 * DEG))), 0]}>
                <Pane photo={sh.photo} tex={ts.tex[sh.photo.src]} w={sh.w} h={sh.h} d={X.d} fov={ps.fov} light={pal.light} op={lensOp * op} L={1 - lensK} glass={v.pane} />
              </group>
            )}
            {/* in-plane HUD rides with the product (shrinks into a gx_lens cut with it) */}
            {st.main && v.hud === "dimension_lines" && sh.kind === "cut" && ss.s.dims ? <DimLines w={sh.box.w} h={sh.box.h} tt={stt} t0={hudT0(p, tl, st.i)} beat={tl.beat} len={ss.len} color={pal.accent} /> : <></>}
            {st.main && v.hud === "dimension_lines" && sh.kind === "cut" && ss.s.protractor ? <Protractor R={Math.max(sh.box.w, sh.box.h) / 2 + 0.25} tt={stt} t0={hudT0(p, tl, st.i)} len={ss.len} color={pal.accent} /> : <></>}
          </group>
        </group>
        {st.main && v.hud === "dimension_lines" && sh.kind === "cut" && ss.s.scanRing ? <ScanRing P={X.P} R={sh.box.w / 2 + 0.22} h={sh.box.h} ps={ps} tt={stt} t0={hudT0(p, tl, st.i)} len={ss.len} color={pal.accent} /> : <></>}
        {st.main && ss.s.hud && v.hud === "orbit_ticks" ? <OrbitRing P={X.P} ps={ps} tt={stt} beat={tl.beat} len={ss.len} color={pal.mid} /> : <></>}
        {st.main && ss.s.hud && v.hud === "wire_globe" ? <WireGlobe P={X.P} tt={stt} t0={hudT0(p, tl, st.i)} len={ss.len} color={pal.accent} lay={lay} op={portal ? 1 - THREE.MathUtils.smoothstep(portal.k, -0.4, -0.3) : 1} /> : <></>}
      </group>
    );
  };

  return (
    <>
      <Rig ps={ps} />
      <Sky p={p} tex={skyTex} cam={ps.pos} t={t} frame={frame} lay={lay} bh={bh} />
      <Stars p={p} cam={ps.pos} t={t} focus={d} prodNdc={pr.ndc} prodDepth={d} lay={lay} />
      {v.world === "planet_rings" ? <PlanetRings p={p} ps={ps} t={t} drop={tl.drop} /> : <></>}
      {v.world === "aurora_limb" ? <AuroraLimb p={p} ps={ps} t={t} k={t < tl.drop ? 0.45 : 0.45 + 0.55 * revealK} dist={d} lay={lay} frame={frame} /> : <></>}
      {bh ? <Singularity p={p} ps={ps} bh={bh} t={t} lay={lay} /> : <></>}
      <Scrim3D lay={lay} pal={pal} kind={sc.s.kind} />
      {list.map(product)}
      {portal ? <PortalRing z={portalZ(portal.j)} k={portal.k} s={portal.s} mat={portalMat} accent={pal.accent} /> : <></>}
      {clock.sig && v.signature === "gx_eclipse" ? <Eclipse ps={ps} k={clock.sig.k} n={clock.sig.n} pal={pal} /> : <></>}
      <Post v={v} ca={clock.ca} />
    </>
  );
};

// ---------------------------------------------------------------- overlay layouts (1080x1920; text in y 340..1440, x 140..940)
// topTop..topBottom: the display band (bottom-anchored); line1 / line2: title + sub when a big word holds the top band;
// sub1: a single sub line; calm*/scrim*: the bands the sky dims under (px, smooth edges)
const LAYOUTS = {
  crown: { subAlign: "center", align: "center", x0: 140, maxW: 800, kicker: 350, topTop: 400, topBottom: 560, titleSize: 96, bigSize: 170, line1: 1268, line2: 1338, sub1: 1300, swatchY: 1395, calmT: [300, 380, 600, 680], calmB: [1160, 1270, 1440, 1520], scrimT: [300, 380, 560, 620], scrimB: [1160, 1250, 1440, 1520], scrimA: [0.55, 0.6] },
  rail: { subAlign: "left", align: "left", x0: 140, maxW: 680, kicker: 350, topTop: 390, topBottom: 530, titleSize: 64, bigSize: 140, line1: 1238, line2: 1310, sub1: 545, swatchY: 1395, calmT: [300, 360, 600, 660], calmB: [1180, 1250, 1440, 1520], scrimT: [300, 360, 590, 650], scrimB: [1180, 1250, 1440, 1520], scrimA: [0.55, 0.74] },
  stack: { subAlign: "center", align: "center", x0: 140, maxW: 800, kicker: null, topTop: 360, topBottom: 560, titleSize: 52, bigSize: 180, line1: 1290, line2: 1360, sub1: 1360, swatchY: 1395, calmT: [300, 360, 580, 640], calmB: [1220, 1280, 1420, 1500], scrimT: [300, 360, 560, 620], scrimB: [1220, 1280, 1420, 1500], scrimA: [0.55, 0.6] },
  low: { subAlign: "center", align: "center", x0: 140, maxW: 800, kicker: 360, topTop: 360, topBottom: 400, titleSize: 60, bigSize: 140, line1: 1190, line2: 1280, sub1: 1280, swatchY: 1385, calmT: [320, 350, 410, 440], calmB: [1120, 1180, 1430, 1500], scrimT: [320, 350, 410, 440], scrimB: [1120, 1180, 1430, 1500], scrimA: [0.45, 0.6] },
  split: { subAlign: "right", align: "left", x0: 140, maxW: 800, kicker: null, topTop: 380, topBottom: 540, titleSize: 76, bigSize: 150, line1: 1238, line2: 1300, sub1: 1300, swatchY: 1395, calmT: [320, 380, 560, 620], calmB: [1200, 1290, 1360, 1440], scrimT: [320, 380, 560, 620], scrimB: [1200, 1290, 1360, 1440], scrimA: [0.55, 0.6] },
} as const;

type G = { p: GalaxyProps; tl: Tl; f: Fonts; clock: Clock; ts: TexSet };
const GCtx = React.createContext<G | null>(null);
const useG = () => React.useContext(GCtx)!;
const shadow = "0 2px 14px rgba(0,0,0,.7)";

// text-motion registers (one per video, no bounce); t = seconds since this line starts
type Role = "title" | "sub";
const motionOf = (reg: GxVariant["text"], role: Role, t: number, lsStart: number) => {
  const ls = role === "title" ? 0.12 : 0;
  if (t < 0) return { wrap: { opacity: 0 } as CSS, ls, shown: 0, caret: 0, clip: 0 };
  switch (reg) {
    case "track": {
      if (role === "sub") {
        const k = outCubic(cl(t / 0.4));
        return { wrap: { opacity: k, transform: `translateY(${16 * (1 - k)}px)` } as CSS, ls, shown: 1e9, caret: 0, clip: 1 };
      }
      const k = outExpo(cl(t / 0.6));
      return { wrap: { opacity: cl(t / 0.3), filter: k < 1 ? `blur(${12 * (1 - k)}px)` : undefined } as CSS, ls: lsStart + (0.12 - lsStart) * k, shown: 1e9, caret: 0, clip: 1 };
    }
    case "wipe": {
      const k = outCubic(cl(t / (role === "title" ? 0.35 : 0.25)));
      return { wrap: { clipPath: `inset(-.4em ${100 - 100 * k}% -.4em -.2em)` } as CSS, ls, shown: 1e9, caret: role === "title" && k < 1 ? 1 : 0, clip: k };
    }
    case "focus": {
      const k = outCubic(cl(t / 0.5));
      return { wrap: { opacity: k, filter: k < 1 ? `blur(${(role === "title" ? 16 : 8) * (1 - k)}px)` : undefined, transform: role === "title" ? `scale(${1.04 - 0.04 * k})` : undefined } as CSS, ls, shown: 1e9, caret: 0, clip: 1 };
    }
    case "type": {
      if (role === "sub") return { wrap: { opacity: cl(t / 0.3) } as CSS, ls, shown: 1e9, caret: 0, clip: 1 };
      return { wrap: {} as CSS, ls, shown: Math.floor(t / 0.022) + 1, caret: 1, clip: 1 };
    }
    case "rise":
      return { wrap: {} as CSS, ls, shown: 1e9, caret: 0, clip: 1 };
  }
};

// One line (or two) of text in the video's register. Positioned by top or bottom; centred or left per layout.
const Txt: React.FC<{ text: string; t: number; role: Role; font: string; weight: number; size: number; top?: number; bottom?: number; maxW?: number; color?: string; metal?: string; ls?: number; style?: CSS; align?: "center" | "left" | "right" }> = ({
  text,
  t,
  role,
  font,
  weight,
  size,
  top,
  bottom,
  maxW,
  color,
  metal,
  ls: lsFixed,
  style,
  align,
}) => {
  const { p } = useG();
  const v = p.variant;
  const lay = LAYOUTS[v.layout];
  const A = align ?? lay.align;
  // lines in the bottom band (top >= 900) stay clear of the right phone-UI zone (x > 940) with room for the shadow
  const low = (top ?? 0) >= 900;
  const mw = low && A === "center" ? Math.min(maxW ?? lay.maxW, 740) : low ? Math.min(maxW ?? lay.maxW, 760) : (maxW ?? lay.maxW);
  const finalLs = lsFixed ?? (role === "title" ? 0.12 : 0);
  // centred lines carry a paddingLeft of ls em (trailing tracking compensation): fit the padded box, not the glyphs
  const padK = A === "center" ? finalLs : 0;
  let fs = Math.min(size, (mw * size) / (textW(text, font, weight, size, finalLs) + padK * size));
  let wrap = false;
  // rail (V2): a display title that would shrink below 70 % of its size goes to 2 balanced lines instead (<= 2 always)
  let lines: string[] | null = null;
  if (v.layout === "rail" && role === "title" && !metal && fs < 0.7 * size && text.includes(" ")) {
    const words = text.split(" ");
    let bw = Infinity;
    for (let k = 1; k < words.length; k++) {
      const ls2 = [words.slice(0, k).join(" "), words.slice(k).join(" ")];
      const w2 = Math.max(...ls2.map((x) => textW(x, font, weight, size, finalLs)));
      if (w2 < bw) [bw, lines] = [w2, ls2];
    }
    fs = Math.min(size, (mw * size) / bw);
  }
  if (fs < 30) {
    fs = 30;
    wrap = true; // two lines at 30 px
  }
  const g = graphemes(text);
  // track starts wide (.6em) but never wider than ~1000 px (the band width in the bottom band)
  const w0 = textW(text, font, weight, fs);
  const cap = low ? mw : 1000;
  const lsStart = Math.max(finalLs, Math.min(0.6, (cap - w0) / (fs * Math.max(1, g.length - 1) + (A === "center" ? fs : 0))));
  const m = motionOf(v.text, role, t, lsStart);
  const ls = lsFixed ?? m.ls;
  const pal = v.palette;
  const box: CSS = {
    position: "absolute",
    left: A === "right" ? undefined : A === "center" ? 0 : lay.x0,
    right: A === "right" ? 150 : A === "center" ? 0 : undefined,
    width: A === "left" ? mw : undefined,
    top,
    bottom: bottom !== undefined ? 1920 - bottom : undefined,
    textAlign: A,
    ...style,
  };
  const face: CSS = {
    fontFamily: font,
    fontWeight: weight,
    fontSize: fs,
    lineHeight: wrap ? 1.2 : 1.12,
    letterSpacing: `${ls}em`,
    paddingLeft: A === "center" ? `${ls}em` : undefined,
    whiteSpace: wrap ? "normal" : "nowrap",
    maxWidth: wrap ? mw : undefined,
    color: color ?? pal.light,
    textShadow: metal ? undefined : shadow,
    display: "inline-block",
  };
  let body: React.ReactNode;
  if (metal) body = <MetalWord text={text} size={fs} font={font} weight={weight} metal={metal} ls={ls} t={t} />;
  else if (v.text === "rise") {
    const stg = role === "title" ? 0.02 : 0.015;
    body = (
      <span style={{ display: "inline-block", overflow: "hidden", paddingTop: ".32em", marginTop: "-.32em", paddingBottom: ".12em", marginBottom: "-.12em" }}>
        {g.map((ch, i) => {
          const k = outExpo(cl((t - i * stg) / 0.3));
          return (
            <span key={i} style={{ display: "inline-block", whiteSpace: "pre", transform: `translateY(${0.6 * (1 - k)}em)`, opacity: t < i * stg ? 0 : 1 }}>
              {ch}
            </span>
          );
        })}
      </span>
    );
  } else if (v.text === "type" && role === "title") {
    const shown = Math.min(g.length, m.shown);
    const blinkOff = t > g.length * 0.022 + 0.3;
    // the caret rides right after the last typed grapheme; zero-width so the (already laid out) line never shifts
    const caret = (
      <span style={{ position: "relative", display: "inline-block", width: 0, height: "1em" }}>
        <span style={{ position: "absolute", left: ".06em", top: ".18em", width: ".6em", height: ".9em", background: pal.accent, opacity: Math.floor(t * 4) % 2 === 0 || shown < g.length ? 1 : 0 }} />
      </span>
    );
    body = (
      <span>
        {g.map((ch, i) => (
          <React.Fragment key={i}>
            <span style={{ opacity: i < shown ? 1 : 0, whiteSpace: "pre" }}>{ch}</span>
            {i === shown - 1 && !blinkOff ? caret : null}
          </React.Fragment>
        ))}
      </span>
    );
  } else if (lines) {
    body = (
      <>
        {lines[0]}
        <br />
        {lines[1]}
      </>
    );
  } else body = text;
  return (
    <div style={box}>
      <div style={{ ...face, ...m.wrap, position: "relative" }}>
        {body}
        {m.caret ? <span style={{ position: "absolute", top: "8%", bottom: "8%", left: `${100 * m.clip}%`, width: 2, background: pal.accent, opacity: 1 - m.clip }} /> : null}
      </div>
    </div>
  );
};

// MetalWord (copied from Showroom.tsx:194-227 ChromeWord, galaxy): dark stack for depth, metal gradient face, sweep.
// Every clipped layer is padded .32em on top so Vietnamese stacked marks are never cut.
const MetalWord: React.FC<{ text: string; size: number; t: number; font: string; weight?: number; metal: string; sweepAt?: number; ls?: number; depth?: number }> = ({
  text,
  size,
  t,
  font,
  weight = 400,
  metal,
  sweepAt = 0.35,
  ls = 0,
  depth = 10,
}) => {
  const sweep = iv(t, [sweepAt, sweepAt + 0.9], [-30, 130], Easing.inOut(Easing.cubic));
  const sh = Array.from({ length: depth }, (_, k) => `0 ${((k + 1) * size) / 120}px 0 rgb(${14 + k},${12 + k},${10 + k})`).join(",");
  const base: CSS = { fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.1, letterSpacing: `${ls}em`, whiteSpace: "nowrap", paddingTop: ".32em", marginTop: "-.32em" };
  const clip: CSS = { ...base, position: "absolute", inset: 0, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" };
  return (
    <span style={{ position: "relative", display: "inline-block" }}>
      <span style={{ ...base, display: "block", color: "#15120e", textShadow: `${sh}, 0 ${size / 6}px ${size / 3}px rgba(0,0,0,.75)` }}>{text}</span>
      <span style={{ ...clip, backgroundImage: metal }}>{text}</span>
      <span style={{ ...clip, backgroundImage: `linear-gradient(105deg, transparent ${sweep - 14}%, rgba(255,255,255,.9) ${sweep}%, transparent ${sweep + 14}%)`, mixBlendMode: "screen" }}>{text}</span>
    </span>
  );
};

// chamfered plate (copied from Impact.tsx:605-615, galaxy)
const chamfer = (c: number) => `polygon(${c}px 0, calc(100% - ${c}px) 0, 100% ${c}px, 100% calc(100% - ${c}px), calc(100% - ${c}px) 100%, ${c}px 100%, 0 calc(100% - ${c}px), 0 ${c}px)`;
const Plate: React.FC<{ accent: string; fill: string; c?: number; children: React.ReactNode; style?: CSS }> = ({ accent, fill, c = 14, children, style }) => (
  <div style={{ display: "inline-block", clipPath: chamfer(c), background: accent, padding: 2, ...style }}>
    <div style={{ clipPath: chamfer(c - 1), background: fill }}>{children}</div>
  </div>
);

const Kicker: React.FC<{ text: string; t: number }> = ({ text, t }) => {
  const { p, f } = useG();
  const lay = LAYOUTS[p.variant.layout];
  if (lay.kicker === null) {
    // split: no kicker row above the title; the brand sits as a mono data line at the bottom right
    if (p.variant.layout !== "split") return null;
    return <Txt text={text} t={t - 0.3} role="sub" font={f.mono} weight={400} size={34} top={lay.sub1} ls={0.3} color={p.variant.palette.mid} align="right" />;
  }
  return <Txt text={text} t={t} role="sub" font={f.mono} weight={400} size={30} top={lay.kicker} ls={0.3} color={p.variant.palette.mid} />;
};

// the display band: a title (display font) or a big word (metal), bottom-anchored
const Top: React.FC<{ text: string; t: number; big?: boolean; size?: number }> = ({ text, t, big, size }) => {
  const { p, f } = useG();
  const v = p.variant;
  const lay = LAYOUTS[v.layout];
  const w = big ? (/\d/.test(text) ? (v.type.numeralWeight ?? v.type.displayWeight) : v.type.displayWeight) : 400;
  return <Txt text={text} t={t} role="title" font={f.display} weight={w} size={size ?? (big ? lay.bigSize : lay.titleSize)} bottom={lay.topBottom} metal={big ? v.type.metal : undefined} />;
};

// ---------------------------------------------------------------- scene overlays
const SceneOverlay: React.FC<{ sc: TlScene; lead: number }> = ({ sc, lead }) => {
  const g = useG();
  const { p, f, tl } = g;
  const t = useT(lead);
  const b = tl.beat;
  const s = sc.s;
  const lay = LAYOUTS[p.variant.layout];
  const pal = p.variant.palette;
  const tm = s.timing ?? {};
  const hk = (key: string, def: number) => t - Math.max(0, (tm[key] ?? def) * b - 0.25); // hook: readable at its beat
  switch (s.kind) {
    case "hook":
      return (
        <AbsoluteFill>
          {s.kicker ? <Kicker text={s.kicker} t={hk("kicker", 0.5)} /> : null}
          {s.title ? <Top text={s.title} t={hk("title", 0.5)} /> : null}
          {s.big ? <Top text={s.big} t={hk("big", 0.5)} big /> : null}
          {s.line ? <Txt text={s.line} t={hk("line", 3.5)} role="sub" font={f.text} weight={400} size={40} top={lay.sub1} align={lay.subAlign} /> : null}
        </AbsoluteFill>
      );
    case "hero":
      return (
        <AbsoluteFill>
          {s.kicker ? <Kicker text={s.kicker} t={t} /> : null}
          {s.title ? <Top text={s.title} t={t - 0.08} size={lay.titleSize * 1.25} /> : null}
          {s.tagline ? <Txt text={s.tagline} t={t - b} role="sub" font={f.text} weight={400} size={36} top={lay.sub1} align={lay.subAlign} /> : null}
          {p.variant.layout === "rail" && p.colors.length > 1 ? <SwatchRail sc={sc} t={t - b} /> : null}
        </AbsoluteFill>
      );
    case "feature":
    case "colors":
      return (
        <AbsoluteFill>
          {s.kicker ? <Kicker text={s.kicker} t={t} /> : null}
          {s.big ? <Top text={s.big} t={t} big /> : s.title ? <Top text={s.title} t={t} /> : null}
          {s.big && s.title ? <Txt text={s.title} t={t - 0.12} role="title" font={f.display} weight={400} size={52} top={lay.line1} /> : null}
          {s.sub ? <Txt text={s.sub} t={t - b} role="sub" font={f.text} weight={400} size={34} top={s.big && s.title ? lay.line2 : lay.sub1} color={rgba(pal.light, 0.86)} align={lay.subAlign} /> : null}
          {s.chips ? <Chips sc={sc} t={t} /> : null}
          {s.dims ? <DimLabels sc={sc} t={t} /> : null}
          {s.weight ? <WeightCounter sc={sc} t={t} /> : null}
          {s.callouts ? <Callouts sc={sc} t={t} /> : null}
          {s.lens ? <LensRing sc={sc} t={t} /> : null}
          {s.kind === "colors" ? <Swatches sc={sc} t={t} /> : null}
        </AbsoluteFill>
      );
    case "life": {
      const sl = s.photos?.length ? slotOf(s.photos, Math.max(0, t), b) : null;
      const label = sl?.cur.label ?? s.title;
      return <AbsoluteFill>{label ? <Top key={label} text={label} t={t - (sl ? (sl.cur.at ?? 0) * b : 0)} size={52} /> : null}</AbsoluteFill>;
    }
    case "price":
      return <PriceOverlay sc={sc} t={t} />;
    case "cta":
      return <CtaOverlay sc={sc} t={t} />;
  }
};

// chips (orbit_ticks): 2x2 plates at y 1270 / 1350, one per beat from b1, each with a 1 px leader to a ring point
const Chips: React.FC<{ sc: TlScene; t: number }> = ({ sc, t }) => {
  const { p, f, tl, clock } = useG();
  const pal = p.variant.palette;
  const chips = sc.s.chips ?? [];
  const P = station(sc.idx).add(V(0, floatY(clock.t, tl.beat), 0));
  const angs = [-150, -30, -120, -60].map((a) => a * DEG - ORBIT.spin * clock.tt);
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {chips.map((_, i) => {
          const k = t - (i + 1) * tl.beat;
          if (k < 0 || clock.i !== sc.idx) return null;
          const col = i % 2;
          const row = Math.floor(i / 2);
          const cx = col === 0 ? 335 : 745;
          const cy = row === 0 ? 1240 : 1320;
          const pt = project(clock.pose, orbitPoint(P, clock.tt, angs[i]));
          const len = cl(k / 0.25);
          return <line key={i} x1={cx} y1={cy} x2={cx + (pt.x - cx) * len} y2={cy + (pt.y - cy) * len} stroke={rgba(pal.mid, 0.6)} strokeWidth={1} />;
        })}
      </svg>
      {chips.map((c, i) => {
        const k = t - (i + 1) * tl.beat;
        const a = outCubic(cl(k / 0.3));
        const col = i % 2;
        const row = Math.floor(i / 2);
        return (
          <div key={c} style={{ position: "absolute", top: row === 0 ? 1240 : 1320, left: col === 0 ? 140 : 550, width: 390, display: "flex", justifyContent: "center", opacity: a, transform: `translateY(${12 * (1 - a)}px)` }}>
            <Plate accent={rgba(pal.mid, 0.7)} fill={rgba(p.variant.palette.void, 0.82)} c={10}>
              <div style={{ padding: "10px 20px 12px", fontFamily: f.text, fontWeight: 400, fontSize: fitSize(c, f.text, 400, 28, 330), color: pal.light, whiteSpace: "nowrap" }}>{c}</div>
            </Plate>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// projected HUD point (station-local x, y on the product plane) -> frame px, with the canvas' CSS roll applied
const hudPx = (clock: Clock, P: THREE.Vector3, x: number, y: number) => {
  const pt = project(clock.pose, P.clone().add(V(x, y, 0.02)));
  const r = clock.pose.roll * DEG;
  if (!r) return pt;
  const rs = Math.cos(Math.abs(r)) + 1.778 * Math.sin(Math.abs(r));
  const cy = 960 - clock.pose.shift;
  const dx = pt.x - 540;
  const dy = pt.y - cy;
  return { ...pt, x: 540 + rs * (dx * Math.cos(r) - dy * Math.sin(r)), y: cy + rs * (dx * Math.sin(r) + dy * Math.cos(r)) };
};
// dimension_lines labels (mono, HTML): height to the left of its line (right edge <= 300), width under its line
// (~y 1262), depth right of its line's start (~y 640, clear of the title); each fades in as its line finishes
const DimLabels: React.FC<{ sc: TlScene; t: number }> = ({ sc, t }) => {
  const { p, f, tl, clock, ts } = useG();
  if (clock.i !== sc.idx || !sc.s.dims) return null;
  const sh = shotOf(p, tl, sc.idx, clock.tt, ts.tex);
  if (sh.kind !== "cut") return null;
  const pal = p.variant.palette;
  const P = station(sc.idx).add(V(0, floatY(clock.t, tl.beat), 0));
  const g = dimGeom(sh.box.w, sh.box.h);
  const f0 = hudFade(clock.tt, sc.len);
  const hm = hudPx(clock, P, g.height[0].x, g.height[0].y + 0.22 * (g.height[1].y - g.height[0].y));
  const we = hudPx(clock, P, g.width[1].x, g.width[1].y);
  const de = hudPx(clock, P, g.depth[0].x, g.depth[0].y);
  const lab: CSS = { position: "absolute", fontFamily: f.mono, fontWeight: 400, fontSize: 30, lineHeight: 1, letterSpacing: "0.04em", color: pal.accent, textShadow: shadow, whiteSpace: "nowrap" };
  const t0 = hudT0(p, tl, sc.idx);
  const k = (j: number) => outCubic(cl((t - t0 - j * tl.beat - 0.35) / 0.3)) * f0;
  const [hl, wl, dl] = sc.s.dims;
  return (
    <AbsoluteFill>
      <div style={{ ...lab, right: 1080 - Math.min(300, hm.x - 16), top: Math.min(1400, Math.max(360, hm.y - 15)), opacity: k(0) }}>{hl}</div>
      <div style={{ ...lab, left: Math.min(we.x + 16, 930 - textW(wl, f.mono, 400, 30, 0.04)), top: Math.min(1250, Math.max(1180, we.y - 15)), opacity: k(1) }}>{wl}</div>
      <div style={{ ...lab, left: Math.min(de.x + 14, 930 - textW(dl, f.mono, 400, 30, 0.04)), top: Math.min(680, Math.max(600, de.y - 15)), opacity: k(2) }}>{dl}</div>
    </AbsoluteFill>
  );
};
// wire_globe callouts (V2): an accent dot on the projected anchor, a 2 px leader drawn on over 0.25 s, then a dark
// chamfered plate (text font 30) - right plates end at x 920, left ones start at x 160; a plate that would cover its
// own anchor moves 90 px down (lower half) or up; labels keep >= 70 px apart, y in 360..1420
// in a gx_portal flight the overlays keep the scene's own camera (they fade out with the A product)
const overlayPose = (p: GalaxyProps, tl: Tl, clock: Clock, i: number) =>
  clock.sig && p.variant.signature === "gx_portal" ? { ps: scenePose(p, tl, i, clock.tt), fade: clock.sig.k < 0 ? portalFadeA(clock.sig.k) : 0 } : { ps: clock.pose, fade: 1 };
const Callouts: React.FC<{ sc: TlScene; t: number }> = ({ sc, t }) => {
  const { p, f, tl, clock, ts } = useG();
  if (clock.i !== sc.idx || !sc.s.callouts) return null;
  const sh = shotOf(p, tl, sc.idx, clock.tt, ts.tex);
  if (sh.kind !== "cut") return null;
  const pal = p.variant.palette;
  const op = overlayPose(p, tl, clock, sc.idx);
  if (op.fade <= 0) return null;
  const X = stationXform(tl, sc.idx, op.ps, clock.t);
  const W = sh.box.h * sh.b.aspect;
  const fade = hudFade(clock.tt, sc.len) * op.fade;
  const placed: number[] = [];
  const items = sc.s.callouts.map((c) => {
    const a = project(op.ps, onProduct(X, (c.at[0] - 0.5) * W, (0.5 - c.at[1]) * sh.box.h));
    const fs = 30;
    const w = textW(c.label, f.text, 400, fs) + 44;
    const hgt = 56;
    const x0 = c.side === "right" ? 920 - w : 160;
    let y = a.y;
    if (a.x > x0 - 24 && a.x < x0 + w + 24) y += c.at[1] > 0.5 ? 90 : -90;
    y = Math.min(1420 - hgt / 2, Math.max(360 + hgt / 2, y));
    const lo = 360 + hgt / 2;
    const hi = 1420 - hgt / 2;
    for (const q of placed) if (Math.abs(q - y) < 70) y = q + (y >= q ? 70 : -70);
    // pushed out of the band: go to the other side of the label it clashed with
    if (y > hi || y < lo) {
      y = Math.min(hi, Math.max(lo, y));
      for (const q of placed) if (Math.abs(q - y) < 70) y = q + (y >= q ? -70 : 70);
    }
    placed.push(y);
    // leader: anchor -> nearest point of the plate
    const lx = Math.min(x0 + w, Math.max(x0, a.x));
    const ly = Math.min(y + hgt / 2, Math.max(y - hgt / 2, a.y));
    return { c, a, x0, y, w, hgt, lx, ly, fs };
  });
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        {items.map(({ c, a, lx, ly }, k) => {
          const e = t - c.beat * tl.beat;
          if (e < 0) return null;
          const dl = outCubic(cl(e / 0.25));
          return (
            <g key={k} opacity={fade}>
              <circle cx={a.x} cy={a.y} r={7 * outCubic(cl(e / 0.15))} fill={pal.accent} />
              <circle cx={a.x} cy={a.y} r={14} fill="none" stroke={rgba(pal.accent, 0.5)} strokeWidth={2} opacity={cl(e / 0.15)} />
              <line x1={a.x} y1={a.y} x2={a.x + (lx - a.x) * dl} y2={a.y + (ly - a.y) * dl} stroke={rgba(pal.accent, 0.6)} strokeWidth={2} />
            </g>
          );
        })}
      </svg>
      {items.map(({ c, x0, y, w, hgt, fs }, k) => {
        const e = t - c.beat * tl.beat - 0.18;
        const k2 = outCubic(cl(e / 0.25));
        return (
          <div key={k} style={{ position: "absolute", left: x0, top: y - hgt / 2, width: w, opacity: k2 * fade, clipPath: `inset(-4px ${c.side === "right" ? 0 : 100 * (1 - k2)}% -4px ${c.side === "right" ? 100 * (1 - k2) : 0}%)` }}>
            <Plate accent={rgba(pal.accent, 0.55)} fill={rgba(pal.void, 0.82)} c={10}>
              <div style={{ height: hgt - 4, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: f.text, fontWeight: 400, fontSize: fs, color: pal.light, whiteSpace: "nowrap" }}>{c.label}</div>
            </Plate>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
// zip lens ring (V2): a 3 px titanium circle on the magnified disc, drawn on with the zoom from +1 beat
const LensRing: React.FC<{ sc: TlScene; t: number }> = ({ sc, t }) => {
  const { p, tl, clock, ts } = useG();
  if (clock.i !== sc.idx || !sc.s.lens) return null;
  const sh = shotOf(p, tl, sc.idx, clock.tt, ts.tex);
  if (sh.kind !== "cut") return null;
  const [lu, lv] = sc.s.lens;
  const op = overlayPose(p, tl, clock, sc.idx);
  if (op.fade <= 0) return null;
  const X = stationXform(tl, sc.idx, op.ps, clock.t);
  // the shader's lens disc is r .18 of the box height (smoothstep .16 .. .2), centred on (u, v) of the box
  const cx = (lu - 0.5) * sh.box.w;
  const cy = (0.5 - lv) * sh.box.h;
  const c = project(op.ps, onProduct(X, cx, cy));
  const e = project(op.ps, onProduct(X, cx + 0.18 * sh.box.h, cy));
  const R = Math.hypot(e.x - c.x, e.y - c.y);
  const k = outCubic(cl((t - tl.beat) / 0.4));
  const fade = hudFade(clock.tt, sc.len) * op.fade;
  if (k <= 0) return null;
  const C = 2 * Math.PI * R;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0, overflow: "visible", opacity: fade }}>
      <circle cx={c.x} cy={c.y} r={R} fill="none" stroke={p.variant.palette.mid} strokeWidth={3} strokeDasharray={`${C * k} ${C}`} transform={`rotate(-90 ${c.x} ${c.y})`} />
    </svg>
  );
};
// rail hero: the colourways as a swatch rail under the title ("Brown · Blue"), the shown one ringed
const SwatchRail: React.FC<{ sc: TlScene; t: number }> = ({ sc, t }) => {
  const { p, f } = useG();
  const pal = p.variant.palette;
  const cur = sc.s.show?.[0]?.color;
  const k = outCubic(cl(t / 0.35));
  return (
    <div style={{ position: "absolute", top: LAYOUTS.rail.sub1, left: 140, display: "flex", alignItems: "center", gap: 14, fontFamily: f.text, fontWeight: 400, fontSize: 34, lineHeight: 1.2, color: rgba(pal.light, 0.86), textShadow: shadow, clipPath: `inset(-12px ${100 - 100 * k}% -12px -12px)`, whiteSpace: "nowrap" }}>
      {p.colors.map((c, i) => (
        <React.Fragment key={c.label}>
          {i > 0 ? <span style={{ margin: "0 4px" }}>·</span> : null}
          <span style={{ width: 26, height: 26, borderRadius: 13, background: c.hex, boxShadow: c.label === cur ? `0 0 0 3px ${pal.void}, 0 0 0 5px ${c.accent}` : `0 0 0 1.5px ${rgba(pal.light, 0.35)}` }} />
          <span>{c.label}</span>
        </React.Fragment>
      ))}
    </div>
  );
};
// weight counter (mono): 0 -> value over 2 beats from +0.25 beat, bottom left (diagonal to the right-aligned sub)
const WeightCounter: React.FC<{ sc: TlScene; t: number }> = ({ sc, t }) => {
  const { p, f, tl } = useG();
  const w = sc.s.weight!;
  const pal = p.variant.palette;
  const k = cl((t - 0.25 * tl.beat) / (2 * tl.beat));
  const n = Math.round(w.value * outCubic(k));
  return (
    <div style={{ position: "absolute", left: 140, top: 1212, fontFamily: f.mono, fontWeight: 400, fontSize: 44, lineHeight: 1, letterSpacing: "0.04em", color: pal.accent, textShadow: shadow, opacity: cl((t - 0.25 * tl.beat) / 0.25), whiteSpace: "nowrap" }}>
      {n}
      <span style={{ fontSize: 30, marginLeft: 8, color: pal.light }}>{w.unit}</span>
    </div>
  );
};

const Swatches: React.FC<{ sc: TlScene; t: number }> = ({ sc, t }) => {
  const { p, tl } = useG();
  const lay = LAYOUTS[p.variant.layout];
  const show = sc.s.show ?? [];
  const labels = [...new Set(show.map((x) => x.color))];
  // the ring flips when the sweep band crosses x 540 (sweep start + 0.25 s, the shimmer peak), not when it starts
  const cur = slotOf(show, Math.max(0, t - 0.25), tl.beat).cur.color;
  return (
    <div style={{ position: "absolute", top: lay.swatchY - 20, left: 140, width: 800, display: "flex", justifyContent: "center", gap: 26, opacity: cl(t / 0.3) }}>
      {labels.map((l) => {
        const c = p.colors.find((x) => x.label === l)!;
        const on = l === cur;
        return <div key={l} style={{ width: 40, height: 40, borderRadius: 20, background: c.hex, boxShadow: on ? `0 0 0 3px ${p.variant.palette.void}, 0 0 0 6px ${c.accent}` : `0 0 0 1.5px ${rgba(p.variant.palette.light, 0.35)}, 0 2px 8px rgba(0,0,0,.6)` }} />;
      })}
    </div>
  );
};

const finalPrice = (p: GalaxyProps) => (p.prices?.length ? Math.min(...p.prices.map((x) => x.price)) : p.price) - p.voucher.off;

// price: 4 tiers (old price, one code plate, final price, note); the product sits above at y 476..925
const PriceOverlay: React.FC<{ sc: TlScene; t: number }> = ({ sc, t }) => {
  const { p, f, tl } = useG();
  const v = p.variant;
  const pal = v.palette;
  const b = tl.beat;
  const pb = sc.s.priceBeats ?? { old: 0.25, code: 1.5, glint: 2, strike: 3, final: 4 };
  const left = v.layout === "rail";
  const pa = left ? "left" : "center";
  const row: CSS = { position: "absolute", left: 140, width: 800, display: "flex", justifyContent: left ? "flex-start" : "center" };
  const old = p.prices?.length ? p.prices.map((x) => `${x.color} ${vnd(x.price)}`).join(" · ") : vnd(p.price);
  const oldK = outCubic(cl((t - pb.old * b) / 0.4));
  const strike = outCubic(cl((t - pb.strike * b) / 0.25));
  const code = outCubic(cl((t - pb.code * b) / 0.35));
  const glint = iv(t, [pb.glint * b, pb.glint * b + 0.6], [-30, 130]);
  const fin = finalPrice(p);
  const finText = p.prices?.length ? `CHỈ TỪ ${vnd(fin)}` : vnd(fin);
  const oldSize = fitSize(old, f.text, 400, 44, 800);
  return (
    <AbsoluteFill>
      <div style={{ ...row, top: 990, opacity: oldK * (1 - 0.35 * strike) }}>
        <span style={{ position: "relative", fontFamily: f.text, fontWeight: 400, fontSize: oldSize, lineHeight: 1.15, color: pal.light, textShadow: shadow, whiteSpace: "nowrap" }}>
          {old}
          <span style={{ position: "absolute", left: -6 * strike, top: "54%", height: 3, width: `calc(${strike * 100}% + ${12 * strike}px)`, opacity: strike > 0 ? 1 : 0, background: pal.accent, boxShadow: `0 0 10px ${pal.accent}` }} />
        </span>
      </div>
      <div style={{ ...row, top: 1070, opacity: code, transform: `translateY(${14 * (1 - code)}px)` }}>
        <Plate accent={pal.mid} fill={rgba(pal.void, 0.88)} c={14} style={{ maxWidth: 640 }}>
          <div style={{ position: "relative", padding: "10px 30px 12px", display: "flex", alignItems: "baseline", gap: 22, overflow: "hidden" }}>
            <span style={{ fontFamily: f.mono, fontWeight: 400, fontSize: 44, letterSpacing: "0.08em", color: pal.light }}>{p.voucher.code}</span>
            <span style={{ fontFamily: f.text, fontWeight: 800, fontSize: 36, color: pal.mid }}>−{vnd(p.voucher.off)}</span>
            <span style={{ position: "absolute", inset: 0, background: `linear-gradient(105deg, transparent ${glint - 12}%, rgba(255,250,235,.45) ${glint}%, transparent ${glint + 12}%)` }} />
          </div>
        </Plate>
      </div>
      <Txt text={finText} t={t - pb.final * b} role="title" font={f.display} weight={700} size={120} top={1185} metal={v.type.metal} ls={0.01} align={pa} />
      <Txt text={p.voucher.note} t={t - (pb.code + 0.5) * b} role="sub" font={f.text} weight={400} size={30} top={1350} color={rgba(pal.light, 0.8)} align={pa} />
    </AbsoluteFill>
  );
};

const CtaOverlay: React.FC<{ sc: TlScene; t: number }> = ({ sc, t }) => {
  const { p, f, tl } = useG();
  const v = p.variant;
  const pal = v.palette;
  const b = tl.beat;
  const fin = finalPrice(p);
  const line = `${p.prices?.length ? "Chỉ từ " : ""}${vnd(fin)} với mã ${p.voucher.code}`;
  // perks: one line at 32 px if it fits 740; otherwise split at the " · " that balances the two lines (never a browser wrap)
  const perks = p.perks.join(" · ");
  const perkLines = (() => {
    if (fitSize(perks, f.text, 400, 32, 740) >= 32 || p.perks.length < 2) return [perks];
    let best: string[] = [perks];
    let bw = Infinity;
    for (let k = 1; k < p.perks.length; k++) {
      const ls = [p.perks.slice(0, k).join(" · "), p.perks.slice(k).join(" · ")];
      const w = Math.max(...ls.map((x) => textW(x, f.text, 400, 32)));
      if (w < bw) [bw, best] = [w, ls];
    }
    return best;
  })();
  const ps = Math.max(30, Math.min(...perkLines.map((x) => fitSize(x, f.text, 400, 32, 740))));
  const pa = v.layout === "rail" ? "left" : "center";
  return (
    <AbsoluteFill>
      <Txt text={sc.s.title ?? `${p.brand} ${p.model}`} t={t} role="title" font={f.display} weight={400} size={64} bottom={480} align={pa} />
      <Txt text={line} t={t - 0.25} role="sub" font={f.text} weight={400} size={40} top={1000} align={pa} />
      <div style={{ position: "absolute", top: 1070, left: pa === "left" ? 140 : 170, width: 740, textAlign: pa, fontFamily: f.text, fontWeight: 400, fontSize: ps, lineHeight: 1.3, color: rgba(pal.light, 0.86), textShadow: shadow, opacity: outCubic(cl((t - 0.5) / 0.4)) }}>
        {perkLines.map((x, k) => (
          <div key={k} style={{ whiteSpace: "nowrap" }}>
            {x}
          </div>
        ))}
      </div>
      <Txt text={p.site} t={t - b} role="title" font={f.display} weight={v.type.displayWeight === 400 ? 700 : v.type.displayWeight} size={110} top={1240} metal={v.type.metal} ls={0.02} align={pa} />
    </AbsoluteFill>
  );
};

const Glyphs: React.FC = () => {
  const { p, f } = useG();
  const s = "Ẫ Ố Ữ Ặ Ỹ ₫";
  const w = p.variant.type.displayWeight;
  return (
    <div style={{ position: "absolute", top: 600, left: 140, width: 800, height: 160, display: "flex", flexDirection: "column", alignItems: "center", gap: 2, zIndex: 3 }}>
      <MetalWord text={s} size={52} t={9} font={f.display} weight={w === 400 ? 700 : w} metal={p.variant.type.metal} />
      <div style={{ fontFamily: f.text, fontWeight: 800, fontSize: 40, lineHeight: 1.1, color: "#fff" }}>{s}</div>
      <div style={{ fontFamily: f.mono, fontWeight: 400, fontSize: 36, lineHeight: 1.1, color: "#fff" }}>{s}</div>
    </div>
  );
};

// aperture bars (y 0..200 and 1450..1920 only), retract over 6 frames from the drop
const Bars: React.FC<{ t: number; drop: number; color: string }> = ({ t, drop, color }) => {
  const k = 1 - cl((t - drop) / (6 / 30));
  if (k <= 0) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 200 * k, background: color }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 470 * k, background: color }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- transitions (overlay layer; module top level, gx_ names only)
TRANSITIONS.gx_punch = (q) => ({ a: { opacity: q < 0.5 ? 1 : 0 }, b: { opacity: q < 0.5 ? 0 : 1, filter: `blur(${8 * cl(1 - (q - 0.5) * 4)}px)`, transform: `scale(${1 + 0.04 * cl(1 - (q - 0.5) * 4)})` } });
TRANSITIONS.gx_glide = (q) => ({ a: { opacity: 1 - cl(q * 2), transform: `translateX(${-70 * q}px)` }, b: { opacity: cl(q * 2 - 1), transform: `translateX(${70 * (1 - q)}px)` } });
for (const s of ["gx_eclipse", "gx_portal", "gx_wormhole", "gx_starzoom", "gx_lens"])
  TRANSITIONS[s] = (q) => ({ a: { opacity: 1 - cl(q * 2.2), filter: `blur(${10 * q}px)` }, b: { opacity: cl(q * 2.2 - 1.2), filter: `blur(${10 * (1 - q)}px)` } });
// gx_lens: the shrinking shadow's photon ring crosses the text bands until ~k +0.2 s, so text B fades in over
// k +0.10..+0.225 s (q .73..1; it must reach 1 at q = 1, where Scenes stops applying the transition)
TRANSITIONS.gx_lens = (q) => ({ a: { opacity: 1 - cl(q * 2.2), filter: `blur(${10 * q}px)` }, b: { opacity: cl(q * 3.7 - 2.7), filter: `blur(${10 * (1 - q)}px)` } });

// ---------------------------------------------------------------- sound (spec §E.3)
type RHit = Hit & { role: GxRole };
export const galaxySfx = (p: GalaxyProps, tl: Tl): Hit[] => {
  const kit = p.sfxKit;
  const b = tl.beat;
  const v = p.variant;
  const out: RHit[] = [];
  const h = (role: GxRole, at: number, extra: Partial<Hit> = {}) => out.push({ ...kit[role], at, ...extra, role });
  const longSkip = (role: GxRole) => {
    const k = kit[role];
    if (k.file === "mk_2917") return k.peak - 1.0;
    if (k.file === "mk_788") return k.peak - 0.3;
    return k.peak > 0.6 ? k.peak - 0.25 : 0;
  };
  const impactX = { dur: 3.0, skip: longSkip("impact") };
  const hitX = { dur: 1.2, skip: longSkip("hit") };
  const shimX = kit.shimmer.file === "mk_2589" ? { dur: 1.2 } : {};
  h("riser", tl.drop);
  h("impact", tl.drop, impactX);
  tl.scenes.forEach((sc, i) => {
    const n = tl.scenes[i + 1];
    if (!n) return;
    if (sc.tr === v.signature) h("whoosh", n.start, { dur: 1.5 });
    else if (sc.tr === "gx_punch") h("hit", n.start, hitX);
  });
  for (const sc of tl.scenes) {
    const s = sc.s;
    const st = sc.start;
    const t0 = hudT0(p, tl, sc.idx);
    if (s.kind === "hero") h("shimmer", st + b + 0.25, shimX);
    if (s.kind === "colors") slotOf(s.show ?? [], 0, b).list.slice(1).forEach((x) => h("tick", st + (x.at ?? 0) * b));
    if (s.kind === "feature") {
      (s.chips ?? []).forEach((_, k) => h("tick", st + (k + 1) * b));
      (s.callouts ?? []).forEach((c) => h("tick", st + c.beat * b));
      if ((s.hud && !s.callouts) || s.protractor || s.scanRing || s.dims) h("tick", st + t0 + 0.5);
      if (s.weight) h("tick", st + 2.25 * b);
    }
    if (s.kind === "life") (s.photos ?? []).slice(1).forEach((x) => h("tick", st + (x.at ?? 0) * b));
    if (s.kind === "price") {
      const pb = s.priceBeats ?? { old: 0.25, code: 1.5, glint: 2, strike: 3, final: 4 };
      h("riser", st, { skip: Math.max(0, kit.riser.peak - 2.0) });
      h("tick", st + pb.code * b);
      h("shimmer", st + pb.glint * b, shimX);
      h("impact", st + pb.final * b, impactX);
    }
    if (s.kind === "cta") {
      h("swell", st + b, { skip: Math.max(0, kit.swell.peak - 3.0) });
      h("logo", st + b);
      h("shimmer", st + b + 0.3, shimX);
    }
  }
  // 1. no tick within 0.2 s of a hit, impact, whoosh or logo
  const big = out.filter((x) => ["hit", "impact", "whoosh", "logo"].includes(x.role));
  let list = out.filter((x) => x.role !== "tick" || !big.some((y) => Math.abs(y.at - x.at) < 0.2));
  // 2. at most 3 sample starts within any 0.25 s (drop ticks first, then shimmers)
  const start = (x: RHit) => x.at - x.peak + (x.skip ?? 0);
  for (let guard = 0; guard < 50; guard++) {
    const sorted = [...list].sort((a, c) => start(a) - start(c));
    let bad: RHit[] | null = null;
    for (let i = 0; i + 3 < sorted.length; i++) if (start(sorted[i + 3]) - start(sorted[i]) < 0.25) bad = sorted.slice(i, i + 4);
    if (!bad) break;
    const drop = bad.find((x) => x.role === "tick") ?? bad.find((x) => x.role === "shimmer");
    if (!drop) break;
    list = list.filter((x) => x !== drop);
  }
  return list.map(({ role: _r, ...hit }) => hit);
};

// ---------------------------------------------------------------- composition
export const Galaxy: React.FC<GalaxyProps> = (p) => {
  const frame = useCurrentFrame();
  useMemo(() => validate(p), [p]);
  const tl = useMemo(() => galaxyTimeline(p), [p]);
  const v = p.variant;
  const pal = v.palette;
  const fonts: Fonts = useMemo(() => ({ display: loadGFont(v.type.display).family, text: loadGFont(v.type.text).family, mono: loadGFont(v.type.mono).family }), [v.type]);
  const ready = useFontsReady(fonts, v.type);
  const srcs = useMemo(() => [...p.colors.flatMap((c) => Object.values(c.cuts).map((x) => x.src)), ...p.scenes.flatMap((s) => (s.photos ?? []).map((x) => x.src))], [p]);
  const ts = useTextures(srcs);
  const sfx = useMemo(() => galaxySfx(p, tl), [p, tl]);
  const clock = gxClock(frame, tl, p);
  const roll = clock.pose.roll;
  const rs = Math.cos(Math.abs(roll * DEG)) + 1.778 * Math.sin(Math.abs(roll * DEG));
  const fx: string[] = [];
  if (clock.glide > 0.02) fx.push("url(#gxGlide)");
  if (clock.flash > 0.001) fx.push(`brightness(${1 + clock.flash})`);
  // gx_portal: a light burst as the camera passes through the ring, as an additive (screen) veil over the canvas and
  // under the text (a CSS brightness(1.6) clipped the pale colourway and the photo panes to white)
  const portalFl = clock.sig && v.signature === "gx_portal" ? Math.exp(-((clock.sig.k / 0.04) ** 2)) : 0;
  const g: G = { p, tl, f: fonts, clock, ts };
  const fade = cl((frame / 30 - (tl.total - 0.5)) / 0.5);
  return (
    <AbsoluteFill style={{ background: pal.void }}>
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="gxGlide">
          <feGaussianBlur stdDeviation={`${(22 * clock.glide).toFixed(2)} 0`} />
        </filter>
      </svg>
      <AbsoluteFill style={{ filter: fx.length ? fx.join(" ") : undefined, transform: roll ? `rotate(${roll}deg) scale(${rs})` : undefined, transformOrigin: `50% ${(960 - clock.pose.shift) / 19.2}%` }}>
        <ThreeCanvas width={1080} height={1920} flat gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: 30, near: 0.1, far: 1000, position: [0, 0, 17] }}>
          <World p={p} tl={tl} clock={clock} ts={ts} frame={frame} />
        </ThreeCanvas>
      </AbsoluteFill>
      {portalFl > 0.002 ? (
        <AbsoluteFill style={{ background: `radial-gradient(circle 640px at 50% ${((960 - clock.pose.shift) / 19.2).toFixed(2)}%, ${rgba(pal.light, 0.5)}, ${rgba(pal.accent, 0.14)} 45%, transparent 100%)`, mixBlendMode: "screen", opacity: portalFl }} />
      ) : null}
      <GCtx.Provider value={g}>
        <AbsoluteFill style={{ zIndex: 1 }}>{ready ? <Scenes scenes={tl.scenes} bg="transparent" render={(id, lead) => <SceneOverlay sc={tl.scenes.find((s) => s.id === id)!} lead={lead} />} /> : null}</AbsoluteFill>
        {p.debugGlyphs && ready ? <Glyphs /> : null}
      </GCtx.Provider>
      {v.aperture ? <Bars t={frame / 30} drop={tl.drop} color={pal.void} /> : null}
      {fade > 0 ? <AbsoluteFill style={{ background: pal.void, opacity: fade, zIndex: 2 }} /> : null}
      <Shell p={{ ...p, duck: tl.duck }} sfx={sfx} />
    </AbsoluteFill>
  );
};
