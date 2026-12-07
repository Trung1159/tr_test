// Second half of the style library: more transitions, camera moves, grades and text effects.
// Importing this file registers them into the maps of fx.tsx (Preview.tsx imports it once).
import React from "react";
import { AbsoluteFill, Easing, interpolate, random } from "remotion";
import {
  base,
  CAM_FREEZE,
  CAM_RATE,
  CAMERAS,
  chars,
  clamp,
  ease01 as e,
  FX_Y,
  GRADES,
  gradText,
  half,
  INOUT,
  iv,
  OUT,
  Row,
  shake,
  sp,
  TEXT_FX,
  TRANSITIONS,
  words,
} from "./fx";
import type { Cam, CSS, FxProps, Grade, TStyle } from "./fx";
import "./extra"; // third batch (Nov 2026)

const sin = (p: number) => Math.sin(Math.PI * p);
const mask = (m: string): CSS => ({ maskImage: m, WebkitMaskImage: m });
const poly = (pts: [number, number][], k: number, cx = 50, cy = 50) =>
  `polygon(${pts.map(([x, y]) => `${cx + (x - cx) * k}% ${cy + (y - cy) * k}%`).join(",")})`;
const STAR: [number, number][] = Array.from({ length: 10 }, (_, i) => {
  const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
  const r = i % 2 ? 22 : 50;
  return [50 + Math.cos(a) * r, 50 + Math.sin(a) * r];
});
const HEX: [number, number][] = Array.from({ length: 6 }, (_, i) => {
  const a = (i / 6) * Math.PI * 2;
  return [50 + Math.cos(a) * 50, 50 + Math.sin(a) * 50];
});

// ---------------------------------------------------------------- transitions
export const MORE_TRANSITIONS: Record<
  string,
  (p: number, seed: number) => TStyle
> = {
  cross_zoom: (p) => ({
    a: {
      transform: `scale(${1 + 0.6 * e(p)})`,
      filter: `blur(${10 * sin(p)}px)`,
    },
    b: {
      opacity: e(p),
      transform: `scale(${0.7 + 0.3 * e(p)})`,
      filter: `blur(${10 * sin(p)}px)`,
    },
  }),
  slide_fade_left: (p) => ({
    a: { opacity: 1 - e(p) },
    b: { opacity: e(p), transform: `translateX(${30 * (1 - e(p))}%)` },
  }),
  blur_slide_up: (p) => ({
    a: {
      transform: `translateY(${-20 * e(p)}%)`,
      filter: `blur(${14 * p}px)`,
      opacity: 1 - e(p),
    },
    b: {
      transform: `translateY(${20 * (1 - e(p))}%)`,
      filter: `blur(${14 * (1 - p)}px)`,
      opacity: e(p),
    },
  }),
  slide_right: (p) => ({
    b: { transform: `translateX(${-100 * (1 - e(p))}%)` },
  }),
  slide_down: (p) => ({
    b: { transform: `translateY(${-100 * (1 - e(p))}%)` },
  }),
  push_right: (p) => ({
    a: { transform: `translateX(${100 * e(p)}%)` },
    b: { transform: `translateX(${-100 * (1 - e(p))}%)` },
  }),
  push_down: (p) => ({
    a: { transform: `translateY(${100 * e(p)}%)` },
    b: { transform: `translateY(${-100 * (1 - e(p))}%)` },
  }),
  whip_right: (p) => ({
    a: {
      transform: `translateX(${100 * e(p)}%)`,
      filter: `blur(${26 * sin(p)}px)`,
    },
    b: {
      transform: `translateX(${-100 * (1 - e(p))}%)`,
      filter: `blur(${26 * sin(p)}px)`,
    },
  }),
  whip_up: (p) => ({
    a: {
      transform: `translateY(${-100 * e(p)}%)`,
      filter: `blur(${26 * sin(p)}px)`,
    },
    b: {
      transform: `translateY(${100 * (1 - e(p))}%)`,
      filter: `blur(${26 * sin(p)}px)`,
    },
  }),
  slide_bounce: (p) => {
    const k = interpolate(p, [0, 0.7, 0.85, 1], [0, 1.06, 0.98, 1], clamp);
    return { b: { transform: `translateX(${100 * (1 - k)}%)` } };
  },
  slide_scale_up: (p) => ({
    a: {
      transform: `scale(${1 - 0.1 * e(p)})`,
      filter: `brightness(${1 - 0.5 * p})`,
    },
    b: {
      transform: `translateY(${100 * (1 - e(p))}%) scale(${0.85 + 0.15 * e(p)})`,
      borderRadius: 30 * (1 - p),
      overflow: "hidden",
    },
  }),
  parallax_slide: (p) => ({
    a: { transform: `translateX(${-35 * e(p)}%)` },
    b: {
      transform: `translateX(${100 * (1 - e(p))}%)`,
      boxShadow: "-20px 0 40px rgba(0,0,0,.5)",
    },
  }),
  card_stack: (p) => ({
    a: {
      transform: `scale(${1 - 0.15 * e(p)}) translateY(${-6 * e(p)}%)`,
      filter: `brightness(${1 - 0.6 * p})`,
      borderRadius: 28 * p,
      overflow: "hidden",
    },
    b: {
      transform: `translateY(${105 * (1 - e(p))}%)`,
      borderRadius: 28 * (1 - p),
      overflow: "hidden",
    },
  }),
  carousel: (p) => {
    const s = 1 - 0.18 * sin(p);
    return {
      a: {
        transform: `scale(${s}) translateX(${-110 * e(p)}%)`,
        borderRadius: 24 * sin(p),
        overflow: "hidden",
      },
      b: {
        transform: `scale(${s}) translateX(${110 * (1 - e(p))}%)`,
        borderRadius: 24 * sin(p),
        overflow: "hidden",
      },
    };
  },
  swipe_up_scale: (p) => ({
    a: { transform: `translateY(${-100 * e(p)}%) scale(${1 - 0.2 * e(p)})` },
    b: {
      transform: `translateY(${100 * (1 - e(p))}%) scale(${0.8 + 0.2 * e(p)})`,
    },
  }),
  wipe_rtl: (p) => ({ b: { clipPath: `inset(0 0 0 ${100 - 100 * e(p)}%)` } }),
  wipe_down: (p) => ({ b: { clipPath: `inset(0 0 ${100 - 100 * e(p)}% 0)` } }),
  wipe_up: (p) => ({ b: { clipPath: `inset(${100 - 100 * e(p)}% 0 0 0)` } }),
  wipe_soft_up: (p) => {
    const y = 120 - 140 * e(p);
    return {
      b: mask(
        `linear-gradient(180deg, transparent ${y - 20}%, #000 ${y + 20}%)`,
      ),
    };
  },
  wipe_soft_down: (p) => {
    const y = -20 + 140 * e(p);
    return {
      b: mask(
        `linear-gradient(180deg, #000 ${y - 20}%, transparent ${y + 20}%)`,
      ),
    };
  },
  wipe_soft_rtl: (p) => {
    const x = 120 - 140 * e(p);
    return {
      b: mask(
        `linear-gradient(90deg, transparent ${x - 20}%, #000 ${x + 20}%)`,
      ),
    };
  },
  wipe_diag_tr: (p) => {
    const k = 200 * e(p);
    return {
      b: {
        clipPath: `polygon(100% 0, ${100 - k}% 0, ${200 - k}% 100%, 100% 100%)`,
      },
    };
  },
  stripes_wipe: (p) => {
    const w = 10 * e(p);
    return {
      b: mask(
        `repeating-linear-gradient(45deg, #000 0 ${w}%, transparent ${w}% 10%)`,
      ),
    };
  },
  blinds_horizontal: (p) => {
    const w = 12.5 * e(p);
    return {
      b: mask(
        `repeating-linear-gradient(180deg, #000 0 ${w}%, transparent ${w}% 12.5%)`,
      ),
    };
  },
  dots_reveal: (p) => ({
    b: {
      ...mask(
        `radial-gradient(circle, #000 ${72 * e(p)}%, transparent ${72 * e(p) + 1}%)`,
      ),
      maskSize: "12% 6.75%",
      WebkitMaskSize: "12% 6.75%",
    },
  }),
  iris_diamond: (p) => ({
    b: {
      clipPath: poly(
        [
          [50, 0],
          [100, 50],
          [50, 100],
          [0, 50],
        ],
        2.1 * e(p),
      ),
    },
  }),
  iris_star: (p) => ({ b: { clipPath: poly(STAR, 3.2 * e(p)) } }),
  iris_hexagon: (p) => ({ b: { clipPath: poly(HEX, 2 * e(p)) } }),
  iris_triangle: (p) => ({
    b: {
      clipPath: poly(
        [
          [50, 10],
          [95, 85],
          [5, 85],
        ],
        3.4 * e(p),
        50,
        60,
      ),
    },
  }),
  iris_plus: (p) => {
    const k = 3 * e(p);
    return {
      b: {
        clipPath: poly(
          [
            [40, 0],
            [60, 0],
            [60, 40],
            [100, 40],
            [100, 60],
            [60, 60],
            [60, 100],
            [40, 100],
            [40, 60],
            [0, 60],
            [0, 40],
            [40, 40],
          ],
          k,
        ),
      },
    };
  },
  iris_corner: (p) => ({
    b: { clipPath: `circle(${150 * e(p)}% at 0% 100%)` },
  }),
  iris_point: (p) => ({ b: { clipPath: `circle(${120 * e(p)}% at 35% 62%)` } }),
  clock_wipe_ccw: (p) => ({
    b: mask(
      `conic-gradient(from ${-360 * e(p)}deg, #000 ${360 * e(p)}deg, transparent ${360 * e(p)}deg)`,
    ),
  }),
  radial_top: (p) => ({
    b: mask(
      `conic-gradient(from ${-180 * e(p)}deg at 50% 0%, #000 ${360 * e(p)}deg, transparent ${360 * e(p)}deg)`,
    ),
  }),
  barn_door_h: (p) => ({
    b: { clipPath: `inset(${50 - 50 * e(p)}% 0 ${50 - 50 * e(p)}% 0)` },
  }),
  split_diagonal: (p) => ({
    b: {
      clipPath: `polygon(0 0, ${200 * e(p)}% 0, 0 ${200 * e(p)}%, 0 0, 100% 100%, ${100 - 200 * e(p)}% 100%, 100% ${100 - 200 * e(p)}%)`,
    },
  }),
  zoom_in_rotate: (p) => {
    const { first, k } = half(p);
    return first
      ? {
          a: {
            transform: `scale(${1 + 0.9 * k * k}) rotate(${25 * k * k}deg)`,
            filter: `blur(${10 * k}px)`,
          },
          b: { opacity: 0 },
        }
      : {
          a: { opacity: 0 },
          b: {
            transform: `scale(${1.6 - 0.6 * OUT(k)}) rotate(${-25 * (1 - OUT(k))}deg)`,
            filter: `blur(${10 * (1 - k)}px)`,
          },
        };
  },
  zoom_out_rotate: (p) => {
    const { first, k } = half(p);
    return first
      ? {
          a: {
            transform: `scale(${1 - 0.4 * k * k}) rotate(${-20 * k * k}deg)`,
            filter: `blur(${8 * k}px)`,
          },
          b: { opacity: 0 },
        }
      : {
          a: { opacity: 0 },
          b: {
            transform: `scale(${1.4 - 0.4 * OUT(k)}) rotate(${20 * (1 - OUT(k))}deg)`,
            filter: `blur(${8 * (1 - k)}px)`,
          },
        };
  },
  zoom_through: (p) => ({
    a: {
      transform: `scale(${1 + 2 * Easing.in(Easing.cubic)(p)})`,
      opacity: 1 - e(p),
      filter: `blur(${20 * p}px)`,
    },
    b: { transform: `scale(${0.5 + 0.5 * OUT(p)})`, opacity: e(p) },
    aTop: true,
  }),
  zoom_spin: (p) => ({
    a: {
      transform: `scale(${1 + 0.5 * e(p)}) rotate(${90 * e(p)}deg)`,
      filter: `blur(${12 * sin(p)}px)`,
    },
    b: {
      opacity: e(p),
      transform: `scale(${1.5 - 0.5 * e(p)}) rotate(${-90 * (1 - e(p))}deg)`,
      filter: `blur(${12 * sin(p)}px)`,
    },
  }),
  spin_ccw: (p) => {
    const { first, k } = half(p);
    return first
      ? {
          a: {
            transform: `rotate(${-180 * k * k}deg) scale(${1 - 0.6 * k})`,
            filter: `blur(${6 * k}px)`,
          },
          b: { opacity: 0 },
        }
      : {
          a: { opacity: 0 },
          b: {
            transform: `rotate(${180 * (1 - OUT(k))}deg) scale(${0.4 + 0.6 * OUT(k)})`,
            filter: `blur(${6 * (1 - k)}px)`,
          },
        };
  },
  flash_dissolve: (p) => ({
    b: { opacity: e(p), filter: `brightness(${1 + 1.2 * sin(p)})` },
    a: { filter: `brightness(${1 + 1.2 * sin(p)})` },
  }),
  desat_dissolve: (p) => ({
    a: { filter: `grayscale(${e(p * 2)})` },
    b: { opacity: e(p), filter: `grayscale(${1 - e(p * 2 - 1)})` },
  }),
  hue_dissolve: (p) => ({
    a: { filter: `hue-rotate(${180 * p}deg) saturate(${1 + sin(p)})` },
    b: {
      opacity: e(p),
      filter: `hue-rotate(${-180 * (1 - p)}deg) saturate(${1 + sin(p)})`,
    },
  }),
  dissolve_long: (p) => ({ b: { opacity: INOUT(p) } }),
  dip_gold: (p) => ({
    a: { opacity: p < 0.5 ? 1 : 0 },
    b: { opacity: p < 0.5 ? 0 : 1 },
    over: (
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle, #f4e4b8, #b8904a)",
          opacity: sin(p),
        }}
      />
    ),
  }),
  dip_blur: (p) => ({
    a: { opacity: 1 - e(p * 2), filter: `blur(${20 * p}px)` },
    b: { opacity: e(p * 2 - 1), filter: `blur(${20 * (1 - p)}px)` },
  }),
  flip_vertical: (p) => {
    const { first, k } = half(p);
    return first
      ? {
          a: { transform: `perspective(1400px) rotateX(${-90 * k}deg)` },
          b: { opacity: 0 },
        }
      : {
          a: { opacity: 0 },
          b: { transform: `perspective(1400px) rotateX(${90 * (1 - k)}deg)` },
        };
  },
  cube_vertical: (p) => ({
    a: {
      transform: `perspective(1600px) translateY(${-100 * e(p)}%) rotateX(${90 * e(p)}deg)`,
      transformOrigin: "50% 100%",
      filter: `brightness(${1 - 0.5 * p})`,
    },
    b: {
      transform: `perspective(1600px) translateY(${100 * (1 - e(p))}%) rotateX(${-90 * (1 - e(p))}deg)`,
      transformOrigin: "50% 0%",
    },
  }),
  door_open: (p) => ({
    a: {
      transform: `perspective(1200px) rotateY(${-100 * e(p)}deg)`,
      transformOrigin: "0% 50%",
      filter: `brightness(${1 - 0.6 * p})`,
    },
    aTop: true,
  }),
  page_turn: (p) => ({
    a: {
      transform: `perspective(1200px) rotateY(${-180 * e(p)}deg)`,
      transformOrigin: "0% 50%",
      backfaceVisibility: "hidden",
      boxShadow: `${-40 * sin(p)}px 0 60px rgba(0,0,0,.6)`,
    },
    aTop: true,
  }),
  fold_down: (p) => ({
    a: {
      transform: `perspective(1200px) rotateX(${100 * e(p)}deg)`,
      transformOrigin: "50% 100%",
      filter: `brightness(${1 - 0.6 * p})`,
    },
    aTop: true,
  }),
  swing_in: (p) => {
    const k = interpolate(p, [0, 0.7, 0.85, 1], [0, 1.08, 0.97, 1], clamp);
    return {
      b: {
        transform: `perspective(1200px) rotateX(${-90 * (1 - k)}deg)`,
        transformOrigin: "50% 0%",
      },
    };
  },
  stretch_h: (p) => {
    const { first, k } = half(p);
    return first
      ? {
          a: {
            transform: `scaleX(${1 + 1.6 * k * k})`,
            filter: `blur(${10 * k}px)`,
          },
          b: { opacity: 0 },
        }
      : {
          a: { opacity: 0 },
          b: {
            transform: `scaleX(${2.6 - 1.6 * OUT(k)})`,
            filter: `blur(${10 * (1 - k)}px)`,
          },
        };
  },
  squeeze_v: (p) => {
    const { first, k } = half(p);
    return first
      ? {
          a: { transform: `scaleY(${1 - Easing.in(Easing.cubic)(k)})` },
          b: { opacity: 0 },
        }
      : { a: { opacity: 0 }, b: { transform: `scaleY(${OUT(k)})` } };
  },
  smear: (p) => ({
    a: {
      transform: `translateX(${-40 * e(p)}%) scaleX(${1 + 0.6 * sin(p)})`,
      filter: `blur(${16 * sin(p)}px)`,
      opacity: 1 - e(p),
    },
    b: {
      transform: `translateX(${40 * (1 - e(p))}%) scaleX(${1 + 0.6 * sin(p)})`,
      filter: `blur(${16 * sin(p)}px)`,
      opacity: e(p),
    },
  }),
  glitch_soft: (p, seed) => {
    const f = Math.round(p * 18);
    const dx = (random(`gs${seed}${f}`) - 0.5) * 6 * sin(p);
    const showB = p > 0.5;
    return {
      a: {
        transform: `translateX(${dx}%)`,
        opacity: showB ? 0 : 1,
        filter: `saturate(${1 + sin(p)})`,
      },
      b: {
        transform: `translateX(${dx}%)`,
        opacity: showB ? 1 : 0,
        filter: `saturate(${1 + sin(p)})`,
      },
    };
  },
  earthquake: (p, seed) => {
    const k = sin(p);
    const s = {
      transform: `scale(1.12) ${shake(p * 6, 14 * k, seed)}`,
      filter: `blur(${3 * k}px)`,
    };
    return {
      a: { ...s, opacity: p < 0.5 ? 1 : 0 },
      b: { ...s, opacity: p < 0.5 ? 0 : 1 },
    };
  },
  shake_zoom: (p, seed) => {
    const k = sin(p);
    const s = {
      transform: `scale(${1.05 + 0.25 * k}) ${shake(p * 4, 6 * k, seed)}`,
    };
    return {
      a: { ...s, opacity: p < 0.5 ? 1 : 0 },
      b: { ...s, opacity: p < 0.5 ? 0 : 1 },
    };
  },
  lens_flare: (p) => ({
    b: { opacity: e(p) },
    over: (
      <AbsoluteFill
        style={{
          background: `linear-gradient(105deg, transparent ${-40 + 140 * p}%, rgba(255,240,210,.95) ${-30 + 140 * p}%, transparent ${-20 + 140 * p}%)`,
          mixBlendMode: "screen",
          opacity: sin(p),
        }}
      />
    ),
  }),
  light_sweep: (p) => ({
    a: { opacity: p < 0.5 ? 1 : 0 },
    b: { opacity: p < 0.5 ? 0 : 1 },
    over: (
      <AbsoluteFill
        style={{
          background: `linear-gradient(90deg, transparent ${-30 + 160 * p - 25}%, #fff ${-30 + 160 * p}%, transparent ${-30 + 160 * p + 25}%)`,
          opacity: 0.95,
        }}
      />
    ),
  }),
  sunburst: (p) => ({
    b: { opacity: e(p) },
    over: (
      <AbsoluteFill
        style={{
          background: `repeating-conic-gradient(from ${120 * p}deg at 50% 45%, rgba(255,220,150,.75) 0deg 6deg, transparent 6deg 18deg)`,
          mixBlendMode: "screen",
          opacity: sin(p),
          transform: `scale(${1 + p})`,
        }}
      />
    ),
  }),
  bloom_dissolve: (p) => ({
    a: {
      filter: `brightness(${1 + sin(p)}) blur(${6 * sin(p)}px) saturate(${1 + 0.5 * sin(p)})`,
    },
    b: {
      opacity: e(p),
      filter: `brightness(${1 + sin(p)}) blur(${6 * sin(p)}px)`,
    },
  }),
  film_flash: (p) => {
    const f = Math.floor(p * 8);
    return {
      a: { opacity: p < 0.5 ? 1 : 0 },
      b: { opacity: p < 0.5 ? 0 : 1 },
      over: (
        <AbsoluteFill
          style={{
            background: "#fff8e8",
            opacity: f % 2 === 0 ? 0.85 * sin(p) : 0.15,
          }}
        />
      ),
    };
  },
  ink_bleed: (p) => ({
    b: mask(
      `radial-gradient(circle at 50% 55%, #000 ${110 * e(p) - 15}%, transparent ${110 * e(p) + 5}%)`,
    ),
  }),
};

// ---------------------------------------------------------------- camera moves
const at = (x: number, y: number) => `${x}% ${y}%`;
const toward =
  (x: number, y: number, s: number): ((u: number) => Cam) =>
  (u) => ({ transform: `scale(${1 + s * INOUT(u)})`, origin: at(x, y) });
export const MORE_CAMERAS: Record<
  string,
  (u: number, t: number, d: number) => Cam
> = {
  push_in_fast: (u) => ({ transform: `scale(${1 + 0.3 * OUT(u)})` }),
  push_in_medium: (u) => ({ transform: `scale(${1 + 0.2 * u})` }),
  push_in_extreme: (u) => ({
    transform: `scale(${1 + 0.6 * Easing.in(Easing.quad)(u)})`,
  }),
  pull_out_fast: (u) => ({ transform: `scale(${1.35 - 0.35 * OUT(u)})` }),
  pull_out_medium: (u) => ({ transform: `scale(${1.22 - 0.22 * u})` }),
  pan_left_fast: (u) => ({
    transform: `scale(1.3) translateX(${10 - 20 * INOUT(u)}%)`,
  }),
  pan_right_fast: (u) => ({
    transform: `scale(1.3) translateX(${-10 + 20 * INOUT(u)}%)`,
  }),
  pan_up_fast: (u) => ({
    transform: `scale(1.3) translateY(${10 - 20 * INOUT(u)}%)`,
  }),
  pan_down_fast: (u) => ({
    transform: `scale(1.3) translateY(${-10 + 20 * INOUT(u)}%)`,
  }),
  drift_diag_tr: (u) => ({
    transform: `scale(1.16) translate(${4 - 8 * u}%, ${-4 + 8 * u}%)`,
  }),
  drift_diag_bl: (u) => ({
    transform: `scale(1.16) translate(${-4 + 8 * u}%, ${4 - 8 * u}%)`,
  }),
  drift_diag_br: (u) => ({
    transform: `scale(1.16) translate(${4 - 8 * u}%, ${4 - 8 * u}%)`,
  }),
  zoom_to_tl: toward(20, 20, 0.35),
  zoom_to_tc: toward(50, 18, 0.35),
  zoom_to_tr: toward(80, 20, 0.35),
  zoom_to_ml: toward(18, 50, 0.35),
  zoom_to_mr: toward(82, 50, 0.35),
  zoom_to_bl: toward(20, 80, 0.35),
  zoom_to_bc: toward(50, 82, 0.35),
  zoom_to_br: toward(80, 80, 0.35),
  rotate_cw_slow: (u) => ({ transform: `scale(1.15) rotate(${4 * u}deg)` }),
  rotate_ccw_slow: (u) => ({ transform: `scale(1.15) rotate(${-4 * u}deg)` }),
  spin_360: (u) => ({
    transform: `scale(${1.45 - 0.3 * sin(u)}) rotate(${360 * INOUT(u)}deg)`,
  }),
  tilt_left: (u) => ({
    transform: `scale(1.2) rotate(${-7 * OUT(Math.min(1, u * 3))}deg)`,
  }),
  tilt_right: (u) => ({
    transform: `scale(1.2) rotate(${7 * OUT(Math.min(1, u * 3))}deg)`,
  }),
  shake_light: (_u, t) => ({ transform: `scale(1.05) ${shake(t, 1.2, 3)}` }),
  shake_medium: (_u, t) => ({ transform: `scale(1.08) ${shake(t, 3, 4)}` }),
  earthquake: (_u, t) => ({
    transform: `scale(1.15) ${shake(t, 8, 5)} rotate(${(random(`r${Math.round(t * 30)}`) - 0.5) * 3}deg)`,
  }),
  vibration: (_u, t) => ({
    transform: `scale(1.04) translate(${Math.sin(t * 90) * 0.4}%, ${Math.cos(t * 77) * 0.4}%)`,
  }),
  heartbeat_zoom: (_u, t) => {
    const b = t % 1;
    return {
      transform: `scale(${1.04 + 0.05 * Math.exp(-b * 14) + 0.04 * Math.exp(-Math.max(0, b - 0.25) * 14) * (b > 0.25 ? 1 : 0)})`,
    };
  },
  beat_pulse_fast: (_u, t) => ({
    transform: `scale(${1.04 + 0.05 * Math.exp(-((t % 0.25) / 0.25) * 5)})`,
  }),
  beat_pulse_slow: (_u, t) => ({
    transform: `scale(${1.04 + 0.08 * Math.exp(-((t % 1) / 1) * 5)})`,
  }),
  beat_shake: (_u, t) => {
    const k = Math.exp(-((t % 0.5) / 0.5) * 7);
    return { transform: `scale(${1.06 + 0.04 * k}) ${shake(t, 5 * k, 6)}` };
  },
  zoom_steps_out: (u) => ({
    transform: `scale(${1.3 - 0.1 * Math.min(3, Math.floor(u * 4))})`,
  }),
  bounce_zoom_out: (u) => ({
    transform: `scale(${interpolate(u, [0, 0.25, 0.3, 0.5, 0.55, 0.75, 0.8, 1], [1.25, 1.25, 1.12, 1.18, 1.06, 1.12, 1, 1.03], clamp)})`,
  }),
  elastic_in: (_u, t) => ({
    transform: `scale(${1 + 0.25 * Math.exp(-t * 5) * Math.cos(t * 14)})`,
  }),
  slow_mo_quarter: (u) => ({ transform: `scale(${1 + 0.06 * u})` }),
  slow_mo_075: (u) => ({ transform: `scale(${1 + 0.08 * u})` }),
  slow_mo_pull: (u) => ({ transform: `scale(${1.15 - 0.15 * u})` }),
  slow_mo_pan: (u) => ({ transform: `scale(1.15) translateX(${-4 + 8 * u}%)` }),
  fast_15: (u) => ({ transform: `scale(${1.02 + 0.05 * u})` }),
  fast_25: (u) => ({ transform: `scale(${1.02 + 0.06 * u})` }),
  freeze_end: (u) => ({
    transform: `scale(${1 + 0.15 * iv(u, [0.7, 1], [0, 1], INOUT)})`,
  }),
  freeze_bw: (u) => ({
    transform: `scale(${1 + 0.2 * iv(u, [0.5, 0.6], [0, 1])})`,
    filter: u >= 0.5 ? "grayscale(1) contrast(1.2)" : "none",
  }),
  orbit_reverse: (u) => ({
    transform: `perspective(900px) scale(1.2) rotateY(${9 - 18 * u}deg)`,
  }),
  tilt_3d_down: (u) => ({
    transform: `perspective(900px) scale(1.18) rotateX(${-8 + 8 * u}deg)`,
  }),
  swing_3d: (_u, t) => ({
    transform: `perspective(900px) scale(1.2) rotateY(${Math.sin(t * 1.4) * 8}deg)`,
  }),
  perspective_push: (u) => ({
    transform: `perspective(900px) scale(${1.1 + 0.15 * u}) rotateX(${6 * (1 - u)}deg) rotateY(${-6 * (1 - u)}deg)`,
  }),
  vertigo: (u) => ({
    transform: `perspective(${600 + 1200 * u}px) scale(${1.3 - 0.2 * u}) rotateX(${4 * (1 - u)}deg)`,
    filter: `blur(${1.5 * sin(u)}px)`,
  }),
  focus_in: (u) => ({
    transform: "scale(1.04)",
    filter: `blur(${12 * iv(u, [0, 0.35], [1, 0])}px)`,
  }),
  focus_out_end: (u) => ({
    transform: "scale(1.04)",
    filter: `blur(${12 * iv(u, [0.65, 1], [0, 1])}px)`,
  }),
  dreamy_blur: (_u, t) => ({
    transform: "scale(1.06)",
    filter: `blur(${2 + 2 * Math.sin(t * 2)}px) brightness(1.08)`,
  }),
  whip_in_right: (_u, t) => ({
    transform: `translateX(${-45 * iv(t, [0, 0.35], [1, 0])}%)`,
    filter: `blur(${18 * iv(t, [0, 0.35], [1, 0])}px)`,
  }),
  whip_in_up: (_u, t) => ({
    transform: `translateY(${45 * iv(t, [0, 0.35], [1, 0])}%)`,
    filter: `blur(${18 * iv(t, [0, 0.35], [1, 0])}px)`,
  }),
  whip_in_down: (_u, t) => ({
    transform: `translateY(${-45 * iv(t, [0, 0.35], [1, 0])}%)`,
    filter: `blur(${18 * iv(t, [0, 0.35], [1, 0])}px)`,
  }),
  whip_out_end: (u) => ({
    transform: `translateX(${-45 * iv(u, [0.85, 1], [0, 1], Easing.in(Easing.cubic))}%)`,
    filter: `blur(${18 * iv(u, [0.85, 1], [0, 1])}px)`,
  }),
  crash_zoom_mid: (u) => ({
    transform: `scale(${1 + 0.6 * iv(u, [0.45, 0.52], [0, 1], Easing.in(Easing.cubic))})`,
  }),
  crash_zoom_out: (u) => ({
    transform: `scale(${1.6 - 0.6 * iv(u, [0.45, 0.55], [0, 1], Easing.out(Easing.cubic))})`,
    filter: `blur(${5 * iv(u, [0.45, 0.5], [0, 1]) * iv(u, [0.5, 0.58], [1, 0])}px)`,
  }),
  handheld_heavy: (_u, t) => ({
    transform: `scale(1.12) translate(${Math.sin(t * 1.9) * 2.4 + Math.sin(t * 4.3) * 0.8}%, ${Math.cos(t * 1.5) * 1.8 + Math.sin(t * 3.7) * 0.7}%) rotate(${Math.sin(t * 1.2) * 1.2}deg)`,
  }),
  handheld_subtle: (_u, t) => ({
    transform: `scale(1.04) translate(${Math.sin(t * 1.1) * 0.5}%, ${Math.cos(t * 0.9) * 0.4}%)`,
  }),
  walking: (_u, t) => ({
    transform: `scale(1.1) translate(${Math.sin(t * 3.4) * 0.8}%, ${Math.abs(Math.sin(t * 3.4)) * 1.6}%) rotate(${Math.sin(t * 3.4) * 0.6}deg)`,
  }),
  ken_burns_out_pan: (u) => ({
    transform: `scale(${1.25 - 0.15 * u}) translateX(${3 - 6 * u}%)`,
  }),
  push_rotate_left: (u) => ({
    transform: `scale(${1.05 + 0.15 * u}) rotate(${-3 * u}deg)`,
  }),
  drift_breathe: (_u, t) => ({
    transform: `scale(${1.1 + 0.03 * Math.sin(t * 1.3)}) translateX(${Math.sin(t * 0.6) * 2}%)`,
  }),
  yo_yo_zoom: (_u, t) => ({
    transform: `scale(${1.1 + 0.1 * Math.sin(t * 2.4)})`,
  }),
  mirror_flip: (u) => ({
    transform: `scaleX(${u < 0.5 ? 1 : -1}) scale(${1 + 0.06 * u})`,
  }),
  zoom_snap_back: (u) => ({
    transform: `scale(${1 + 0.35 * iv(u, [0.3, 0.36], [0, 1]) * iv(u, [0.62, 0.75], [1, 0], INOUT)})`,
  }),
};
Object.assign(CAM_RATE, {
  slow_mo_quarter: 0.25,
  slow_mo_075: 0.75,
  slow_mo_pull: 0.5,
  slow_mo_pan: 0.5,
  fast_15: 1.5,
  fast_25: 2.5,
});
Object.assign(CAM_FREEZE, { freeze_end: 0.7, freeze_bw: 0.5 });

// ---------------------------------------------------------------- grades
const tint = (
  filter: string,
  bg: string,
  opacity: number,
  blend: CSS["mixBlendMode"] = "soft-light",
  extra: Partial<Grade> = {},
): Grade => ({
  filter,
  overlay: { bg, blend, opacity },
  ...extra,
});
export const MORE_GRADES: Record<string, Grade> = {
  portra: tint("saturate(.9) contrast(.95) brightness(1.05)", "#ffcf9e", 0.3),
  ektar: tint("saturate(1.35) contrast(1.1)", "#ff6b3d", 0.12),
  cinestill_800t: tint(
    "contrast(1.1) saturate(1.1) hue-rotate(-12deg)",
    "linear-gradient(180deg,#2a4dff,#ff3b3b)",
    0.3,
    "soft-light",
    { vignette: 0.3 },
  ),
  velvia: { filter: "saturate(1.6) contrast(1.15)" },
  tri_x: { filter: "grayscale(1) contrast(1.35)", grain: true, vignette: 0.3 },
  ilford_hp5: {
    filter: "grayscale(1) contrast(1.15) brightness(1.04)",
    grain: true,
  },
  polaroid: tint(
    "contrast(.85) saturate(.85) brightness(1.08) sepia(.15)",
    "#fff2d1",
    0.3,
    "soft-light",
    { vignette: 0.35 },
  ),
  instax: tint("contrast(.9) saturate(1.1) brightness(1.1)", "#b6f0ff", 0.22),
  superia: tint("saturate(1.15) contrast(1.05)", "#5fd18a", 0.15),
  gold_200: tint("saturate(1.15) sepia(.12) brightness(1.04)", "#ffc76b", 0.28),
  kodachrome: tint("saturate(1.3) contrast(1.15)", "#d14a1b", 0.16),
  agfa_vista: tint(
    "saturate(1.2) contrast(1.05) hue-rotate(-5deg)",
    "#ff4d6d",
    0.14,
  ),
  blockbuster: tint(
    "contrast(1.2) saturate(1.25)",
    "linear-gradient(180deg,#00a3a3,#ff7a1a)",
    0.55,
  ),
  matrix_green: tint(
    "contrast(1.2) saturate(.7)",
    "#18ff6d",
    0.32,
    "soft-light",
    { vignette: 0.4 },
  ),
  blade_runner: tint(
    "contrast(1.15) saturate(1.1) brightness(.92)",
    "linear-gradient(180deg,#ff7b00,#005b8f)",
    0.45,
    "soft-light",
    { vignette: 0.4 },
  ),
  wes_pastel: tint(
    "saturate(.85) brightness(1.08) contrast(.92)",
    "linear-gradient(180deg,#ffd1a6,#ffb3c6)",
    0.4,
  ),
  nolan_cool: tint(
    "contrast(1.15) saturate(.8) brightness(.96)",
    "#3d6e8f",
    0.35,
  ),
  fincher: tint(
    "contrast(1.15) saturate(.75) brightness(.92)",
    "#b8c43a",
    0.25,
    "soft-light",
    { vignette: 0.45 },
  ),
  mad_max: tint(
    "contrast(1.35) saturate(1.35) sepia(.2)",
    "#ff7a00",
    0.3,
    "soft-light",
    { vignette: 0.3 },
  ),
  moonlight: tint(
    "contrast(1.1) saturate(1.2)",
    "linear-gradient(135deg,#ff2fa0,#00c8ff)",
    0.35,
  ),
  drive_neon: tint(
    "contrast(1.2) saturate(1.3) brightness(.9)",
    "#ff2f92",
    0.35,
    "soft-light",
    { vignette: 0.4 },
  ),
  noir_blue: tint("grayscale(1) contrast(1.35)", "#1c3f8f", 0.6, "color", {
    vignette: 0.55,
  }),
  blue_hour: tint("saturate(1.05) brightness(.96)", "#3355ff", 0.35),
  golden_hour: tint("saturate(1.2) brightness(1.06)", "#ffb340", 0.4),
  magic_hour: tint(
    "saturate(1.15)",
    "linear-gradient(180deg,#ff8fb1,#ffc86b)",
    0.4,
  ),
  midnight: tint(
    "brightness(.75) contrast(1.2) saturate(.9)",
    "#1a1f6b",
    0.45,
    "soft-light",
    { vignette: 0.5 },
  ),
  arctic: tint("saturate(.7) brightness(1.1)", "#c8f0ff", 0.35),
  emerald: tint("saturate(1.1)", "#00b37a", 0.3),
  amber: tint("saturate(1.15) sepia(.1)", "#ff9d00", 0.35),
  lavender: tint("saturate(.9) brightness(1.06)", "#b69cff", 0.35),
  peach: tint("saturate(1.05) brightness(1.07)", "#ffb38a", 0.35),
  cocoa: tint("sepia(.35) saturate(.9) contrast(1.05)", "#6b3b1f", 0.3),
  ocean: tint("saturate(1.1)", "linear-gradient(180deg,#00c2ff,#0047ab)", 0.35),
  crimson: tint("contrast(1.1) saturate(1.1)", "#d0002a", 0.3),
  sakura: tint("brightness(1.08) saturate(.95)", "#ff9ec7", 0.35),
  forest_moss: tint("saturate(.9) contrast(1.05)", "#4f6b2a", 0.35),
  sand: tint("sepia(.3) saturate(.9) brightness(1.05)", "#e8c48a", 0.3),
  hud_cyan: tint("contrast(1.15) saturate(.8)", "#00e5ff", 0.35),
  terminal_green: tint(
    "grayscale(.6) contrast(1.3) brightness(.9)",
    "#00ff66",
    0.45,
    "color",
  ),
  ice_tech: tint(
    "saturate(.6) contrast(1.1) brightness(1.08)",
    "#9fe8ff",
    0.35,
  ),
  carbon: {
    filter: "saturate(.3) contrast(1.3) brightness(.85)",
    vignette: 0.5,
  },
  titanium: tint(
    "saturate(.5) contrast(1.15) brightness(1.04)",
    "#c9d1d9",
    0.25,
    "color",
  ),
  holo: tint(
    "saturate(1.1) contrast(1.05)",
    "linear-gradient(120deg,#ff9ff3,#7df9ff,#c3ff7d,#ffe07d)",
    0.35,
    "overlay",
  ),
  ultraviolet: tint(
    "contrast(1.15) saturate(1.2) brightness(.92)",
    "#7a00ff",
    0.4,
    "soft-light",
    { vignette: 0.35 },
  ),
  punchy: { filter: "contrast(1.25) saturate(1.2)" },
  flat_log: { filter: "contrast(.7) saturate(.65) brightness(1.1)" },
  crush_blacks: { filter: "contrast(1.4) brightness(.9)", vignette: 0.25 },
  lifted_fade: tint("contrast(.8) brightness(1.05)", "#3a3a3a", 1, "lighten"),
  clarity: { filter: "contrast(1.18) saturate(1.08) brightness(1.02)" },
  muted_earth: tint("saturate(.65) contrast(1.05) sepia(.15)", "#8a6a4a", 0.2),
  vibrant_pop: { filter: "saturate(1.45) contrast(1.1) brightness(1.04)" },
  warm_contrast: tint("contrast(1.25) saturate(1.1)", "#ff8a3d", 0.22),
  cool_contrast: tint("contrast(1.25) saturate(1.05)", "#3d8aff", 0.22),
  bw_soft: { filter: "grayscale(1) contrast(.9) brightness(1.08)" },
  bw_warm: { filter: "grayscale(1) sepia(.25) contrast(1.1)" },
  selenium: tint("grayscale(1) contrast(1.15)", "#5b6f8f", 0.45, "color"),
  cyanotype: tint("grayscale(1) contrast(1.1)", "#1b4f9c", 0.85, "color"),
  split_tone: tint(
    "grayscale(.85) contrast(1.15)",
    "linear-gradient(180deg,#ff9a3c,#0f8fa0)",
    0.5,
    "color",
  ),
  red_duotone: tint(
    "grayscale(1) contrast(1.2)",
    "linear-gradient(180deg,#ff2a2a,#2a0000)",
    0.85,
    "color",
  ),
  purple_duotone: tint(
    "grayscale(1) contrast(1.2)",
    "linear-gradient(180deg,#c86bff,#22004d)",
    0.85,
    "color",
  ),
  green_duotone: tint(
    "grayscale(1) contrast(1.2)",
    "linear-gradient(180deg,#a8ff6b,#00331a)",
    0.85,
    "color",
  ),
  gold_duotone: tint(
    "grayscale(1) contrast(1.2)",
    "linear-gradient(180deg,#ffd27a,#3a2400)",
    0.85,
    "color",
  ),
  vintage_70s: tint(
    "sepia(.35) saturate(1.2) contrast(.9) hue-rotate(-8deg)",
    "#ff9a3c",
    0.25,
    "soft-light",
    { grain: true, vignette: 0.4 },
  ),
  y2k_digicam: tint(
    "saturate(1.3) contrast(1.15) brightness(1.08)",
    "#9fd4ff",
    0.18,
    "soft-light",
    { vignette: 0.2 },
  ),
};

// ---------------------------------------------------------------- text effects
const T = (s: CSS): CSS => s;
export const MORE_TEXT_FX: Record<string, (p: FxProps) => React.ReactNode> = {
  drop_blur: ({ text, t, W, font }) => (
    <div
      style={{
        ...base(W, font),
        opacity: iv(t, [0, 0.4], [0, 1]),
        transform: `translateY(${iv(t, [0, 0.7], [-W * 0.15, 0])}px)`,
        filter: `blur(${iv(t, [0, 0.6], [14, 0])}px)`,
      }}
    >
      {text}
    </div>
  ),
  slide_up_words: ({ text, t, W, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            opacity: iv(t, [i * 0.09, i * 0.09 + 0.35], [0, 1]),
            transform: `translateY(${iv(t, [i * 0.09, i * 0.09 + 0.6], [0.8, 0])}em)`,
          }}
        >
          {w}
        </span>
      ))}
    </Row>
  ),
  slide_right: ({ text, t, W, fps, font }) => {
    const s = sp(t, fps, 0, 16, 0.8);
    return (
      <div
        style={{
          ...base(W, font),
          transform: `translateX(${(1 - s) * W}px)`,
          filter: `blur(${(1 - s) * 12}px)`,
        }}
      >
        {text}
      </div>
    );
  },
  zoom_words: ({ text, t, W, fps, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) => {
        const s = sp(t, fps, i * 0.1, 15, 0.7);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: `scale(${2 - s})`,
              opacity: s,
            }}
          >
            {w}
          </span>
        );
      })}
    </Row>
  ),
  elastic: ({ text, t, W, fps, font }) => (
    <div
      style={{ ...base(W, font), transform: `scale(${sp(t, fps, 0, 5, 0.6)})` }}
    >
      {text}
    </div>
  ),
  swing: ({ text, t, W, font }) => (
    <div
      style={{
        ...base(W, font),
        transformOrigin: "50% 0%",
        transform: `perspective(700px) rotateX(${-90 * Math.exp(-t * 4) * Math.cos(t * 9)}deg)`,
        opacity: iv(t, [0, 0.15], [0, 1]),
      }}
    >
      {text}
    </div>
  ),
  skew_in: ({ text, t, W, font }) => (
    <div
      style={{
        ...base(W, font),
        opacity: iv(t, [0, 0.35], [0, 1]),
        transform: `translateX(${iv(t, [0, 0.55], [-W * 0.2, 0])}px) skewX(${iv(t, [0, 0.7], [-30, 0])}deg)`,
      }}
    >
      {text}
    </div>
  ),
  letter_random: ({ text, t, W, font }) => (
    <div style={base(W, font)}>
      {chars(text).map((c, i) => {
        const d = random(`lr${i}`) * 0.9;
        return (
          <span
            key={i}
            style={{ whiteSpace: "pre", opacity: iv(t, [d, d + 0.25], [0, 1]) }}
          >
            {c}
          </span>
        );
      })}
    </div>
  ),
  letter_drop: ({ text, t, W, fps, font }) => (
    <div style={base(W, font)}>
      {chars(text).map((c, i) => {
        const s = sp(t, fps, i * 0.035, 8, 0.6);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              transform: `translateY(${(1 - s) * -1.5}em)`,
              opacity: Math.min(1, s * 2),
            }}
          >
            {c}
          </span>
        );
      })}
    </div>
  ),
  letter_spin: ({ text, t, W, font }) => (
    <div style={{ ...base(W, font), perspective: 600 }}>
      {chars(text).map((c, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            transform: `rotateY(${iv(t, [i * 0.04, i * 0.04 + 0.5], [90, 0])}deg)`,
            opacity: iv(t, [i * 0.04, i * 0.04 + 0.2], [0, 1]),
          }}
        >
          {c}
        </span>
      ))}
    </div>
  ),
  blur_words: ({ text, t, W, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            opacity: iv(t, [i * 0.15, i * 0.15 + 0.4], [0, 1]),
            filter: `blur(${iv(t, [i * 0.15, i * 0.15 + 0.5], [12, 0])}px)`,
          }}
        >
          {w}
        </span>
      ))}
    </Row>
  ),
  scatter: ({ text, t, W, font }) => (
    <div style={base(W, font)}>
      {chars(text).map((c, i) => {
        const k = iv(t, [0, 1.1], [1, 0], INOUT);
        const dx = (random(`sx${i}`) - 0.5) * W * 0.9 * k;
        const dy = (random(`sy${i}`) - 0.5) * W * 1.2 * k;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              whiteSpace: "pre",
              transform: `translate(${dx}px, ${dy}px) rotate(${(random(`sr${i}`) - 0.5) * 180 * k}deg)`,
              opacity: 1 - k * 0.8,
            }}
          >
            {c}
          </span>
        );
      })}
    </div>
  ),
  wipe_bar: ({ text, t, W, accent, font }) => {
    const k = iv(t, [0, 0.8], [0, 100], INOUT);
    return (
      <div style={{ position: "relative" }}>
        <div style={{ ...base(W, font), clipPath: `inset(0 ${100 - k}% 0 0)` }}>
          {text}
        </div>
        <div
          style={{
            position: "absolute",
            top: "-5%",
            bottom: "-5%",
            left: `${k}%`,
            width: 4,
            background: accent,
            opacity: k < 100 ? 1 : 0,
          }}
        />
      </div>
    );
  },
  diag_reveal: ({ text, t, W, font }) => {
    const k = iv(t, [0, 0.9], [0, 200], INOUT);
    return (
      <div
        style={{
          ...base(W, font),
          clipPath: `polygon(0 0, ${k}% 0, ${k - 100}% 100%, 0 100%)`,
        }}
      >
        {text}
      </div>
    );
  },
  circle_reveal: ({ text, t, W, font }) => (
    <div
      style={{
        ...base(W, font),
        clipPath: `circle(${iv(t, [0, 0.9], [0, 80], INOUT)}% at 50% 50%)`,
      }}
    >
      {text}
    </div>
  ),
  shutter: ({ text, t, W, font }) => {
    const k = iv(t, [0, 0.6], [1, 0], INOUT);
    return (
      <div style={{ position: "relative" }}>
        <div
          style={{
            ...base(W, font),
            clipPath: "inset(0 0 50% 0)",
            transform: `translateX(${-k * W * 0.4}px)`,
            opacity: 1 - k,
          }}
        >
          {text}
        </div>
        <div
          style={{
            ...base(W, font),
            position: "absolute",
            inset: 0,
            clipPath: "inset(50% 0 0 0)",
            transform: `translateX(${k * W * 0.4}px)`,
            opacity: 1 - k,
          }}
        >
          {text}
        </div>
      </div>
    );
  },
  pulse_beat: ({ text, t, W, font }) => (
    <div
      style={{
        ...base(W, font),
        opacity: iv(t, [0, 0.2], [0, 1]),
        transform: `scale(${1 + 0.1 * Math.exp(-((t % 0.5) / 0.5) * 6)})`,
      }}
    >
      {text}
    </div>
  ),
  jitter: ({ text, t, W, fps, font }) => {
    const f = Math.round((t * fps) / 2);
    return (
      <div
        style={{
          ...base(W, font),
          opacity: iv(t, [0, 0.2], [0, 1]),
          transform: `translate(${(random(`jx${f}`) - 0.5) * 6}px, ${(random(`jy${f}`) - 0.5) * 6}px) rotate(${(random(`jr${f}`) - 0.5) * 3}deg)`,
        }}
      >
        {text}
      </div>
    );
  },
  flicker_in: ({ text, t, W, fps, font }) => {
    const f = Math.round(t * fps);
    const on = t > 0.8 || random(`fl${f}`) > 0.55;
    return (
      <div
        style={{
          ...base(W, font),
          opacity: on ? 1 : 0.15,
          filter: on ? "none" : "blur(2px)",
        }}
      >
        {text}
      </div>
    );
  },
  rainbow: ({ text, t, W, font }) => (
    <div
      style={{
        ...base(W, font),
        ...gradText(
          "linear-gradient(90deg,#ff3b3b,#ffb23b,#f4ff3b,#3bff7a,#3bd8ff,#8a3bff,#ff3bd2,#ff3b3b)",
          {
            backgroundSize: "200% 100%",
            backgroundPosition: `${(t * 60) % 200}% 0`,
          },
        ),
        filter: "drop-shadow(0 3px 10px rgba(0,0,0,.5))",
        opacity: iv(t, [0, 0.4], [0, 1]),
      }}
    >
      {text}
    </div>
  ),
  glow_breathe: ({ text, t, W, accent, font }) => {
    const g = 10 + 14 * (0.5 + 0.5 * Math.sin(t * 3));
    return (
      <div
        style={{
          ...base(W, font),
          opacity: iv(t, [0, 0.5], [0, 1]),
          textShadow: `0 0 ${g}px ${accent}, 0 0 ${g * 2}px ${accent}`,
        }}
      >
        {text}
      </div>
    );
  },
  box_wipe: ({ text, t, W, accent, font }) => {
    const a = iv(t, [0, 0.4], [0, 100], INOUT);
    const b = iv(t, [0.4, 0.8], [0, 100], INOUT);
    return (
      <div style={{ position: "relative", display: "inline-block" }}>
        <div style={{ ...base(W, font), opacity: t > 0.4 ? 1 : 0 }}>{text}</div>
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${b}%`,
            right: `${100 - a}%`,
            background: accent,
          }}
        />
      </div>
    );
  },
  brackets: ({ text, t, W, accent, font }) => {
    const k = iv(t, [0, 0.6], [0, 1], INOUT);
    const br = T({
      ...base(W, font),
      color: accent,
      fontWeight: 300,
      textShadow: "none",
    });
    return (
      <div style={{ display: "flex", alignItems: "center", gap: W * 0.02 }}>
        <span
          style={{ ...br, transform: `translateX(${(1 - k) * W * 0.25}px)` }}
        >
          [
        </span>
        <span
          style={{
            ...base(W, font),
            opacity: iv(t, [0.45, 0.8], [0, 1]),
            maxWidth: `${k * 100}%`,
            overflow: "hidden",
            whiteSpace: "nowrap",
            fontSize: W * 0.07,
          }}
        >
          {text}
        </span>
        <span
          style={{ ...br, transform: `translateX(${-(1 - k) * W * 0.25}px)` }}
        >
          ]
        </span>
      </div>
    );
  },
  slot_roll: ({ text, t, W, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) => {
        const k = iv(
          t,
          [i * 0.18, i * 0.18 + 0.5],
          [1, 0],
          Easing.out(Easing.back(1.6)),
        );
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              overflow: "hidden",
              height: "1.2em",
            }}
          >
            <span
              style={{
                display: "inline-block",
                transform: `translateY(${k * -300}%)`,
                filter: `blur(${Math.abs(k) * 6}px)`,
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </Row>
  ),
  typewriter_box: ({ text, t, W, fps }) => {
    const c = chars(text);
    const n = Math.min(c.length, Math.floor(t * 18));
    return (
      <div
        style={{
          background: "rgba(0,0,0,.8)",
          padding: `${W * 0.015}px ${W * 0.03}px`,
          border: "1px solid rgba(0,255,170,.5)",
        }}
      >
        <div
          style={{
            ...base(W, "JetBrains Mono, ui-monospace, monospace"),
            fontWeight: 500,
            fontSize: W * 0.055,
            color: "#7dffcf",
            textShadow: "0 0 10px rgba(0,255,170,.6)",
            textAlign: "left",
          }}
        >
          {"> "}
          {c.slice(0, n).join("")}
          <span style={{ opacity: Math.floor((t * fps) / 12) % 2 ? 0 : 1 }}>
            █
          </span>
        </div>
      </div>
    );
  },
  handwrite: ({ text, t, W }) => (
    <div
      style={{
        ...base(W, "Dancing Script, cursive"),
        fontWeight: 700,
        fontSize: W * 0.11,
        clipPath: `inset(0 ${100 - iv(t, [0, 1.6], [0, 100], Easing.inOut(Easing.quad))}% 0 0)`,
      }}
    >
      {text}
    </div>
  ),
  echo_trail: ({ text, t, W, font }) => (
    <div style={{ position: "relative" }}>
      {[4, 3, 2, 1, 0].map((k) => (
        <div
          key={k}
          style={{
            ...base(W, font),
            position: k ? "absolute" : "relative",
            inset: 0,
            opacity: k
              ? 0.18 * (5 - k) * iv(t, [0, 0.4], [0, 1])
              : iv(t, [0, 0.4], [0, 1]),
            transform: `translateY(${iv(t, [0, 0.9], [W * 0.12, 0]) + k * iv(t, [0, 0.9], [W * 0.05, W * 0.012])}px)`,
          }}
        >
          {text}
        </div>
      ))}
    </div>
  ),
  depth_3d: ({ text, t, W, accent, font }) => {
    const n = 10;
    const sh = Array.from(
      { length: n },
      (_, i) => `0 ${i + 1}px 0 ${i < n - 1 ? accent : "rgba(0,0,0,.5)"}`,
    ).join(",");
    return (
      <div
        style={{
          ...base(W, font),
          textShadow: sh,
          transform: `perspective(700px) rotateX(${iv(t, [0, 0.8], [60, 18])}deg) scale(${iv(t, [0, 0.8], [0.6, 1])})`,
          opacity: iv(t, [0, 0.3], [0, 1]),
        }}
      >
        {text}
      </div>
    );
  },
  outline_stack: ({ text, t, W, font }) => (
    <div style={{ position: "relative" }}>
      {[3, 2, 1].map((k) => (
        <div
          key={k}
          style={{
            ...base(W, font),
            position: "absolute",
            inset: 0,
            color: "transparent",
            textShadow: "none",
            WebkitTextStroke: "1.5px rgba(255,255,255,.7)",
            transform: `translateY(${-k * iv(t, [0, 0.8], [0, W * 0.025])}px)`,
            opacity: 0.9 - k * 0.2,
          }}
        >
          {text}
        </div>
      ))}
      <div
        style={{
          ...base(W, font),
          position: "relative",
          opacity: iv(t, [0.3, 0.7], [0, 1]),
        }}
      >
        {text}
      </div>
    </div>
  ),
  news_ticker: ({ text, t, W, accent }) => (
    <div
      style={{
        width: "100%",
        display: "flex",
        alignItems: "stretch",
        overflow: "hidden",
        transform: `translateX(${iv(t, [0, 0.4], [-W, 0])}px)`,
      }}
    >
      <div
        style={{
          ...base(W),
          fontSize: W * 0.04,
          background: accent,
          color: "#111",
          textShadow: "none",
          padding: `${W * 0.012}px ${W * 0.02}px`,
          flex: "none",
        }}
      >
        MỚI
      </div>
      <div
        style={{ flex: 1, overflow: "hidden", background: "rgba(0,0,0,.75)" }}
      >
        <div
          style={{
            ...base(W),
            fontSize: W * 0.045,
            fontWeight: 600,
            whiteSpace: "nowrap",
            textAlign: "left",
            padding: `${W * 0.01}px 0`,
            transform: `translateX(${W * 0.7 - t * W * 0.22}px)`,
          }}
        >
          {text} · {text}
        </div>
      </div>
    </div>
  ),
  sticker: ({ text, t, W, fps, font }) => {
    const s = sp(t, fps, 0, 10, 0.6);
    return (
      <div
        style={{
          ...base(W, font),
          color: "#111",
          textShadow: "none",
          WebkitTextStroke: `${W * 0.025}px #fff`,
          filter: "drop-shadow(0 6px 10px rgba(0,0,0,.45))",
          transform: `rotate(-5deg) scale(${s})`,
        }}
      >
        {text}
      </div>
    );
  },
  bubble: ({ text, t, W, fps }) => {
    const s = sp(t, fps, 0, 10, 0.6);
    return (
      <div
        style={{
          position: "relative",
          background: "#fff",
          borderRadius: W * 0.05,
          padding: `${W * 0.02}px ${W * 0.04}px`,
          transform: `scale(${s})`,
          transformOrigin: "20% 100%",
          boxShadow: "0 10px 30px rgba(0,0,0,.35)",
        }}
      >
        <div
          style={{
            ...base(W),
            color: "#111",
            textShadow: "none",
            fontSize: W * 0.06,
          }}
        >
          {text}
        </div>
        <div
          style={{
            position: "absolute",
            left: "16%",
            bottom: -W * 0.03,
            width: 0,
            height: 0,
            borderLeft: `${W * 0.03}px solid transparent`,
            borderRight: `${W * 0.03}px solid transparent`,
            borderTop: `${W * 0.04}px solid #fff`,
          }}
        />
      </div>
    );
  },
  hashtag: ({ text, t, W, fps, accent }) => (
    <Row>
      {words(text).map((w, i) => {
        const s = sp(t, fps, i * 0.12, 12, 0.6);
        return (
          <span
            key={i}
            style={{
              ...base(W),
              fontSize: W * 0.05,
              display: "inline-block",
              background: "rgba(0,0,0,.6)",
              border: `1px solid ${accent}`,
              color: accent,
              borderRadius: 99,
              padding: `${W * 0.006}px ${W * 0.022}px`,
              margin: W * 0.006,
              textShadow: "none",
              transform: `scale(${s})`,
            }}
          >
            #{w.toLowerCase()}
          </span>
        );
      })}
    </Row>
  ),
  badge_circle: ({ text, t, W, fps, accent }) => {
    const s = sp(t, fps, 0, 9, 0.6);
    return (
      <div
        style={{
          width: W * 0.42,
          height: W * 0.42,
          borderRadius: "50%",
          background: accent,
          display: "grid",
          placeItems: "center",
          transform: `rotate(${-12 + 12 * s}deg) scale(${s})`,
          boxShadow: "0 10px 30px rgba(0,0,0,.4)",
        }}
      >
        <div
          style={{
            ...base(W),
            color: "#111",
            textShadow: "none",
            fontSize: W * 0.055,
            padding: "0 12%",
          }}
        >
          {text}
        </div>
      </div>
    );
  },
  underline_slide: ({ text, t, W, accent, font }) => (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      <div
        style={{
          height: W * 0.018,
          background: accent,
          width: `${iv(t, [0, 0.5], [0, 100], INOUT)}%`,
          marginBottom: W * 0.01,
        }}
      />
      <div style={{ overflow: "hidden" }}>
        <div
          style={{
            ...base(W, font),
            transform: `translateY(${iv(t, [0.3, 0.8], [110, 0])}%)`,
          }}
        >
          {text}
        </div>
      </div>
    </div>
  ),
  gradient_wipe: ({ text, t, W, accent, font }) => (
    <div
      style={{
        ...base(W, font),
        ...gradText(
          `linear-gradient(90deg, #fff 0%, #fff ${iv(t, [0, 1.2], [0, 100])}%, ${accent} ${iv(t, [0, 1.2], [0, 100]) + 10}%, transparent ${iv(t, [0, 1.2], [0, 100]) + 25}%)`,
        ),
        filter: "drop-shadow(0 3px 12px rgba(0,0,0,.5))",
      }}
    >
      {text}
    </div>
  ),
};
Object.assign(FX_Y, { news_ticker: 0.72, hashtag: 0.62 });

// register
Object.assign(TRANSITIONS, MORE_TRANSITIONS);
Object.assign(CAMERAS, MORE_CAMERAS);
Object.assign(GRADES, MORE_GRADES);
Object.assign(TEXT_FX, MORE_TEXT_FX);
