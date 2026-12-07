// Third batch of the style library (Nov 2026): grows every section past 200.
// more.tsx imports this file; it registers its entries into the maps of fx.tsx.
// Each map keeps one entry per line at two-space indent: render.mjs reads the keys from the source.
import React from "react";
import { AbsoluteFill, random } from "remotion";
import {
  base,
  CAMERAS,
  chars,
  ease01 as e,
  FX_Y,
  GRADES,
  gradText,
  INOUT,
  iv,
  LOOKS,
  OUT,
  Row,
  shake,
  sp,
  TEXT_FX,
  TRANSITIONS,
  words,
} from "./fx";
import type { Cam, CSS, FxProps, Grade, TStyle } from "./fx";

const sin = (p: number) => Math.sin(Math.PI * p);
const mask = (m: string): CSS => ({ maskImage: m, WebkitMaskImage: m });

// ---------------------------------------------------------------- grades
const g = (
  filter: string,
  bg?: string,
  opacity = 0.3,
  blend: CSS["mixBlendMode"] = "soft-light",
  vignette?: number,
  grain?: boolean,
): Grade => ({
  filter,
  ...(bg ? { overlay: { bg, blend, opacity } } : {}),
  ...(vignette ? { vignette } : {}),
  ...(grain ? { grain } : {}),
});
const lin = (a: string, b: string) => `linear-gradient(180deg,${a},${b})`;
const duo = (a: string, b: string) =>
  g("grayscale(1) contrast(1.2)", lin(a, b), 0.85, "color");

export const EXTRA_GRADES: Record<string, Grade> = {
  portra_160: g("saturate(.92) contrast(.96) brightness(1.05)", "#ffd9b8", 0.22),
  portra_800: g("saturate(1.08) contrast(1.02) brightness(1.02)", "#ffb98a", 0.25, "soft-light", 0, true),
  kodak_gold: g("sepia(.15) saturate(1.25) contrast(1.05)", "#ffc24a", 0.3),
  ultramax: g("saturate(1.3) contrast(1.1)", "#ff9e3d", 0.2),
  ektachrome: g("saturate(1.2) contrast(1.12)", "#3d8bff", 0.18),
  fuji_400h: g("saturate(.9) contrast(.95) brightness(1.06)", "#9fe8d0", 0.25),
  fuji_c200: g("saturate(1.1) contrast(1.04)", "#6be08a", 0.18, "soft-light", 0, true),
  eterna: g("saturate(.72) contrast(.92) brightness(1.02)", "#2f8f8a", 0.22),
  classic_neg: g("saturate(.95) contrast(1.15)", lin("#2d6b5f", "#e0a060"), 0.3),
  nostalgic_neg: g("sepia(.2) saturate(1.05) contrast(1.05)", "#ffb070", 0.3, "soft-light", 0.3),
  provia: g("saturate(1.12) contrast(1.08) brightness(1.02)"),
  astia: g("saturate(1.02) contrast(.94) brightness(1.04)", "#ffe0d0", 0.18),
  acros: g("grayscale(1) contrast(1.25) brightness(1.02)", undefined, 0.3, "soft-light", 0, true),
  ilford_delta: g("grayscale(1) contrast(1.45) brightness(.98)", undefined, 0.3, "soft-light", 0.3),
  ilford_panf: g("grayscale(1) contrast(1.1) brightness(1.08)"),
  lomo_purple: g("saturate(1.25) hue-rotate(-25deg) contrast(1.1)", "#b04dff", 0.3, "soft-light", 0.4),
  cinestill_50d: g("saturate(1.1) contrast(1.05) brightness(1.05)", "#7fc4ff", 0.2),
  agfa_ultra: g("saturate(1.45) contrast(1.12)", "#ff3d3d", 0.12),
  kodak_vision: g("saturate(.95) contrast(1.08)", lin("#1f5f73", "#f0a35a"), 0.32),
  technicolor: g("saturate(1.55) contrast(1.15) brightness(1.02)", "#ff4d6d", 0.12),
  western_dust: g("sepia(.45) saturate(1.1) contrast(1.12)", "#d48a3c", 0.35, "soft-light", 0.35),
  heist_cool: g("saturate(.8) contrast(1.15)", lin("#1b3a5c", "#6aa0c8"), 0.4),
  romcom_warm: g("saturate(1.15) brightness(1.06) contrast(.98)", "#ff9fb0", 0.25),
  horror_green: g("saturate(.6) contrast(1.25) brightness(.9)", "#2f6b2a", 0.45, "soft-light", 0.5),
  thriller_steel: g("saturate(.55) contrast(1.2)", "#5a7d94", 0.4),
  war_desat: g("saturate(.35) contrast(1.3) brightness(.95)", "#8a7a5a", 0.3, "soft-light", 0.4, true),
  musical_pop: g("saturate(1.6) contrast(1.08) brightness(1.04)", lin("#ff4fd8", "#4fd8ff"), 0.22),
  space_cold: g("saturate(.85) contrast(1.15) brightness(.95)", lin("#0b1d4a", "#4fb0ff"), 0.4, "soft-light", 0.4),
  dystopia_yellow: g("saturate(.8) contrast(1.15) sepia(.3)", "#e8c23a", 0.4),
  summer_film: g("saturate(1.2) brightness(1.06)", lin("#ffd36b", "#ff7a59"), 0.3),
  indie_faded: g("saturate(.8) contrast(.85) brightness(1.08)", "#d8c8ff", 0.25, "soft-light", 0, true),
  anime_bright: g("saturate(1.45) brightness(1.1) contrast(1.05)", lin("#7fd0ff", "#fff3b0"), 0.25),
  k_drama_soft: g("saturate(.95) contrast(.92) brightness(1.08)", "#ffd8e0", 0.25),
  hk_neon: g("saturate(1.35) contrast(1.15)", lin("#00a86b", "#ff2d6f"), 0.32, "soft-light", 0.45),
  nordic_noir: g("saturate(.45) contrast(1.15) brightness(.95)", "#3a6070", 0.4),
  bollywood_rich: g("saturate(1.5) contrast(1.12)", lin("#ff7a00", "#c2185b"), 0.25),
  dawn_pink: g("saturate(1.05) brightness(1.05)", lin("#ffb3c8", "#ffd7a0"), 0.35),
  morning_mist: g("saturate(.8) contrast(.85) brightness(1.1)", "#dff0ff", 0.35, "screen"),
  noon_bright: g("saturate(1.15) contrast(1.12) brightness(1.08)"),
  overcast: g("saturate(.7) contrast(.9) brightness(1.02)", "#b0c0cc", 0.25),
  storm: g("saturate(.6) contrast(1.25) brightness(.85)", "#2b3e52", 0.45, "soft-light", 0.45),
  after_rain: g("saturate(1.1) contrast(1.05)", lin("#5ab0c8", "#3a7a5a"), 0.3),
  dusk_purple: g("saturate(1.1) contrast(1.05)", lin("#6b4fd8", "#ff8a65"), 0.38),
  twilight: g("saturate(.95) brightness(.95)", lin("#1a237e", "#ff7043"), 0.35, "soft-light", 0.3),
  night_sodium: g("saturate(1.1) contrast(1.15) brightness(.92)", "#ff9d2e", 0.45, "soft-light", 0.4),
  candlelight: g("sepia(.3) saturate(1.2) brightness(.95)", "#ff8a2a", 0.45, "soft-light", 0.5),
  snow_day: g("saturate(.75) brightness(1.12) contrast(.95)", "#cfe8ff", 0.35),
  foggy: g("saturate(.7) contrast(.75) brightness(1.1)", "#e8eef2", 0.35, "screen"),
  spring_bloom: g("saturate(1.15) brightness(1.06)", lin("#ffc0e0", "#b8ff9c"), 0.3),
  summer_heat: g("saturate(1.3) contrast(1.1) brightness(1.04)", "#ffb000", 0.3),
  autumn_leaf: g("saturate(1.15) contrast(1.05) sepia(.2)", lin("#d84315", "#ffb300"), 0.35),
  winter_frost: g("saturate(.7) contrast(1.05) brightness(1.06)", "#9fd4ff", 0.4),
  space_gray: g("saturate(.6) contrast(1.12) brightness(.98)", "#5f6670", 0.3),
  starlight: g("saturate(.85) brightness(1.06)", "#f3e6cf", 0.32),
  midnight_blue: g("saturate(.9) contrast(1.15) brightness(.92)", "#1c2a4f", 0.45, "soft-light", 0.35),
  rose_gold: g("saturate(1.05) brightness(1.04)", lin("#f7c6b4", "#d48a7a"), 0.35),
  sierra_blue: g("saturate(.9) contrast(1.06)", "#8fb3d9", 0.38),
  deep_purple: g("saturate(1.05) contrast(1.1) brightness(.95)", "#5b3a7a", 0.42),
  graphite: g("saturate(.45) contrast(1.2) brightness(.95)", "#3a3d42", 0.3),
  champagne: g("saturate(.95) brightness(1.06) sepia(.12)", "#f2d9a6", 0.32),
  pearl: g("saturate(.85) contrast(.92) brightness(1.1)", lin("#fff5fa", "#e6f0ff"), 0.3, "soft-light"),
  obsidian: g("saturate(.8) contrast(1.35) brightness(.85)", "#101418", 0.3, "soft-light", 0.55),
  chrome_cool: g("saturate(.6) contrast(1.25) brightness(1.04)", lin("#e0f0ff", "#5a6a7a"), 0.35),
  copper: g("sepia(.35) saturate(1.2) contrast(1.08)", "#c46a3a", 0.35),
  bronze: g("sepia(.45) saturate(1.05) contrast(1.1)", "#9a6b2e", 0.35, "soft-light", 0.3),
  jade: g("saturate(1.05) contrast(1.05)", "#2fa37a", 0.35),
  sapphire: g("saturate(1.1) contrast(1.1)", "#1f4fd8", 0.32),
  ruby: g("saturate(1.15) contrast(1.1)", "#c2183a", 0.3, "soft-light", 0.3),
  creamy: g("saturate(.9) contrast(.9) brightness(1.08)", "#fff0d6", 0.35),
  honey: g("saturate(1.15) sepia(.15) brightness(1.04)", "#ffb84d", 0.35),
  latte: g("saturate(.85) sepia(.2) contrast(.95) brightness(1.04)", "#c89f7a", 0.32),
  matcha: g("saturate(.95) brightness(1.04)", "#9cc97a", 0.35),
  oat: g("saturate(.75) sepia(.15) brightness(1.06) contrast(.92)", "#e6d5b8", 0.35),
  mocha: g("saturate(.85) sepia(.3) contrast(1.05) brightness(.96)", "#7a5038", 0.35, "soft-light", 0.3),
  berry: g("saturate(1.2) contrast(1.05)", lin("#c2185b", "#7b1fa2"), 0.3),
  citrus: g("saturate(1.35) brightness(1.06)", lin("#ffe14d", "#7cd94a"), 0.3),
  cotton_candy: g("saturate(1.05) brightness(1.08) contrast(.95)", lin("#ffb8e6", "#b8e1ff"), 0.4),
  bubblegum: g("saturate(1.3) brightness(1.05)", "#ff6fb5", 0.3),
  lilac: g("saturate(.9) brightness(1.06)", "#c9a6ff", 0.38),
  sky_pop: g("saturate(1.25) contrast(1.05) brightness(1.04)", "#4fc3ff", 0.28),
  coral: g("saturate(1.15) brightness(1.04)", "#ff7f6b", 0.32),
  butter: g("saturate(1.05) brightness(1.08)", "#ffe98a", 0.35),
  mint_cream: g("saturate(.9) brightness(1.08) contrast(.95)", "#c6ffe6", 0.38),
  clean_feed: g("saturate(1.08) contrast(1.08) brightness(1.05)", "#ffffff", 0.08),
  pink_blue_duo: duo("#ff7ad9", "#1a2a8a"),
  teal_magenta_duo: duo("#00e5d4", "#9c007a"),
  navy_peach_duo: duo("#ffc4a3", "#14204a"),
  black_lime_duo: duo("#c6ff3d", "#0a0a0a"),
  violet_yellow_duo: duo("#ffe14d", "#3a0a6b"),
  cyan_red_duo: duo("#4ff0ff", "#a8001a"),
  brown_cream_duo: duo("#fff1d6", "#4a2a14"),
  mono_blue: duo("#d6ecff", "#0a2a5a"),
  infrared: g("hue-rotate(180deg) saturate(1.6) contrast(1.1)", "#ff3da8", 0.3),
  thermal: g("grayscale(1) contrast(1.4)", "linear-gradient(0deg,#1a0066,#d4006b 40%,#ff8a00 70%,#ffe600)", 0.75, "color"),
  night_vision: g("grayscale(1) contrast(1.3) brightness(1.15)", "#39ff6b", 0.7, "multiply", 0.6, true),
  xray: g("grayscale(1) invert(1) contrast(1.3)", "#7ad4ff", 0.4, "multiply"),
  halation: g("contrast(1.1) saturate(1.05)", "radial-gradient(circle at 50% 40%, rgba(255,80,40,.6), transparent 70%)", 0.5, "screen", 0, true),
  dream_glow: g("brightness(1.1) contrast(.9) saturate(1.1)", "radial-gradient(circle, rgba(255,255,255,.7), transparent 75%)", 0.45, "soft-light", 0.25),
  hdr_soft: g("contrast(1.18) saturate(1.2) brightness(1.03)", undefined, 0.3, "soft-light", 0.2),
  bloom_warm: g("brightness(1.08) saturate(1.15)", "radial-gradient(circle at 50% 50%, rgba(255,190,120,.8), transparent 70%)", 0.4, "screen"),
  sunrise_gold: g("saturate(1.1) brightness(1.05)", lin("#ffcf6b", "#ff8a4a"), 0.32, "soft-light", 0.2),
  sea_glass: g("saturate(.85) brightness(1.06)", lin("#a8f0e0", "#5fb0c8"), 0.35),
  velvet_red: g("saturate(1.1) contrast(1.12) brightness(.95)", "#8a0f2a", 0.35, "soft-light", 0.4),
  ash_gray: g("saturate(.3) contrast(1.05) brightness(1.02)", "#9aa0a6", 0.25),
  teal_orange_soft: g("contrast(1.04) saturate(1.08)", lin("#2a9d9d", "#ffa060"), 0.28),
};

// ---------------------------------------------------------------- camera moves (u = 0..1, t = seconds, d = shot length)
const EIN = (u: number) => u * u * u;
const S = (u: number) => INOUT(u);
const sc = (k: number) => `scale(${k})`;
const tr = (x: number, y: number) => `translate(${x}%, ${y}%)`;
const P = "perspective(1400px)";
const noise = (seed: string, t: number, rate: number) => {
  // smooth value noise in -0.5..0.5
  const i = Math.floor(t * rate);
  const f = t * rate - i;
  const a = random(`${seed}${i}`) - 0.5;
  const b = random(`${seed}${i + 1}`) - 0.5;
  return a + (b - a) * (f * f * (3 - 2 * f));
};
const pulse = (t: number, period: number, k: number) => {
  const ph = (t % period) / period;
  return k * Math.exp(-ph * 9);
};
const stepz = (u: number, n: number, k: number) =>
  Math.floor(Math.min(u * n, n - 0.001) + 1) * (k / n);

export const EXTRA_CAMERAS: Record<
  string,
  (u: number, t: number, d: number) => Cam
> = {
  push_in_ease_in: (u) => ({ transform: sc(1 + 0.22 * EIN(u)) }),
  push_in_linear_strong: (u) => ({ transform: sc(1 + 0.3 * u) }),
  push_in_s_curve: (u) => ({ transform: sc(1 + 0.24 * S(u)) }),
  push_in_late: (u) => ({ transform: sc(1 + 0.25 * iv(u, [0.6, 1], [0, 1])) }),
  push_in_early: (u) => ({ transform: sc(1 + 0.2 * iv(u, [0, 0.35], [0, 1])) }),
  pull_out_ease_in: (u) => ({ transform: sc(1.25 - 0.25 * EIN(u)) }),
  pull_out_s_curve: (u) => ({ transform: sc(1.25 - 0.25 * S(u)) }),
  pull_out_late: (u) => ({ transform: sc(1.25 - 0.25 * iv(u, [0.6, 1], [0, 1])) }),
  push_pan_left: (u) => ({ transform: `${sc(1.15 + 0.1 * u)} ${tr(4 - 8 * S(u), 0)}` }),
  push_pan_right: (u) => ({ transform: `${sc(1.15 + 0.1 * u)} ${tr(-4 + 8 * S(u), 0)}` }),
  push_pan_up: (u) => ({ transform: `${sc(1.15 + 0.1 * u)} ${tr(0, 4 - 8 * S(u))}` }),
  push_pan_down: (u) => ({ transform: `${sc(1.15 + 0.1 * u)} ${tr(0, -4 + 8 * S(u))}` }),
  pull_pan_left: (u) => ({ transform: `${sc(1.3 - 0.12 * u)} ${tr(5 - 10 * S(u), 0)}` }),
  pull_pan_right: (u) => ({ transform: `${sc(1.3 - 0.12 * u)} ${tr(-5 + 10 * S(u), 0)}` }),
  pull_pan_up: (u) => ({ transform: `${sc(1.3 - 0.12 * u)} ${tr(0, 5 - 10 * S(u))}` }),
  pull_pan_down: (u) => ({ transform: `${sc(1.3 - 0.12 * u)} ${tr(0, -5 + 10 * S(u))}` }),
  drift_diag_tl: (u) => ({ transform: `${sc(1.14)} ${tr(3 - 6 * u, 3 - 6 * u)}` }),
  drift_circle: (u) => ({
    transform: `${sc(1.14)} ${tr(4 * Math.cos(u * Math.PI * 2), 4 * Math.sin(u * Math.PI * 2))}`,
  }),
  drift_figure8: (u) => ({
    transform: `${sc(1.14)} ${tr(4 * Math.sin(u * Math.PI * 2), 3 * Math.sin(u * Math.PI * 4))}`,
  }),
  drift_wander: (u, t) => ({
    transform: `${sc(1.15)} ${tr(9 * noise("wx", t, 0.8), 9 * noise("wy", t, 0.8))}`,
  }),
  drift_sway: (u, t) => ({ transform: `${sc(1.12)} ${tr(4 * Math.sin(t * 1.6), 0)}` }),
  drift_bob: (u, t) => ({ transform: `${sc(1.1)} ${tr(0, 3 * Math.sin(t * 2.2))}` }),
  roll_left_push: (u) => ({ transform: `${sc(1.12 + 0.12 * u)} rotate(${-6 * S(u)}deg)` }),
  roll_right_push: (u) => ({ transform: `${sc(1.12 + 0.12 * u)} rotate(${6 * S(u)}deg)` }),
  roll_left_pull: (u) => ({ transform: `${sc(1.3 - 0.14 * u)} rotate(${6 - 6 * S(u)}deg)` }),
  roll_right_pull: (u) => ({ transform: `${sc(1.3 - 0.14 * u)} rotate(${-6 + 6 * S(u)}deg)` }),
  spin_slow_zoom: (u) => ({ transform: `${sc(1.4 + 0.15 * u)} rotate(${40 * u}deg)` }),
  rotate_snap_45: (u) => ({
    transform: `${sc(1.5)} rotate(${45 * iv(u, [0.45, 0.55], [0, 1])}deg)`,
  }),
  rotate_tick: (u) => ({ transform: `${sc(1.25)} rotate(${stepz(u, 4, 16) - 8}deg)` }),
  barrel_roll: (u) => ({
    transform: `${sc(1.45)} rotate(${360 * iv(u, [0.35, 0.65], [0, 1], INOUT)}deg)`,
  }),
  tilt_3d_up: (u) => ({ transform: `${P} ${sc(1.2)} rotateX(${-12 + 12 * S(u)}deg)` }),
  pan_3d_left: (u) => ({ transform: `${P} ${sc(1.25)} rotateY(${-10 + 20 * S(u)}deg)` }),
  pan_3d_right: (u) => ({ transform: `${P} ${sc(1.25)} rotateY(${10 - 20 * S(u)}deg)` }),
  crane_up: (u) => ({
    transform: `${P} ${sc(1.2 + 0.05 * u)} ${tr(0, 6 - 12 * S(u))} rotateX(${8 - 8 * u}deg)`,
  }),
  crane_down: (u) => ({
    transform: `${P} ${sc(1.2 + 0.05 * u)} ${tr(0, -6 + 12 * S(u))} rotateX(${-8 + 8 * u}deg)`,
  }),
  dolly_side: (u) => ({
    transform: `${P} ${sc(1.22)} ${tr(-6 + 12 * S(u), 0)} rotateY(${6 - 12 * S(u)}deg)`,
  }),
  orbit_slow: (u) => ({ transform: `${P} ${sc(1.25)} rotateY(${-8 + 16 * u}deg) rotateZ(${-1 + 2 * u}deg)` }),
  orbit_tilt: (u) => ({
    transform: `${P} ${sc(1.3)} rotateY(${-12 + 24 * S(u)}deg) rotateX(${6 * Math.sin(u * Math.PI)}deg)`,
  }),
  flip_reveal_x: (u) => ({
    transform: `${P} ${sc(1.1)} rotateX(${iv(u, [0, 0.25], [80, 0])}deg)`,
    origin: "50% 100%",
  }),
  flip_reveal_y: (u) => ({
    transform: `${P} ${sc(1.1)} rotateY(${iv(u, [0, 0.25], [-80, 0])}deg)`,
    origin: "0% 50%",
  }),
  perspective_pull: (u) => ({
    transform: `${P} ${sc(1.35 - 0.2 * S(u))} rotateX(${10 - 10 * S(u)}deg)`,
  }),
  tabletop: (u) => ({ transform: `${P} rotateX(25deg) ${sc(1.45 + 0.12 * u)}`, origin: "50% 60%" }),
  car_ride: (u, t) => ({
    transform: `${sc(1.12)} ${tr(0.6 * noise("cx", t, 6), 1.2 * noise("cy", t, 9))} rotate(${0.4 * noise("cr", t, 3)}deg)`,
  }),
  helicopter: (u, t) => ({
    transform: `${sc(1.12)} ${tr(0.5 * Math.sin(t * 60), 0.5 * Math.cos(t * 47))}`,
  }),
  drunk_sway: (u, t) => ({
    transform: `${sc(1.2)} rotate(${5 * Math.sin(t * 1.3)}deg) ${tr(4 * Math.sin(t * 0.9), 2 * Math.sin(t * 1.7))}`,
    filter: `blur(${1.5 + 1.5 * Math.sin(t * 2.1)}px)`,
  }),
  boat_rock: (u, t) => ({ transform: `${sc(1.18)} rotate(${3.5 * Math.sin(t * 1.4)}deg) ${tr(0, 2 * Math.sin(t * 2.8))}` }),
  wind_sway: (u, t) => ({ transform: `${sc(1.12)} skewX(${1.5 * Math.sin(t * 2)}deg) ${tr(2 * Math.sin(t * 2), 0)}` }),
  jolt_start: (u, t) => ({ transform: `${sc(1.12)} ${shake(t, 10 * Math.max(0, 1 - t * 2.5), 7)}` }),
  jolt_end: (u, t, d) => ({ transform: `${sc(1.12)} ${shake(t, 10 * Math.max(0, 1 - (d - t) * 2.5), 8)}` }),
  aftershock: (u, t) => ({ transform: `${sc(1.15)} ${shake(t, 12 * Math.exp(-t * 1.2), 9)}` }),
  tremor_build: (u, t) => ({ transform: `${sc(1.15)} ${shake(t, 9 * u * u, 10)}` }),
  bump_beats: (u, t) => ({ transform: `${sc(1.12)} ${shake(t, 14 * pulse(t, 0.5, 1), 11)}` }),
  pulse_120bpm: (u, t) => ({ transform: sc(1.04 + pulse(t, 0.5, 0.08)) }),
  pulse_90bpm: (u, t) => ({ transform: sc(1.04 + pulse(t, 0.667, 0.1)) }),
  double_pulse: (u, t) => ({
    transform: sc(1.04 + pulse(t, 1, 0.09) + pulse((t + 0.82) % 1, 1, 0.06)),
  }),
  triple_step_in: (u) => ({ transform: sc(1 + stepz(u, 3, 0.36)) }),
  step_in_4: (u) => ({ transform: sc(1 + stepz(u, 4, 0.4)) }),
  step_out_4: (u) => ({ transform: sc(1.5 - stepz(u, 4, 0.4)) }),
  kick_snare: (u, t) => {
    const ph = t % 1;
    return {
      transform: `${sc(1.05 + pulse(t, 1, 0.1))} rotate(${ph > 0.5 ? 2 * Math.exp(-(ph - 0.5) * 9) : 0}deg)`,
    };
  },
  zoom_bounce_elastic: (u, t) => ({
    transform: sc(1.25 - 0.25 * (1 - Math.exp(-t * 4) * Math.cos(t * 14))),
  }),
  zoom_jitter_beat: (u, t) => ({
    transform: `${sc(1.08 + pulse(t, 0.5, 0.06))} ${shake(t, 3 * pulse(t, 0.5, 1), 12)}`,
  }),
  pump_and_drift: (u, t) => ({
    transform: `${sc(1.08 + pulse(t, 0.75, 0.07))} ${tr(-3 + 6 * u, 0)}`,
  }),
  snap_zoom_out: (u) => ({ transform: sc(1.6 - 0.6 * iv(u, [0, 0.12], [0, 1], OUT)) }),
  snap_in_hold_out: (u) => ({
    transform: sc(1 + 0.4 * iv(u, [0.2, 0.26], [0, 1]) - 0.4 * iv(u, [0.74, 0.8], [0, 1])),
  }),
  crash_zoom_tl: (u) => ({ transform: sc(1 + 0.8 * iv(u, [0.4, 0.48], [0, 1])), origin: "25% 25%" }),
  crash_zoom_br: (u) => ({ transform: sc(1 + 0.8 * iv(u, [0.4, 0.48], [0, 1])), origin: "75% 75%" }),
  double_crash: (u) => ({
    transform: sc(1 + 0.3 * iv(u, [0.3, 0.35], [0, 1]) + 0.4 * iv(u, [0.6, 0.65], [0, 1])),
  }),
  zoom_punch_rotate: (u) => {
    const k = iv(u, [0.45, 0.52], [0, 1]);
    return { transform: `${sc(1 + 0.35 * k)} rotate(${-5 * k}deg)` };
  },
  whip_out_left: (u) => {
    const k = iv(u, [0.85, 1], [0, 1], (x) => x * x);
    return { transform: tr(-60 * k, 0), filter: `blur(${30 * k}px)` };
  },
  whip_in_left: (u) => {
    const k = iv(u, [0, 0.15], [1, 0]);
    return { transform: tr(60 * k, 0), filter: `blur(${30 * k}px)` };
  },
  rack_focus_mid: (u) => ({
    transform: sc(1.08),
    filter: `blur(${8 * Math.max(0, 1 - Math.abs(u - 0.5) * 5)}px)`,
  }),
  blur_breathe: (u, t) => ({
    transform: sc(1.06 + 0.03 * Math.sin(t * 2)),
    filter: `blur(${2 + 2 * Math.sin(t * 2)}px)`,
  }),
  blur_pulse_beat: (u, t) => ({
    transform: sc(1.05 + pulse(t, 0.5, 0.06)),
    filter: `blur(${8 * pulse(t, 0.5, 1)}px)`,
  }),
  defocus_end: (u) => ({
    transform: sc(1.05 + 0.08 * u),
    filter: `blur(${iv(u, [0.65, 1], [0, 14])}px)`,
  }),
  motion_blur_pan: (u) => {
    const v = Math.sin(u * Math.PI);
    return { transform: `${sc(1.3)} ${tr(-10 + 20 * S(u), 0)}`, filter: `blur(${5 * v}px)` };
  },
  zoom_blur_in: (u) => ({
    transform: sc(1 + 0.35 * EIN(u)),
    filter: `blur(${10 * EIN(u)}px)`,
  }),
  soft_glow_push: (u) => ({
    transform: sc(1 + 0.12 * u),
    filter: `brightness(${1 + 0.25 * u}) contrast(${1 - 0.1 * u})`,
  }),
  dream_drift_blur: (u, t) => ({
    transform: `${sc(1.15)} ${tr(3 * Math.sin(t * 0.8), 2 * Math.cos(t * 0.6))}`,
    filter: `blur(${1.5 + Math.sin(t * 1.4)}px) brightness(1.08)`,
  }),
  stutter_steps: (u) => ({ transform: sc(1 + 0.2 * (Math.floor(u * 10) / 10)) }),
  strobe_zoom: (u, t) => ({
    transform: sc(1 + 0.15 * u),
    filter: `brightness(${Math.floor(t * 8) % 2 ? 1 : 1.35})`,
  }),
  flash_push: (u) => ({
    transform: sc(1.08 + 0.1 * u),
    filter: `brightness(${1 + 2 * iv(u, [0, 0.12], [1, 0])})`,
  }),
  exposure_rise: (u) => ({ transform: sc(1.05), filter: `brightness(${0.6 + 0.45 * S(u)})` }),
  fade_in_black: (u) => ({ transform: sc(1.04 + 0.06 * u), filter: `brightness(${iv(u, [0, 0.3], [0, 1])})` }),
  fade_out_black: (u) => ({ transform: sc(1.04 + 0.06 * u), filter: `brightness(${iv(u, [0.7, 1], [1, 0])})` }),
  bw_to_color: (u) => ({ transform: sc(1.04 + 0.08 * u), filter: `grayscale(${iv(u, [0.3, 0.7], [1, 0])})` }),
  color_to_bw: (u) => ({ transform: sc(1.04 + 0.08 * u), filter: `grayscale(${iv(u, [0.3, 0.7], [0, 1])})` }),
  reveal_blur_zoom: (u) => ({
    transform: sc(1.4 - 0.3 * iv(u, [0, 0.3], [0, 1])),
    filter: `blur(${iv(u, [0, 0.3], [16, 0])}px)`,
  }),
  reveal_slide_up: (u) => ({ transform: `${tr(0, iv(u, [0, 0.2], [100, 0]))} ${sc(1.05 + 0.05 * u)}` }),
  reveal_drop: (u, t) => ({ transform: tr(0, -100 * Math.exp(-t * 5) * Math.cos(t * 12)) }),
  reveal_scale_pop: (u, t) => ({ transform: sc(Math.min(1.15, 1.1 - 1.1 * Math.exp(-t * 7) * Math.cos(t * 9))) }),
  reveal_rotate_in: (u) => {
    const k = iv(u, [0, 0.25], [1, 0]);
    return { transform: `rotate(${-25 * k}deg) ${sc(1.1 - 0.6 * k)}` };
  },
  exit_slide_up: (u) => ({ transform: `${sc(1.05)} ${tr(0, -100 * iv(u, [0.8, 1], [0, 1], (x) => x * x))}` }),
  exit_shrink: (u) => ({ transform: sc(1.05 - iv(u, [0.75, 1], [0, 1.05], (x) => x * x)) }),
  exit_rotate_out: (u) => {
    const k = iv(u, [0.75, 1], [0, 1], (x) => x * x);
    return { transform: `rotate(${30 * k}deg) ${sc(1.05 - 0.9 * k)}` };
  },
  wobble_skew: (u, t) => ({ transform: `${sc(1.12)} skew(${3 * Math.sin(t * 3)}deg, ${1.5 * Math.cos(t * 2.4)}deg)` }),
  jelly: (u, t) => {
    const k = 0.05 * Math.exp(-((t % 1) * 4)) * Math.sin((t % 1) * 30);
    return { transform: `${sc(1.1)} scale(${1 + k}, ${1 - k})` };
  },
  squash_beat: (u, t) => {
    const k = pulse(t, 0.5, 0.06);
    return { transform: `${sc(1.1)} scale(${1 + k}, ${1 - k})` };
  },
  keystone_left: (u) => ({ transform: `${P} ${sc(1.25)} rotateY(${8 * S(u)}deg)` }),
  keystone_right: (u) => ({ transform: `${P} ${sc(1.25)} rotateY(${-8 * S(u)}deg)` }),
  spiral_in: (u) => ({ transform: `${sc(1.05 + 0.3 * S(u))} rotate(${-12 * S(u)}deg)` }),
  spiral_out: (u) => ({ transform: `${sc(1.35 - 0.3 * S(u))} rotate(${12 - 12 * S(u)}deg)` }),
  push_in_bounce: (u, t) => ({ transform: sc(1 + 0.18 * (1 - Math.exp(-t * 5) * Math.cos(t * 9))) }),
  pull_out_bounce: (u, t) => ({ transform: sc(1.18 - 0.18 * (1 - Math.exp(-t * 5) * Math.cos(t * 9))) }),
  float_tilt: (u, t) => ({ transform: `${P} ${sc(1.18)} rotateX(${3 * Math.sin(t * 1.2)}deg) rotateY(${4 * Math.sin(t * 0.9)}deg)` }),
  swing_pendulum: (u, t) => ({
    transform: `${sc(1.25)} rotate(${6 * Math.sin(t * 2.4) * Math.exp(-t * 0.3)}deg)`,
    origin: "50% -40%",
  }),
};

// ---------------------------------------------------------------- transitions (p = 0..1 across the overlap)
// hard or soft wipe along any angle (0deg = left → right, 90deg = top → bottom)
const wipeAt = (deg: number, soft = 0) => (p: number) => {
  const k = -soft + (100 + 2 * soft) * e(p);
  return { b: mask(`linear-gradient(${deg + 90}deg, #000 ${k - soft}%, transparent ${k + soft}%)`) };
};
// N bars that each wipe in a moment after the previous: a "comb" polygon hanging from one edge
const comb =
  (n: number, from: "top" | "bottom" | "left" | "right", stagger = 0.5) =>
  (p: number): TStyle => {
    const pts: string[] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 100;
      const b = ((i + 1) / n) * 100 + 0.01;
      const local = e((p - (i / n) * stagger) / (1 - stagger)) * 100;
      if (from === "top") pts.push(`${a}% 0%`, `${a}% ${local}%`, `${b}% ${local}%`, `${b}% 0%`);
      if (from === "bottom") pts.push(`${a}% 100%`, `${a}% ${100 - local}%`, `${b}% ${100 - local}%`, `${b}% 100%`);
      if (from === "left") pts.push(`0% ${a}%`, `${local}% ${a}%`, `${local}% ${b}%`, `0% ${b}%`);
      if (from === "right") pts.push(`100% ${a}%`, `${100 - local}% ${a}%`, `${100 - local}% ${b}%`, `100% ${b}%`);
    }
    return { b: { clipPath: `polygon(${pts.join(",")})` } };
  };
// all bars at once (tiled mask)
const tiles = (n: number, vertical: boolean) => (p: number) => {
  const k = 100 * e(p);
  return {
    b: {
      ...mask(`linear-gradient(${vertical ? 90 : 180}deg, #000 ${k}%, transparent ${k}%)`),
      maskSize: vertical ? `${100 / n}% 100%` : `100% ${100 / n}%`,
      WebkitMaskSize: vertical ? `${100 / n}% 100%` : `100% ${100 / n}%`,
    },
  };
};
const shape = (pts: [number, number][], kmax: number, cx = 50, cy = 50) => (p: number) => {
  const k = kmax * e(p);
  return {
    b: {
      clipPath: `polygon(${pts.map(([x, y]) => `${cx + (x - cx) * k}% ${cy + (y - cy) * k}%`).join(",")})`,
    },
  };
};
const ngon = (n: number, rot = -90, rx = 50, ry = 50): [number, number][] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i / n) * 360 + rot) * (Math.PI / 180);
    return [50 + Math.cos(a) * rx, 50 + Math.sin(a) * ry];
  });
const HEART: [number, number][] = Array.from({ length: 40 }, (_, i) => {
  const a = (i / 40) * Math.PI * 2;
  const x = 16 * Math.sin(a) ** 3;
  const y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a);
  return [50 + x * 2.6, 48 - y * 2.6];
});
const CROSS: [number, number][] = [
  [35, 20], [50, 35], [65, 20], [80, 35], [65, 50], [80, 65], [65, 80], [50, 65], [35, 80], [20, 65], [35, 50], [20, 35],
];
// a wipe whose edge is a wave (amp > 0) or a torn edge (jag > 0)
const edgeWipe =
  (vertical: boolean, amp: number, jag: number, waves = 3) =>
  (p: number, seed: number): TStyle => {
    const k = -12 + 124 * e(p);
    const pts: string[] = [];
    const N = 40;
    for (let i = 0; i <= N; i++) {
      const s = (i / N) * 100;
      const off =
        amp * Math.sin((i / N) * Math.PI * 2 * waves + p * 6) +
        jag * (random(`tear${seed}${i}`) - 0.5);
      pts.push(vertical ? `${s}% ${k + off}%` : `${k + off}% ${s}%`);
    }
    const close = vertical ? ["100% 0%", "0% 0%"] : ["0% 100%", "0% 0%"];
    return { b: { clipPath: `polygon(${[...pts, ...close].join(",")})` } };
  };
const slideBlur = (dx: number, dy: number) => (p: number): TStyle => ({
  a: {
    transform: `translate(${-dx * 30 * e(p)}%, ${-dy * 30 * e(p)}%)`,
    filter: `blur(${14 * sin(p)}px)`,
    opacity: 1 - e(p),
  },
  b: {
    transform: `translate(${dx * 30 * (1 - e(p))}%, ${dy * 30 * (1 - e(p))}%)`,
    filter: `blur(${14 * sin(p)}px)`,
    opacity: e(p),
  },
});
const slideFade = (dx: number, dy: number) => (p: number): TStyle => ({
  a: { opacity: 1 - e(p) },
  b: { opacity: e(p), transform: `translate(${dx * 8 * (1 - e(p))}%, ${dy * 8 * (1 - e(p))}%)` },
});
const dip = (color: string) => (p: number): TStyle => ({
  a: { opacity: p < 0.5 ? 1 : 0 },
  b: { opacity: p < 0.5 ? 0 : 1 },
  over: <AbsoluteFill style={{ background: color, opacity: sin(p) }} />,
});
const leak = (bg: string) => (p: number): TStyle => ({
  b: { opacity: e(p) },
  over: (
    <AbsoluteFill
      style={{
        background: bg,
        mixBlendMode: "screen",
        opacity: sin(p),
        transform: `translateX(${-30 + 60 * p}%) scale(1.6)`,
      }}
    />
  ),
});
const ab = (p: number) => ({ a: { opacity: p < 0.5 ? 1 : 0 }, b: { opacity: p < 0.5 ? 0 : 1 } });

export const EXTRA_TRANSITIONS: Record<
  string,
  (p: number, seed: number) => TStyle
> = {
  wipe_angle_30: wipeAt(30),
  wipe_angle_60: wipeAt(60),
  wipe_angle_120: wipeAt(120),
  wipe_angle_150: wipeAt(150),
  wipe_angle_210: wipeAt(210),
  wipe_angle_240: wipeAt(240),
  wipe_angle_300: wipeAt(300),
  wipe_angle_330: wipeAt(330),
  wipe_soft_30: wipeAt(30, 18),
  wipe_soft_60: wipeAt(60, 18),
  wipe_soft_120: wipeAt(120, 18),
  wipe_soft_150: wipeAt(150, 18),
  wipe_soft_210: wipeAt(210, 18),
  wipe_soft_240: wipeAt(240, 18),
  wipe_soft_300: wipeAt(300, 18),
  wipe_soft_330: wipeAt(330, 18),
  bars_down_4: comb(4, "top"),
  bars_down_7: comb(7, "top"),
  bars_down_12: comb(12, "top", 0.6),
  bars_up_4: comb(4, "bottom"),
  bars_up_7: comb(7, "bottom"),
  bars_up_12: comb(12, "bottom", 0.6),
  bars_right_4: comb(4, "left"),
  bars_right_7: comb(7, "left"),
  bars_right_12: comb(12, "left", 0.6),
  bars_left_4: comb(4, "right"),
  bars_left_7: comb(7, "right"),
  bars_left_12: comb(12, "right", 0.6),
  tiles_vertical_6: tiles(6, true),
  tiles_vertical_12: tiles(12, true),
  tiles_horizontal_6: tiles(6, false),
  tiles_horizontal_12: tiles(12, false),
  iris_heart: shape(HEART, 2.6),
  iris_cross: shape(CROSS, 3.2),
  iris_octagon: shape(ngon(8, 22.5), 1.6),
  iris_pentagon: shape(ngon(5), 2.2),
  iris_oval_h: (p) => ({ b: { clipPath: `ellipse(${140 * e(p)}% ${70 * e(p)}% at 50% 50%)` } }),
  iris_oval_v: (p) => ({ b: { clipPath: `ellipse(${70 * e(p)}% ${140 * e(p)}% at 50% 50%)` } }),
  iris_rounded: (p) => ({
    b: { clipPath: `inset(${50 - 50 * e(p)}% ${50 - 50 * e(p)}% round ${12 * (1 - e(p)) + 2}%)` },
  }),
  iris_soft: (p) => ({
    b: mask(`radial-gradient(circle at 50% 50%, #000 ${130 * e(p) - 25}%, transparent ${130 * e(p)}%)`),
  }),
  iris_top: (p) => ({ b: { clipPath: `circle(${150 * e(p)}% at 50% 0%)` } }),
  iris_bottom: (p) => ({ b: { clipPath: `circle(${150 * e(p)}% at 50% 100%)` } }),
  iris_left: (p) => ({ b: { clipPath: `circle(${150 * e(p)}% at 0% 50%)` } }),
  iris_right: (p) => ({ b: { clipPath: `circle(${150 * e(p)}% at 100% 50%)` } }),
  iris_close_open: (p) => ({
    a: { clipPath: `circle(${p < 0.5 ? 75 * (1 - e(p * 2)) : 0}% at 50% 50%)` },
    b: { clipPath: `circle(${p < 0.5 ? 0 : 75 * e((p - 0.5) * 2)}% at 50% 50%)` },
  }),
  iris_inward: (p) => ({
    b: mask(`radial-gradient(circle, transparent ${120 - 125 * e(p)}%, #000 ${123 - 125 * e(p)}%)`),
  }),
  wave_wipe_down: edgeWipe(true, 4, 0),
  wave_wipe_right: edgeWipe(false, 4, 0),
  tear_wipe_down: edgeWipe(true, 0, 6),
  tear_wipe_right: edgeWipe(false, 0, 6),
  liquid_wipe_up: (p, seed) => {
    const r = edgeWipe(true, 6, 0, 2)(1 - p, seed).b as CSS;
    return { a: r, aTop: true };
  },
  blur_slide_down: slideBlur(0, -1),
  blur_slide_left: slideBlur(1, 0),
  blur_slide_right: slideBlur(-1, 0),
  slide_fade_right: slideFade(-1, 0),
  slide_fade_up: slideFade(0, 1),
  slide_fade_down: slideFade(0, -1),
  dip_red: dip("#d0102a"),
  dip_blue: dip("#1440d8"),
  dip_navy: dip("#0b1530"),
  dip_pastel: dip("#ffd6e8"),
  dip_purple: dip("#5b1fa8"),
  pop_in: (p) => ({
    b: { transform: `scale(${Math.max(0, 1 - Math.exp(-p * 7) * Math.cos(p * 10))})`, opacity: Math.min(1, p * 4) },
  }),
  drop_bounce: (p) => ({
    b: { transform: `translateY(${-100 * Math.exp(-p * 6) * Math.abs(Math.cos(p * 9))}%)` },
  }),
  zoom_swap: (p) => ({
    a: { transform: `scale(${1 - e(Math.min(1, p * 2))})`, opacity: p < 0.5 ? 1 : 0 },
    b: { transform: `scale(${e(Math.max(0, p * 2 - 1))})`, opacity: p < 0.5 ? 0 : 1 },
  }),
  swap_3d: (p) => ({
    a: { transform: `perspective(1600px) rotateY(${-90 * e(p)}deg)`, transformOrigin: "100% 50%", opacity: p < 0.5 ? 1 : 0 },
    b: { transform: `perspective(1600px) rotateY(${90 * (1 - e(p))}deg)`, transformOrigin: "0% 50%" },
  }),
  tilt_slide: (p) => ({
    a: { transform: `translateX(${-100 * e(p)}%) rotate(${-8 * e(p)}deg)` },
    b: { transform: `translateX(${100 * (1 - e(p))}%) rotate(${8 * (1 - e(p))}deg)` },
  }),
  fly_corner: (p) => ({
    a: { transform: `translate(${110 * e(p)}%, ${-110 * e(p)}%) rotate(${25 * e(p)}deg) scale(${1 - 0.4 * e(p)})` },
    aTop: true,
  }),
  roll_corner: (p) => ({
    a: { transform: `rotate(${-90 * e(p)}deg)`, transformOrigin: "0% 100%" },
    aTop: true,
  }),
  fall_away: (p) => ({
    a: {
      transform: `translateY(${120 * e(p) ** 2}%) rotate(${18 * e(p)}deg)`,
      transformOrigin: "0% 0%",
    },
    aTop: true,
  }),
  unfold: (p) => ({
    b: { transform: `perspective(1600px) rotateX(${-90 * (1 - e(p))}deg)`, transformOrigin: "50% 0%" },
  }),
  zoom_blur_swap: (p) => ({
    a: { transform: `scale(${1 + 0.8 * e(p)})`, filter: `blur(${18 * e(p)}px)`, opacity: 1 - e(p) },
    b: { transform: `scale(${0.4 + 0.6 * e(p)})`, filter: `blur(${18 * (1 - e(p))}px)`, opacity: e(p) },
  }),
  swirl: (p) => ({
    a: { transform: `rotate(${180 * e(p)}deg) scale(${1 + e(p)})`, filter: `blur(${12 * sin(p)}px)`, opacity: 1 - e(p) },
    b: { transform: `rotate(${-180 * (1 - e(p))}deg) scale(${2 - e(p)})`, filter: `blur(${12 * sin(p)}px)`, opacity: e(p) },
  }),
  rubber_band: (p) => {
    const k = 1 - Math.exp(-p * 6) * Math.cos(p * 14);
    return { b: { transform: `translateX(${100 * (1 - k)}%) scaleX(${1 + 0.3 * Math.abs(1 - k)})` } };
  },
  shrink_card: (p) => ({
    a: {
      transform: `scale(${1 - 0.25 * e(p)}) translateY(${-110 * e(Math.max(0, p * 1.6 - 0.6))}%)`,
      borderRadius: `${60 * e(p)}px`,
      overflow: "hidden",
    },
    aTop: true,
  }),
  rise_card: (p) => ({
    a: { transform: `scale(${1 - 0.1 * e(p)})`, filter: `brightness(${1 - 0.5 * e(p)})` },
    b: { transform: `translateY(${100 * (1 - e(p))}%)`, borderRadius: `${50 * (1 - e(p))}px`, overflow: "hidden" },
  }),
  scale_rotate_left: (p) => ({
    a: { transform: `rotate(${-20 * e(p)}deg) scale(${1 - 0.6 * e(p)})`, opacity: 1 - e(p) },
    b: { transform: `rotate(${20 * (1 - e(p))}deg) scale(${1.6 - 0.6 * e(p)})`, opacity: e(p) },
  }),
  flip_x_short: (p) => {
    const first = p < 0.5;
    const k = first ? e(p * 2) : e((p - 0.5) * 2);
    return {
      a: { transform: `perspective(1400px) rotateX(${90 * k}deg)`, opacity: first ? 1 : 0 },
      b: { transform: `perspective(1400px) rotateX(${-90 * (1 - k)}deg)`, opacity: first ? 0 : 1 },
    };
  },
  fold_up: (p) => ({
    a: { transform: `perspective(1600px) rotateX(${90 * e(p)}deg)`, transformOrigin: "50% 0%" },
    aTop: true,
  }),
  pull_back_reveal: (p) => ({
    a: { transform: `scale(${1 - 0.9 * e(p)})`, filter: `blur(${4 * e(p)}px)`, opacity: 1 - e(Math.max(0, p * 2 - 1)) },
    aTop: true,
  }),
  push_scale: (p) => ({
    a: { transform: `translateX(${-100 * e(p)}%) scale(${1 - 0.2 * e(p)})` },
    b: { transform: `translateX(${100 * (1 - e(p))}%) scale(${0.8 + 0.2 * e(p)})` },
  }),
  chroma_split: (p) => {
    const k = sin(p);
    const f = `drop-shadow(${30 * k}px 0 0 rgba(255,0,60,.8)) drop-shadow(${-30 * k}px 0 0 rgba(0,220,255,.8))`;
    return { a: { opacity: p < 0.5 ? 1 : 0, filter: f }, b: { opacity: p < 0.5 ? 0 : 1, filter: f } };
  },
  glitch_blocks: (p, seed) => {
    const f = Math.floor(p * 14);
    return {
      ...ab(p),
      over: (
        <AbsoluteFill style={{ opacity: sin(p) }}>
          {Array.from({ length: 9 }, (_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${random(`gbx${seed}${f}${i}`) * 80}%`,
                top: `${random(`gby${seed}${f}${i}`) * 95}%`,
                width: `${10 + random(`gbw${seed}${f}${i}`) * 40}%`,
                height: `${1 + random(`gbh${seed}${f}${i}`) * 6}%`,
                background: ["#ff0040", "#00e5ff", "#fff", "#000"][i % 4],
                mixBlendMode: i % 4 < 2 ? "screen" : "normal",
              }}
            />
          ))}
        </AbsoluteFill>
      ),
    };
  },
  vhs_roll: (p) => ({
    a: { transform: `translateY(${-100 * e(p)}%)`, filter: `saturate(${1 + sin(p)}) blur(${2 * sin(p)}px)` },
    b: { transform: `translateY(${100 * (1 - e(p))}%)`, filter: `saturate(${1 + sin(p)}) blur(${2 * sin(p)}px)` },
    over: (
      <AbsoluteFill
        style={{
          background: "repeating-linear-gradient(0deg, rgba(255,255,255,.12) 0 2px, transparent 2px 6px)",
          opacity: sin(p),
        }}
      />
    ),
  }),
  strobe: (p) => {
    const f = Math.floor(p * 10);
    return {
      a: { opacity: p < 0.5 ? 1 : 0 },
      b: { opacity: p < 0.5 ? 0 : 1 },
      over: <AbsoluteFill style={{ background: f % 2 ? "#000" : "#fff", opacity: f % 3 === 0 ? 0.7 * sin(p) : 0 }} />,
    };
  },
  flash_quick: (p) => ({
    ...ab(p),
    over: <AbsoluteFill style={{ background: "#fff", opacity: Math.max(0, 1 - Math.abs(p - 0.5) * 5) }} />,
  }),
  light_leak_cool: leak("radial-gradient(circle at 40% 50%, rgba(80,180,255,.95), rgba(140,80,255,.5) 40%, transparent 70%)"),
  light_leak_rainbow: leak(
    "linear-gradient(100deg, transparent 10%, rgba(255,60,60,.7) 25%, rgba(255,210,60,.7) 38%, rgba(60,255,140,.7) 50%, rgba(60,140,255,.7) 62%, rgba(200,60,255,.7) 75%, transparent 90%)",
  ),
  light_leak_red: leak("radial-gradient(circle at 60% 40%, rgba(255,70,20,.95), rgba(255,160,60,.5) 45%, transparent 75%)"),
  prism: (p) => ({
    b: { opacity: e(p), filter: `hue-rotate(${180 * (1 - e(p))}deg)` },
    a: { filter: `hue-rotate(${180 * e(p)}deg) saturate(${1 + sin(p)})` },
  }),
  film_roll: (p) => ({
    a: { transform: `translateY(${-100 * e(p)}%)` },
    b: { transform: `translateY(${100 * (1 - e(p))}%)` },
    over: (
      <AbsoluteFill style={{ opacity: sin(p) }}>
        <div style={{ position: "absolute", left: 0, right: 0, height: "3%", top: `${100 * (1 - e(p)) - 1.5}%`, background: "#000" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "repeating-linear-gradient(180deg, #000 0 1.2%, transparent 1.2% 3%) left / 4% 100% no-repeat, repeating-linear-gradient(180deg, #000 0 1.2%, transparent 1.2% 3%) right / 4% 100% no-repeat",
          }}
        />
      </AbsoluteFill>
    ),
  }),
  scanline_wipe: (p) => ({
    b: { clipPath: `inset(0 0 ${100 - 100 * e(p)}% 0)` },
    over: (
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: `${100 * e(p)}%`,
          height: 6,
          background: "#7ff",
          boxShadow: "0 0 40px 12px rgba(120,255,255,.8)",
          opacity: sin(p) > 0.05 ? 1 : 0,
        }}
      />
    ),
  }),
  bokeh_flash: (p, seed) => ({
    b: { opacity: e(p) },
    over: (
      <AbsoluteFill style={{ opacity: sin(p), mixBlendMode: "screen" }}>
        {Array.from({ length: 14 }, (_, i) => {
          const r = 6 + random(`bk${seed}${i}`) * 16;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${random(`bx${seed}${i}`) * 100}%`,
                top: `${random(`by${seed}${i}`) * 100 - 20 * p}%`,
                width: `${r}%`,
                aspectRatio: "1",
                borderRadius: "50%",
                transform: "translate(-50%,-50%)",
                background: `radial-gradient(circle, rgba(255,${200 + i * 4},150,.9), transparent 70%)`,
              }}
            />
          );
        })}
      </AbsoluteFill>
    ),
  }),
  sparkle_burst: (p, seed) => ({
    b: { opacity: e(p) },
    over: (
      <AbsoluteFill style={{ opacity: sin(p) }}>
        {Array.from({ length: 24 }, (_, i) => {
          const a = random(`sa${seed}${i}`) * Math.PI * 2;
          const d = 10 + 45 * e(p) * (0.5 + random(`sd${seed}${i}`));
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: `${50 + Math.cos(a) * d}%`,
                top: `${50 + Math.sin(a) * d * 0.56}%`,
                width: 18,
                height: 18,
                transform: `translate(-50%,-50%) rotate(45deg) scale(${1 - 0.5 * p})`,
                background: "#fff",
                boxShadow: "0 0 24px 8px rgba(255,230,160,.9)",
                clipPath: "polygon(50% 0, 60% 40%, 100% 50%, 60% 60%, 50% 100%, 40% 60%, 0 50%, 40% 40%)",
              }}
            />
          );
        })}
      </AbsoluteFill>
    ),
  }),
  luma_dissolve: (p) => ({
    a: { filter: `brightness(${1 + 1.5 * sin(p)})` },
    b: { opacity: e(p), filter: `brightness(${1 + 1.5 * sin(p)})` },
  }),
  sepia_dissolve: (p) => ({
    a: { filter: `sepia(${sin(p)})` },
    b: { opacity: e(p), filter: `sepia(${sin(p)})` },
  }),
  contrast_dissolve: (p) => ({
    a: { filter: `contrast(${1 + 1.2 * sin(p)}) saturate(${1 - 0.6 * sin(p)})` },
    b: { opacity: e(p), filter: `contrast(${1 + 1.2 * sin(p)}) saturate(${1 - 0.6 * sin(p)})` },
  }),
  blur_heavy: (p) => ({
    a: { filter: `blur(${40 * sin(p)}px)`, opacity: p < 0.5 ? 1 : 0 },
    b: { filter: `blur(${40 * sin(p)}px)`, opacity: p < 0.5 ? 0 : 1 },
  }),
  glow_dissolve: (p) => ({
    a: { filter: `brightness(${1 + 0.6 * sin(p)}) blur(${3 * sin(p)}px)` },
    b: { opacity: e(p), filter: `brightness(${1 + 0.6 * sin(p)}) blur(${3 * sin(p)}px)` },
    over: (
      <AbsoluteFill
        style={{ background: "radial-gradient(circle, rgba(255,240,220,.8), transparent 70%)", opacity: 0.6 * sin(p), mixBlendMode: "screen" }}
      />
    ),
  }),
  pixel_blocks: (p, seed) => {
    // CSS clip-path has no union, so B's revealed tiles are mask layers (one per tile)
    const nx = 8;
    const ny = 14;
    const layers: string[] = [];
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++)
        if (random(`pb${seed}${i}-${j}`) < e(p))
          layers.push(`linear-gradient(#000,#000) ${(i / (nx - 1)) * 100}% ${(j / (ny - 1)) * 100}% / ${100 / nx + 0.3}% ${100 / ny + 0.3}% no-repeat`);
    const m = layers.join(",");
    return { b: m ? { mask: m, WebkitMask: m } : { opacity: 0 } };
  },
  tiles_clock: (p) => ({
    b: {
      ...mask(`conic-gradient(from 45deg, #000 ${360 * e(p)}deg, transparent 0)`),
      maskSize: "12.5% 7%",
      WebkitMaskSize: "12.5% 7%",
    },
  }),
  curtain_wave: (p) => {
    const k = 50 * e(p);
    const left: string[] = [];
    const right: string[] = [];
    for (let i = 0; i <= 30; i++) {
      const y = (i / 30) * 100;
      const w = 3 * Math.sin(i / 3 + p * 8) * sin(p);
      left.push(`${50 - k + w}% ${y}%`);
      right.push(`${50 + k + w}% ${100 - y}%`);
    }
    return { b: { clipPath: `polygon(${[...left, ...right].join(",")})` } };
  },
  band_diagonal: (p) => {
    const k = 100 * e(p);
    return { b: { clipPath: `polygon(0% 0%, ${k}% 0%, 100% ${100 - k}%, 100% 100%, ${100 - k}% 100%, 0% ${k}%)` } };
  },
  shutter_close: (p) => {
    const k = p < 0.5 ? e(p * 2) : 1 - e((p - 0.5) * 2);
    return {
      ...ab(p),
      over: (
        <AbsoluteFill>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: `${50 * k}%`, background: "#000" }} />
          <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${50 * k}%`, background: "#000" }} />
        </AbsoluteFill>
      ),
    };
  },
  zoom_into_dot: (p) => ({
    a: { clipPath: `circle(${p < 0.5 ? 80 - 78 * e(p * 2) : 0}% at 50% 50%)`, transform: `scale(${1 + 0.4 * e(p)})` },
    b: { clipPath: `circle(${p < 0.5 ? 0 : 2 + 78 * e((p - 0.5) * 2)}% at 50% 50%)` },
  }),
  slide_stack_up: (p) => ({
    a: { transform: `translateY(${-30 * e(p)}%) scale(${1 - 0.15 * e(p)})`, filter: `brightness(${1 - 0.5 * e(p)})` },
    b: { transform: `translateY(${100 * (1 - e(p))}%)`, boxShadow: "0 -30px 80px rgba(0,0,0,.6)" },
  }),
  whip_diag: (p) => {
    const k = e(p);
    const blur = 30 * sin(p);
    return {
      a: { transform: `translate(${-100 * k}%, ${-60 * k}%)`, filter: `blur(${blur}px)` },
      b: { transform: `translate(${100 * (1 - k)}%, ${60 * (1 - k)}%)`, filter: `blur(${blur}px)` },
    };
  },
  spin_blur_cw: (p) => ({
    a: { transform: `rotate(${90 * e(p)}deg) scale(1.4)`, filter: `blur(${16 * sin(p)}px)`, opacity: p < 0.5 ? 1 : 0 },
    b: { transform: `rotate(${-90 * (1 - e(p))}deg) scale(1.4)`, filter: `blur(${16 * sin(p)}px)`, opacity: p < 0.5 ? 0 : 1 },
  }),
  ripple: (p) => {
    const k = sin(p);
    return {
      a: { transform: `scale(${1 + 0.05 * k}) skewX(${4 * Math.sin(p * 20) * k}deg)`, filter: `blur(${4 * k}px)` },
      b: { opacity: e(p), transform: `scale(${1 + 0.05 * k}) skewX(${4 * Math.sin(p * 20) * k}deg)`, filter: `blur(${4 * k}px)` },
    };
  },
  shake_whip: (p, seed) => {
    const k = sin(p);
    return {
      a: { transform: `translateX(${-80 * e(p)}%) ${shake(p * 6, 10 * k, seed)}`, filter: `blur(${12 * k}px)` },
      b: { transform: `translateX(${80 * (1 - e(p))}%) ${shake(p * 6, 10 * k, seed)}`, filter: `blur(${12 * k}px)` },
    };
  },
};

// ---------------------------------------------------------------- text looks for presets
export const EXTRA_LOOKS: Record<string, { color?: string; stroke?: string; shadow?: string; weight?: number; box?: CSS }> = {
  orange_stroke: { color: "#ff8a00", stroke: "0.07em #000", shadow: "none" },
  pink_stroke: { color: "#ff4fa3", stroke: "0.07em #000", shadow: "none" },
  cyan_stroke: { color: "#3ff0ff", stroke: "0.07em #001a33", shadow: "none" },
  red_stroke: { color: "#ff2d3d", stroke: "0.07em #fff", shadow: "none" },
  lime_box: { color: "#111", shadow: "none", box: { background: "#c6ff3d", padding: "0.12em 0.4em", borderRadius: "0.14em" } },
  blue_box: { color: "#fff", shadow: "none", box: { background: "#1f5bff", padding: "0.12em 0.4em", borderRadius: "0.14em" } },
  pink_box: { color: "#fff", shadow: "none", box: { background: "#ff3d8b", padding: "0.12em 0.4em", borderRadius: "0.5em" } },
  cream: { color: "#fff3dc", shadow: "0 3px 18px rgba(60,30,0,.55)" },
  purple_glow: { color: "#f3e0ff", shadow: "0 0 18px #b04dff, 0 0 42px #7a1fff" },
  white_glow: { color: "#fff", shadow: "0 0 16px rgba(255,255,255,.9), 0 0 40px rgba(255,255,255,.5)" },
  retro_shadow: { color: "#ffe9b0", shadow: "0.05em 0.05em 0 #ff5a36, 0.1em 0.1em 0 #2a1a6b" },
  ink: { color: "#111", shadow: "none", box: { background: "rgba(255,255,255,.88)", padding: "0.1em 0.35em" } },
};

// ---------------------------------------------------------------- text animations
const span = (c: string, style: CSS, key: number) => (
  <span key={key} style={{ display: "inline-block", whiteSpace: "pre", ...style }}>
    {c}
  </span>
);
const PAL = ["#ff4f6d", "#ffb02e", "#ffe14d", "#4fe08a", "#4fc3ff", "#a77bff"];
// Per-character spans grouped by word, so a long line wraps at spaces, never inside a word.
// style(i, n) gets the character index (spaces not counted) and the character count.
const perChar = (
  text: string,
  style: (i: number, n: number, c: string) => CSS,
  glyph: (i: number, c: string) => string = (_, c) => c,
) => {
  const n = chars(text.replace(/ /g, "")).length;
  let i = 0;
  return words(text).map((w, wi) => (
    <React.Fragment key={wi}>
      {wi ? " " : null}
      <span style={{ display: "inline-block", whiteSpace: "nowrap" }}>
        {chars(w).map((c) => {
          const k = i++;
          return span(glyph(k, c), style(k, n, c), k);
        })}
      </span>
    </React.Fragment>
  ));
};

export const EXTRA_TEXT_FX: Record<string, (p: FxProps) => React.ReactNode> = {
  char_fade: ({ text, t, W, font }) => (
    <div style={base(W, font)}>{perChar(text, (i) => ({ opacity: iv(t, [i * 0.05, i * 0.05 + 0.35], [0, 1]) }))}</div>
  ),
  char_blur: ({ text, t, W, font }) => (
    <div style={base(W, font)}>
      {perChar(text, (i) => ({ opacity: iv(t, [i * 0.04, i * 0.04 + 0.3], [0, 1]), filter: `blur(${iv(t, [i * 0.04, i * 0.04 + 0.5], [14, 0])}px)` }))}
    </div>
  ),
  char_scale_down: ({ text, t, W, font }) => (
    <div style={base(W, font)}>
      {perChar(text, (i) => ({ opacity: iv(t, [i * 0.035, i * 0.035 + 0.2], [0, 1]), transform: `scale(${iv(t, [i * 0.035, i * 0.035 + 0.4], [2.4, 1])})` }))}
    </div>
  ),
  char_slide_left: ({ text, t, W, font }) => (
    <div style={base(W, font)}>
      {perChar(text, (i) => ({ opacity: iv(t, [i * 0.03, i * 0.03 + 0.25], [0, 1]), transform: `translateX(${iv(t, [i * 0.03, i * 0.03 + 0.45], [1.2, 0])}em)` }))}
    </div>
  ),
  char_flip_x: ({ text, t, W, font }) => (
    <div style={{ ...base(W, font), perspective: 600 }}>
      {perChar(text, (i) => ({ transform: `rotateX(${iv(t, [i * 0.04, i * 0.04 + 0.5], [-100, 0])}deg)`, opacity: iv(t, [i * 0.04, i * 0.04 + 0.15], [0, 1]) }))}
    </div>
  ),
  char_wave_in: ({ text, t, W, font }) => (
    <div style={base(W, font)}>
      {perChar(text, (i) => {
        const k = iv(t, [i * 0.04, i * 0.04 + 0.8], [1, 0]);
        return { opacity: 1 - k, transform: `translateY(${Math.sin(i * 0.9 + t * 8) * 0.5 * k}em)` };
      })}
    </div>
  ),
  char_color_cascade: ({ text, t, W, accent, font }) => (
    <div style={base(W, font)}>
      {perChar(text, (i) => ({
            opacity: iv(t, [i * 0.04, i * 0.04 + 0.2], [0, 1]),
            color: t < i * 0.04 + 0.45 ? accent : undefined,
            transform: `translateY(${iv(t, [i * 0.04, i * 0.04 + 0.35], [0.4, 0])}em)`,
          }))}
    </div>
  ),
  char_spring_pop: ({ text, t, W, fps, font }) => (
    <div style={base(W, font)}>
      {perChar(text, (i) => {
        const s = sp(t, fps, i * 0.035, 8, 0.5);
        return { transform: `scale(${s})`, opacity: Math.min(1, s * 3) };
      })}
    </div>
  ),
  char_skate: ({ text, t, W, font }) => (
    <div style={base(W, font)}>
      {perChar(text, (i) => {
        const k = iv(t, [i * 0.03, i * 0.03 + 0.4], [1, 0]);
        return { transform: `translateX(${-2 * k}em) skewX(${-30 * k}deg)`, opacity: 1 - k };
      })}
    </div>
  ),
  char_from_center: ({ text, t, W, font }) => {
    return (
      <div style={base(W, font)}>
        {perChar(text, (i, n) => {
          const d = Math.abs(i - (n - 1) / 2) * 0.04;
          return { opacity: iv(t, [d, d + 0.3], [0, 1]), filter: `blur(${iv(t, [d, d + 0.4], [8, 0])}px)` };
        })}
      </div>
    );
  },
  words_alternate: ({ text, t, W, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) =>
        span(w, { opacity: iv(t, [i * 0.12, i * 0.12 + 0.3], [0, 1]), transform: `translateX(${iv(t, [i * 0.12, i * 0.12 + 0.5], [i % 2 ? 1.5 : -1.5, 0])}em)` }, i),
      )}
    </Row>
  ),
  word_fall: ({ text, t, W, fps, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) => {
        const s = sp(t, fps, i * 0.14, 10, 0.8);
        return span(w, { transform: `translateY(${(1 - s) * -3}em) rotate(${(1 - s) * (i % 2 ? 20 : -20)}deg)`, opacity: Math.min(1, s * 2) }, i);
      })}
    </Row>
  ),
  word_blur_up: ({ text, t, W, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) =>
        span(
          w,
          {
            opacity: iv(t, [i * 0.13, i * 0.13 + 0.4], [0, 1]),
            filter: `blur(${iv(t, [i * 0.13, i * 0.13 + 0.5], [10, 0])}px)`,
            transform: `translateY(${iv(t, [i * 0.13, i * 0.13 + 0.6], [0.7, 0])}em)`,
          },
          i,
        ),
      )}
    </Row>
  ),
  word_flip_down: ({ text, t, W, font }) => (
    <Row style={{ ...base(W, font), perspective: 800 }}>
      {words(text).map((w, i) =>
        span(w, { transform: `rotateX(${iv(t, [i * 0.12, i * 0.12 + 0.5], [90, 0])}deg)`, transformOrigin: "50% 0%", opacity: iv(t, [i * 0.12, i * 0.12 + 0.1], [0, 1]) }, i),
      )}
    </Row>
  ),
  word_stretch: ({ text, t, W, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) =>
        span(w, { transform: `scaleX(${iv(t, [i * 0.12, i * 0.12 + 0.45], [3, 1])})`, opacity: iv(t, [i * 0.12, i * 0.12 + 0.2], [0, 1]) }, i),
      )}
    </Row>
  ),
  word_box_cascade: ({ text, t, W, accent, font }) => (
    <Row style={{ ...base(W, font), rowGap: "0.15em" }}>
      {words(text).map((w, i) => {
        const k = iv(t, [i * 0.15, i * 0.15 + 0.3], [0, 1]);
        return span(
          w,
          {
            background: accent,
            color: "#111",
            textShadow: "none",
            padding: "0 0.2em",
            transform: `scale(${0.6 + 0.4 * k})`,
            opacity: k,
          },
          i,
        );
      })}
    </Row>
  ),
  word_highlight_seq: ({ text, t, W, accent, font }) => {
    const w = words(text);
    const cur = Math.floor(t / 0.35);
    return (
      <Row style={base(W, font)}>
        {w.map((x, i) =>
          span(
            x,
            {
              padding: "0 0.15em",
              borderRadius: "0.15em",
              background: i === cur ? accent : "transparent",
              color: i === cur ? "#111" : undefined,
              textShadow: i === cur ? "none" : undefined,
              opacity: iv(t, [0, 0.3], [0, 1]),
            },
            i,
          ),
        )}
      </Row>
    );
  },
  word_zoom_through: ({ text, t, W, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) => {
        const k = iv(t, [i * 0.15, i * 0.15 + 0.5], [1, 0]);
        return span(w, { transform: `scale(${1 + 5 * k})`, opacity: 1 - k, filter: `blur(${12 * k}px)` }, i);
      })}
    </Row>
  ),
  word_cycle: ({ text, t, W, fps, font }) => {
    const w = words(text);
    const per = 0.45;
    const i = Math.min(w.length - 1, Math.floor(t / per));
    const s = sp(t - i * per, fps, 0, 9, 0.5);
    const done = t > w.length * per;
    return (
      <div style={{ ...base(W, font), fontSize: W * (done ? 0.088 : 0.14), transform: `scale(${done ? 1 : s})` }}>
        {done ? text : w[i]}
      </div>
    );
  },
  split_halves: ({ text, t, W, font }) => {
    const k = iv(t, [0, 0.6], [1, 0], INOUT);
    const layer = (top: boolean) => (
      <div
        style={{
          ...base(W, font),
          position: top ? "relative" : "absolute",
          inset: 0,
          clipPath: top ? "inset(0 0 50% 0)" : "inset(50% 0 0 0)",
          transform: `translateX(${(top ? -1 : 1) * 60 * k}%)`,
          opacity: 1 - k,
        }}
      >
        {text}
      </div>
    );
    return (
      <div style={{ position: "relative" }}>
        {layer(true)}
        {layer(false)}
      </div>
    );
  },
  stretch_in: ({ text, t, W, fps, font }) => {
    const s = sp(t, fps, 0, 9, 0.6);
    return <div style={{ ...base(W, font), transform: `scaleX(${s})`, opacity: Math.min(1, s * 2) }}>{text}</div>;
  },
  squash_bounce: ({ text, t, W, font }) => {
    const k = Math.exp(-t * 5) * Math.cos(t * 16);
    return (
      <div style={{ ...base(W, font), transform: `scale(${1 + 0.3 * k}, ${1 - 0.3 * k})`, transformOrigin: "50% 100%", opacity: iv(t, [0, 0.15], [0, 1]) }}>
        {text}
      </div>
    );
  },
  roll_down: ({ text, t, W, font }) => (
    <div style={{ perspective: 900 }}>
      <div style={{ ...base(W, font), transform: `rotateX(${iv(t, [0, 0.7], [-95, 0])}deg)`, transformOrigin: "50% 0%" }}>{text}</div>
    </div>
  ),
  zoom_out_blur: ({ text, t, W, font }) => (
    <div style={{ ...base(W, font), transform: `scale(${iv(t, [0, 0.7], [1.8, 1])})`, filter: `blur(${iv(t, [0, 0.6], [16, 0])}px)`, opacity: iv(t, [0, 0.3], [0, 1]) }}>
      {text}
    </div>
  ),
  plane_rise: ({ text, t, W, font }) => (
    <div style={{ perspective: 700 }}>
      <div
        style={{
          ...base(W, font),
          transform: `rotateX(${iv(t, [0, 1.2], [60, 0])}deg) translateY(${iv(t, [0, 1.2], [60, 0])}%)`,
          transformOrigin: "50% 100%",
          opacity: iv(t, [0, 0.4], [0, 1]),
        }}
      >
        {text}
      </div>
    </div>
  ),
  marquee: ({ text, t, W, font }) => (
    <div style={{ overflow: "hidden", width: W * 0.88 }}>
      <div style={{ ...base(W, font), whiteSpace: "nowrap", transform: `translateX(${60 - t * 22}%)`, textAlign: "left" }}>
        {`${text}   •   ${text}   •   ${text}`}
      </div>
    </div>
  ),
  split_flap: ({ text, t, W, font }) => {
    const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    return (
      <div style={{ ...base(W, font), fontFamily: "var(--fx-font, 'Space Mono')", fontSize: W * 0.07 }}>
        {perChar(
          text,
          () => ({ background: "rgba(0,0,0,.55)", margin: "0 0.03em", padding: "0 0.05em", borderRadius: "0.08em" }),
          (i, c) => (t > 0.15 + i * 0.05 ? c : ABC[Math.floor(random(`sf${i}${Math.floor(t * 20)}`) * ABC.length)]),
        )}
      </div>
    );
  },
  redact_reveal: ({ text, t, W, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) => {
        const k = iv(t, [0.2 + i * 0.15, 0.5 + i * 0.15], [1, 0], INOUT);
        return (
          <span key={i} style={{ position: "relative", display: "inline-block", whiteSpace: "pre" }}>
            {w}
            <span style={{ position: "absolute", left: 0, top: "12%", bottom: "8%", width: `${100 * k}%`, right: "auto", background: "#000" }} />
          </span>
        );
      })}
    </Row>
  ),
  glitch_slice: ({ text, t, W, font }) => {
    const k = iv(t, [0, 0.8], [1, 0]);
    const f = Math.floor(t * 20);
    return (
      <div style={{ position: "relative" }}>
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              ...base(W, font),
              position: i ? "absolute" : "relative",
              inset: 0,
              clipPath: `inset(${i * 25}% 0 ${75 - i * 25}% 0)`,
              transform: `translateX(${(random(`gs${i}${f}`) - 0.5) * 40 * k}%)`,
            }}
          >
            {text}
          </div>
        ))}
      </div>
    );
  },
  chromatic_settle: ({ text, t, W, font }) => {
    const k = iv(t, [0, 0.9], [1, 0]);
    return (
      <div
        style={{
          ...base(W, font),
          textShadow: `${0.12 * k}em 0 0 rgba(255,0,70,.9), ${-0.12 * k}em 0 0 rgba(0,230,255,.9), 0 3px 16px rgba(0,0,0,.45)`,
          opacity: iv(t, [0, 0.2], [0, 1]),
        }}
      >
        {text}
      </div>
    );
  },
  shadow_lift: ({ text, t, W, font }) => {
    const k = iv(t, [0, 0.8], [0, 1]);
    return (
      <div
        style={{
          ...base(W, font),
          transform: `translateY(${-0.15 * k}em)`,
          textShadow: `0 ${0.25 * k}em ${0.3 * k}em rgba(0,0,0,.6)`,
          opacity: iv(t, [0, 0.3], [0, 1]),
        }}
      >
        {text}
      </div>
    );
  },
  extrude_grow: ({ text, t, W, accent, font }) => {
    const n = Math.round(iv(t, [0, 0.8], [0, 10]));
    const sh = Array.from({ length: n }, (_, i) => `${(i + 1) * 0.012}em ${(i + 1) * 0.012}em 0 ${accent}`).join(",");
    return <div style={{ ...base(W, font), textShadow: sh || "none", opacity: iv(t, [0, 0.2], [0, 1]) }}>{text}</div>;
  },
  mirror_reflect: ({ text, t, W, font }) => (
    <div style={{ opacity: iv(t, [0, 0.5], [0, 1]), transform: `translateY(${iv(t, [0, 0.7], [0.3, 0])}em)` }}>
      <div style={base(W, font)}>{text}</div>
      <div
        style={{
          ...base(W, font),
          transform: "scaleY(-1)",
          opacity: 0.35,
          ...mask("linear-gradient(0deg, #000, transparent 70%)"),
        }}
      >
        {text}
      </div>
    </div>
  ),
  strike_reveal: ({ text, t, W, accent, font }) => (
    <div style={{ position: "relative", display: "inline-block" }}>
      <div style={{ ...base(W, font), opacity: iv(t, [0.35, 0.6], [0, 1]) }}>{text}</div>
      <div
        style={{
          position: "absolute",
          top: "52%",
          height: W * 0.012,
          left: `${iv(t, [0.35, 0.8], [0, 100], INOUT)}%`,
          width: `${iv(t, [0, 0.35], [0, 100], INOUT) - iv(t, [0.35, 0.8], [0, 100], INOUT)}%`,
          background: accent,
        }}
      />
    </div>
  ),
  box_outline_draw: ({ text, t, W, accent, font }) => {
    const k = iv(t, [0, 1], [0, 4], INOUT);
    const side = (i: number) => Math.max(0, Math.min(1, k - i)) * 100;
    const b = W * 0.008;
    return (
      <div style={{ position: "relative", padding: "0.2em 0.5em" }}>
        <div style={{ ...base(W, font), opacity: iv(t, [0.5, 1], [0, 1]) }}>{text}</div>
        <div style={{ position: "absolute", left: 0, top: 0, height: b, width: `${side(0)}%`, background: accent }} />
        <div style={{ position: "absolute", right: 0, top: 0, width: b, height: `${side(1)}%`, background: accent }} />
        <div style={{ position: "absolute", right: 0, bottom: 0, height: b, width: `${side(2)}%`, background: accent }} />
        <div style={{ position: "absolute", left: 0, bottom: 0, width: b, height: `${side(3)}%`, background: accent }} />
      </div>
    );
  },
  cursor_select: ({ text, t, W, accent, font }) => {
    const k = iv(t, [0.3, 0.9], [0, 100], INOUT);
    return (
      <div style={{ position: "relative", display: "inline-block" }}>
        <div style={{ position: "absolute", left: 0, top: "8%", bottom: "8%", width: `${k}%`, background: "rgba(60,130,255,.55)", opacity: t < 1.4 ? 1 : 0 }} />
        <div style={{ ...base(W, font), position: "relative", color: t > 1.4 ? accent : undefined }}>{text}</div>
      </div>
    );
  },
  smoke_in: ({ text, t, W, font }) => (
    <div style={base(W, font)}>
      {perChar(text, (i) => {
        const d = random(`sm${i}`) * 0.5;
        const k = iv(t, [d, d + 0.7], [1, 0]);
        return { opacity: 1 - k, filter: `blur(${16 * k}px)`, transform: `translate(${(random(`smx${i}`) - 0.5) * 2 * k}em, ${-0.8 * k}em)` };
      })}
    </div>
  ),
  neon_draw: ({ text, t, W, accent, font }) => {
    const k = iv(t, [0.5, 1.1], [0, 1]);
    return (
      <div
        style={{
          ...base(W, font),
          color: k > 0.5 ? "#fff" : "transparent",
          WebkitTextStroke: `0.02em ${accent}`,
          textShadow: `0 0 ${20 * k}px ${accent}, 0 0 ${50 * k}px ${accent}`,
          ...mask(`linear-gradient(90deg, #000 ${iv(t, [0, 0.6], [0, 100])}%, transparent ${iv(t, [0, 0.6], [0, 100]) + 5}%)`),
        }}
      >
        {text}
      </div>
    );
  },
  pop_stroke: ({ text, t, W, fps, accent, font }) => {
    const s = sp(t, fps, 0, 8, 0.6);
    return (
      <div style={{ ...base(W, font), transform: `scale(${s})`, WebkitTextStroke: `${0.06 + 0.06 * Math.max(0, 1 - t * 2)}em ${accent}`, textShadow: "none" }}>
        {text}
      </div>
    );
  },
  letter_colors: ({ text, t, W, fps, font }) => (
    <div style={base(W, font)}>
      {perChar(text, (i) => {
        const s = sp(t, fps, i * 0.04, 9, 0.6);
        return { color: PAL[i % PAL.length], transform: `translateY(${(1 - s) * 0.8}em)`, opacity: Math.min(1, s * 2) };
      })}
    </div>
  ),
  hue_chars: ({ text, t, W, font }) => (
    <div style={base(W, font)}>
      {perChar(text, (i) => ({ color: `hsl(${(i * 24 + t * 120) % 360}, 90%, 65%)`, opacity: iv(t, [i * 0.03, i * 0.03 + 0.2], [0, 1]) }))}
    </div>
  ),
  bounce_line: ({ text, t, W, font }) => (
    <div style={{ ...base(W, font), transform: `translateY(${-140 * Math.exp(-t * 5) * Math.abs(Math.cos(t * 10))}%)` }}>{text}</div>
  ),
  tunnel_in: ({ text, t, W, accent, font }) => (
    <div style={{ position: "relative" }}>
      {[3, 2, 1].map((n) => (
        <div
          key={n}
          style={{
            ...base(W, font),
            position: "absolute",
            inset: 0,
            color: "transparent",
            WebkitTextStroke: `0.015em ${accent}`,
            textShadow: "none",
            transform: `scale(${1 + n * 0.35 * iv(t, [0, 0.9], [1, 0])})`,
            opacity: 0.6 * iv(t, [0, 0.9], [1, 0]),
          }}
        >
          {text}
        </div>
      ))}
      <div style={{ ...base(W, font), transform: `scale(${iv(t, [0, 0.6], [0.4, 1])})`, opacity: iv(t, [0, 0.3], [0, 1]) }}>{text}</div>
    </div>
  ),
  spin_in_2d: ({ text, t, W, fps, font }) => {
    const s = sp(t, fps, 0, 12, 0.8);
    return <div style={{ ...base(W, font), transform: `rotate(${(1 - s) * -180}deg) scale(${s})` }}>{text}</div>;
  },
  pill_expand: ({ text, t, W, accent, font }) => (
    <div
      style={{
        background: accent,
        borderRadius: 999,
        padding: "0.15em 0.6em",
        clipPath: `inset(0 ${50 - 50 * iv(t, [0, 0.5], [0, 1], INOUT)}% round 999px)`,
      }}
    >
      <div style={{ ...base(W, font), color: "#111", textShadow: "none", opacity: iv(t, [0.35, 0.7], [0, 1]) }}>{text}</div>
    </div>
  ),
  heartbeat_text: ({ text, t, W, font }) => {
    const ph = t % 1;
    const k = Math.exp(-ph * 12) + 0.6 * Math.exp(-Math.max(0, ph - 0.22) * 12) * (ph > 0.22 ? 1 : 0);
    return <div style={{ ...base(W, font), transform: `scale(${1 + 0.12 * k})`, opacity: iv(t, [0, 0.2], [0, 1]) }}>{text}</div>;
  },
  typing_bubble: ({ text, t, W, font }) => {
    const typing = t < 1.1;
    return (
      <div
        style={{
          background: "#fff",
          borderRadius: "1em",
          borderBottomLeftRadius: "0.2em",
          padding: "0.3em 0.7em",
          transform: `scale(${iv(t, [0, 0.25], [0.3, 1], OUT)})`,
          transformOrigin: "0% 100%",
        }}
      >
        {typing ? (
          <div style={{ display: "flex", gap: W * 0.015, padding: `${W * 0.02}px ${W * 0.01}px` }}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: W * 0.025,
                  height: W * 0.025,
                  borderRadius: "50%",
                  background: "#999",
                  transform: `translateY(${-6 * Math.max(0, Math.sin(t * 10 - i * 0.8))}px)`,
                }}
              />
            ))}
          </div>
        ) : (
          <div style={{ ...base(W, font), color: "#111", textShadow: "none", fontSize: W * 0.06 }}>{text}</div>
        )}
      </div>
    );
  },
  vertical_ticker: ({ text, t, W, font }) => {
    const w = words(text);
    return (
      <div style={{ ...base(W, font), display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.05 }}>
        {w.map((x, i) =>
          span(x, { opacity: iv(t, [i * 0.18, i * 0.18 + 0.25], [0, 1]), transform: `translateY(${iv(t, [i * 0.18, i * 0.18 + 0.4], [1, 0])}em)` }, i),
        )}
      </div>
    );
  },
  sticker_slap: ({ text, t, W, fps, font }) => {
    const s = sp(t, fps, 0, 10, 0.5);
    return (
      <div
        style={{
          background: "#fff",
          borderRadius: "0.3em",
          padding: "0.1em 0.45em",
          boxShadow: "0 10px 30px rgba(0,0,0,.4)",
          transform: `scale(${2 - s}) rotate(${-6 - 10 * (1 - s)}deg)`,
          opacity: Math.min(1, s * 3),
        }}
      >
        <div style={{ ...base(W, font), color: "#111", textShadow: "none" }}>{text}</div>
      </div>
    );
  },
  gradient_shine_chars: ({ text, t, W, accent, font }) => (
    <div
      style={{
        ...base(W, font),
        ...gradText(`linear-gradient(100deg, #fff 30%, ${accent} 45%, #fff 60%)`, { backgroundSize: "300% 100%", backgroundPosition: `${100 - t * 60}% 0` }),
        filter: "drop-shadow(0 3px 12px rgba(0,0,0,.5))",
        opacity: iv(t, [0, 0.3], [0, 1]),
      }}
    >
      {text}
    </div>
  ),
};
Object.assign(FX_Y, { marquee: 0.7, typing_bubble: 0.6 });

// register
Object.assign(TRANSITIONS, EXTRA_TRANSITIONS);
Object.assign(CAMERAS, EXTRA_CAMERAS);
Object.assign(GRADES, EXTRA_GRADES);
Object.assign(TEXT_FX, EXTRA_TEXT_FX);
Object.assign(LOOKS, EXTRA_LOOKS);
