// Style library building blocks (style.html): colour grades, camera moves, transitions and text effects.
// Every entry is keyed by the id that items.json and style.html show, so an edit can name it directly.
import React from "react";
import {
  AbsoluteFill,
  Easing,
  Freeze,
  interpolate,
  OffthreadVideo,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

type CSS = React.CSSProperties;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.22, 1, 0.36, 1);
const INOUT = Easing.bezier(0.65, 0, 0.35, 1);
export const iv = (
  t: number,
  a: [number, number],
  b: [number, number],
  e = OUT,
) => interpolate(t, a, b, { ...clamp, easing: e });

// ---------------------------------------------------------------- grades
type Grade = {
  filter: string;
  overlay?: { bg: string; blend: CSS["mixBlendMode"]; opacity: number };
  vignette?: number;
  grain?: boolean;
};
export const GRADES: Record<string, Grade> = {
  none: { filter: "none" },
  contrast_pop: { filter: "contrast(1.14) saturate(1.1)" },
  silver: { filter: "saturate(.8) contrast(1.08) brightness(1.02)" },
  vivid: { filter: "saturate(1.28) contrast(1.06)" },
  classic_chrome: { filter: "saturate(.92) contrast(1.1) brightness(1.01)" },
  soft_light: { filter: "contrast(.96) brightness(1.03) saturate(1.06)" },
  apple_crisp: { filter: "contrast(1.12) saturate(1.05) brightness(1.03)" },
  tech_clean: {
    filter: "contrast(1.08) saturate(.95) brightness(1.03)",
    overlay: { bg: "#4aa3ff", blend: "soft-light", opacity: 0.18 },
  },
  teal_orange: {
    filter: "contrast(1.1) saturate(1.15)",
    overlay: {
      bg: "linear-gradient(180deg,#0a8f8f,#ff8c3c)",
      blend: "soft-light",
      opacity: 0.45,
    },
  },
  warm_golden: {
    filter: "sepia(.22) saturate(1.2) brightness(1.04)",
    overlay: { bg: "#ffb347", blend: "soft-light", opacity: 0.3 },
  },
  cool_blue: {
    filter: "hue-rotate(-8deg) saturate(.95)",
    overlay: { bg: "#3a7bd5", blend: "soft-light", opacity: 0.38 },
  },
  matte_film: {
    filter: "contrast(.86) brightness(1.04) saturate(.9)",
    overlay: { bg: "#2c2c3c", blend: "lighten", opacity: 1 },
  },
  faded_film: {
    filter: "contrast(.8) saturate(.72) brightness(1.08)",
    overlay: { bg: "#3a3440", blend: "lighten", opacity: 1 },
    grain: true,
  },
  bw_classic: { filter: "grayscale(1) contrast(1.1)" },
  bw_noir: {
    filter: "grayscale(1) contrast(1.45) brightness(.92)",
    vignette: 0.65,
  },
  sepia_vintage: {
    filter: "sepia(.7) contrast(1.05)",
    vignette: 0.45,
    grain: true,
  },
  kodak_warm: {
    filter: "saturate(1.25) contrast(1.08) sepia(.12)",
    overlay: { bg: "#ff7b00", blend: "soft-light", opacity: 0.2 },
  },
  fuji_green: {
    filter: "hue-rotate(8deg) saturate(1.05) contrast(1.05)",
    overlay: { bg: "#3fae6a", blend: "soft-light", opacity: 0.22 },
  },
  moody_dark: {
    filter: "brightness(.82) contrast(1.2) saturate(.85)",
    vignette: 0.55,
  },
  bright_airy: {
    filter: "brightness(1.12) contrast(.92) saturate(.95)",
    overlay: { bg: "#ffffff", blend: "soft-light", opacity: 0.25 },
  },
  pastel: {
    filter: "saturate(.7) brightness(1.1) contrast(.9)",
    overlay: { bg: "#ffd1e8", blend: "soft-light", opacity: 0.35 },
  },
  cyberpunk: {
    filter: "contrast(1.15) saturate(1.3) hue-rotate(-15deg)",
    overlay: {
      bg: "linear-gradient(135deg,#ff00c8,#00e5ff)",
      blend: "overlay",
      opacity: 0.35,
    },
  },
  neon_night: {
    filter: "brightness(.85) contrast(1.25) saturate(1.4)",
    overlay: { bg: "#6a00ff", blend: "soft-light", opacity: 0.4 },
    vignette: 0.35,
  },
  desert: {
    filter: "sepia(.35) saturate(1.3) hue-rotate(-10deg)",
    overlay: { bg: "#e07a2f", blend: "soft-light", opacity: 0.25 },
  },
  cold_steel: {
    filter: "saturate(.6) contrast(1.15)",
    overlay: { bg: "#6c8aa8", blend: "color", opacity: 0.25 },
  },
  luxury_gold: {
    filter: "contrast(1.1) saturate(.9) sepia(.2)",
    overlay: { bg: "#c9a24a", blend: "soft-light", opacity: 0.32 },
    vignette: 0.4,
  },
  rose: {
    filter: "brightness(1.05)",
    overlay: { bg: "#ff7aa2", blend: "soft-light", opacity: 0.32 },
  },
  cross_process: {
    filter: "contrast(1.2) saturate(1.3) hue-rotate(20deg)",
    overlay: { bg: "#e5ff00", blend: "overlay", opacity: 0.15 },
  },
  bleach_bypass: { filter: "saturate(.45) contrast(1.35) brightness(1.02)" },
  high_key: { filter: "brightness(1.25) contrast(.85)" },
  low_key: { filter: "brightness(.75) contrast(1.3)", vignette: 0.7 },
  vhs_retro: {
    filter: "saturate(1.4) contrast(.9) hue-rotate(-5deg) blur(.6px)",
    overlay: {
      bg: "repeating-linear-gradient(0deg,rgba(0,0,0,.35) 0 2px,transparent 2px 4px)",
      blend: "multiply",
      opacity: 0.5,
    },
    grain: true,
  },
  sunset_glow: {
    filter: "saturate(1.1)",
    overlay: {
      bg: "linear-gradient(180deg,#ff9966,#ff5e62)",
      blend: "soft-light",
      opacity: 0.4,
    },
  },
  mint_fresh: {
    filter: "brightness(1.05) saturate(1.05)",
    overlay: { bg: "#3ee6c1", blend: "soft-light", opacity: 0.25 },
  },
  dramatic_hdr: {
    filter: "contrast(1.35) saturate(1.2) brightness(.95)",
    vignette: 0.35,
  },
  lomo: { filter: "saturate(1.5) contrast(1.25)", vignette: 0.8 },
  duotone: {
    filter: "grayscale(1) contrast(1.15)",
    overlay: {
      bg: "linear-gradient(180deg,#1e3cff,#ff7a59)",
      blend: "color",
      opacity: 0.85,
    },
  },
};

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.14 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{ opacity, mixBlendMode: "overlay", pointerEvents: "none" }}
    >
      <svg width="100%" height="100%">
        <filter id={`g${f}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed={f % 97}
          />
        </filter>
        <rect width="100%" height="100%" filter={`url(#g${f})`} />
      </svg>
    </AbsoluteFill>
  );
};

// Grade over whatever is inside: CSS filter on the content, then tint / vignette / grain on top.
export const Graded: React.FC<{ id?: string; children: React.ReactNode }> = ({
  id,
  children,
}) => {
  const g = GRADES[id ?? "none"] ?? GRADES.none;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: g.filter }}>{children}</AbsoluteFill>
      {g.overlay ? (
        <AbsoluteFill
          style={{
            background: g.overlay.bg,
            mixBlendMode: g.overlay.blend,
            opacity: g.overlay.opacity,
          }}
        />
      ) : null}
      {g.vignette ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at center, transparent 45%, rgba(0,0,0,${g.vignette}) 100%)`,
          }}
        />
      ) : null}
      {g.grain ? <Grain /> : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- camera moves (u = 0..1 through the shot, t = seconds)
type Cam = { transform: string; filter?: string; origin?: string };
const shake = (t: number, amp: number, seed: number) =>
  `translate(${(random(`x${seed}${Math.round(t * 30)}`) - 0.5) * amp}%, ${(random(`y${seed}${Math.round(t * 30)}`) - 0.5) * amp}%)`;
export const CAMERAS: Record<string, (u: number, t: number, d: number) => Cam> =
  {
    static: () => ({ transform: "none" }),
    push_in_slow: (u) => ({ transform: `scale(${1 + 0.12 * u})` }),
    pull_out_slow: (u) => ({ transform: `scale(${1.16 - 0.16 * u})` }),
    punch_in: (u) => ({
      transform: `scale(${1 + 0.25 * iv(u, [0.45, 0.5], [0, 1])})`,
    }),
    punch_in_out: (u) => ({
      transform: `scale(${1 + 0.25 * iv(u, [0.28, 0.33], [0, 1]) - 0.25 * iv(u, [0.68, 0.73], [0, 1])})`,
    }),
    ken_burns_lr: (u) => ({
      transform: `scale(1.16) translateX(${-5 + 10 * u}%)`,
    }),
    ken_burns_rl: (u) => ({
      transform: `scale(1.16) translateX(${5 - 10 * u}%)`,
    }),
    pan_up: (u) => ({ transform: `scale(1.16) translateY(${5 - 10 * u}%)` }),
    pan_down: (u) => ({ transform: `scale(1.16) translateY(${-5 + 10 * u}%)` }),
    drift_diag: (u) => ({
      transform: `scale(1.16) translate(${-4 + 8 * u}%, ${-4 + 8 * u}%)`,
    }),
    rotate_drift: (u) => ({
      transform: `scale(1.1) rotate(${-1.6 + 3.2 * u}deg)`,
    }),
    rotate_push: (u) => ({
      transform: `scale(${1.05 + 0.15 * u}) rotate(${3 * u}deg)`,
    }),
    dutch_tilt: (u) => ({
      transform: `scale(${1.18 + 0.05 * u}) rotate(5deg)`,
    }),
    handheld: (_u, t) => ({
      transform: `scale(1.07) translate(${Math.sin(t * 1.3) * 1.1 + Math.sin(t * 3.1) * 0.4}%, ${Math.cos(t * 1.1) * 0.9 + Math.sin(t * 2.7) * 0.35}%) rotate(${Math.sin(t * 0.9) * 0.5}deg)`,
    }),
    breathing: (_u, t) => ({
      transform: `scale(${1.07 + 0.035 * Math.sin(t * 1.6)})`,
    }),
    float: (_u, t) => ({
      transform: `scale(1.1) translateY(${Math.sin(t * 1.2) * 2}%) rotate(${Math.sin(t * 0.8) * 0.6}deg)`,
    }),
    impact_shake: (u, t, d) => {
      const hit = [0.3, 0.7].map(
        (h) =>
          Math.max(0, 1 - Math.abs(u * d - h * d) / 0.35) *
          (u * d >= h * d ? 1 : 0),
      );
      const k = Math.max(...hit);
      return { transform: `scale(${1.06 + 0.06 * k}) ${shake(t, 6 * k, 1)}` };
    },
    beat_pulse: (_u, t) => {
      const b = (t % 0.5) / 0.5;
      return { transform: `scale(${1.04 + 0.06 * Math.exp(-b * 6)})` };
    },
    bounce_zoom: (u) => ({
      transform: `scale(${interpolate(u, [0, 0.25, 0.3, 0.5, 0.55, 0.75, 0.8, 1], [1, 1, 1.15, 1.08, 1.2, 1.12, 1.25, 1.2], clamp)})`,
    }),
    zoom_steps: (u) => ({
      transform: `scale(${1 + 0.1 * Math.min(3, Math.floor(u * 4) + iv(u * 4 - Math.floor(u * 4), [0, 0.12], [0, 1]) - 1 + (u < 0.25 ? 1 : 0)) * (u < 0.25 ? 0 : 1)})`,
    }),
    spring_zoom: (_u, t) => ({
      transform: `scale(${1 + 0.4 * Math.exp(-t * 3.2) * Math.cos(t * 9)})`,
    }),
    roll_in: (_u, t) => ({
      transform: `scale(${1 + 0.35 * Math.exp(-t * 4)}) rotate(${22 * Math.exp(-t * 4) * Math.cos(t * 6)}deg)`,
    }),
    crash_zoom: (u) => ({
      transform: `scale(${1 + 0.7 * iv(u, [0.72, 0.85], [0, 1], Easing.in(Easing.cubic))})`,
      filter: `blur(${6 * iv(u, [0.72, 0.8], [0, 1]) * iv(u, [0.8, 0.9], [1, 0])}px)`,
    }),
    zoom_out_reveal: (u) => ({
      transform: `scale(${2 - iv(u, [0, 0.6], [0, 1])})`,
    }),
    snap_detail: (u) => ({
      transform: `scale(${1 + 0.8 * iv(u, [0.4, 0.48], [0, 1])})`,
      origin: "38% 62%",
    }),
    whip_in: (_u, t) => ({
      transform: `translateX(${45 * iv(t, [0, 0.35], [1, 0])}%)`,
      filter: `blur(${18 * iv(t, [0, 0.35], [1, 0])}px)`,
    }),
    orbit: (u) => ({
      transform: `perspective(900px) scale(1.2) rotateY(${-9 + 18 * u}deg)`,
    }),
    parallax_tilt: (u) => ({
      transform: `perspective(900px) scale(1.18) rotateX(${8 - 8 * u}deg)`,
    }),
    focus_pull: (u) => ({
      transform: "scale(1.04)",
      filter: `blur(${10 * iv(u, [0, 0.25], [1, 0]) + 10 * iv(u, [0.8, 1], [0, 1])}px)`,
    }),
    slow_mo_push: (u) => ({ transform: `scale(${1 + 0.1 * u})` }),
    slow_mo_static: () => ({ transform: "none" }),
    fast_forward: (u) => ({ transform: `scale(${1.02 + 0.04 * u})` }),
    freeze_zoom: (u) => ({
      transform: `scale(${1 + 0.22 * iv(u, [0.5, 0.62], [0, 1])})`,
    }),
  };
// Playback rate / freeze that a camera id implies (the rest is pure transform).
export const CAM_RATE: Record<string, number> = {
  slow_mo_push: 0.5,
  slow_mo_static: 0.5,
  fast_forward: 1.8,
};
export const CAM_FREEZE: Record<string, number> = { freeze_zoom: 0.5 };

// ---------------------------------------------------------------- shots
const SHOTS = 10;
export const shotFile = (n: number) =>
  staticFile(
    `stylelab/shots/s${String(((n - 1) % SHOTS) + 1).padStart(2, "0")}.mp4`,
  );

// One shot of footage (5 s proxies) for `len` seconds starting `from` s into it, with a camera move.
export const ShotView: React.FC<{
  n: number;
  len: number;
  from?: number;
  cam?: string;
  rate?: number;
  style?: CSS;
}> = ({ n, len, from = 0.2, cam = "static", rate, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const r = rate ?? CAM_RATE[cam] ?? 1;
  const c = (CAMERAS[cam] ?? CAMERAS.static)(
    Math.min(1, Math.max(0, t / len)),
    t,
    len,
  );
  const freeze = CAM_FREEZE[cam];
  const video = (
    <OffthreadVideo
      src={shotFile(n)}
      trimBefore={Math.round(from * fps)}
      playbackRate={r}
      muted
    />
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#000", ...style }}>
      <AbsoluteFill
        style={{
          transform: c.transform,
          filter: c.filter,
          transformOrigin: c.origin ?? "50% 50%",
        }}
      >
        {freeze !== undefined && t >= freeze * len ? (
          <Freeze frame={Math.round(freeze * len * fps)}>{video}</Freeze>
        ) : (
          video
        )}
      </AbsoluteFill>
      {freeze !== undefined ? (
        <AbsoluteFill
          style={{
            background: "#fff",
            opacity:
              iv(t, [freeze * len, freeze * len + 0.25], [0.8, 0]) *
              (t >= freeze * len ? 1 : 0),
          }}
        />
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- transitions (p = 0..1 across the overlap)
type TStyle = { a?: CSS; b?: CSS; over?: React.ReactNode; aTop?: boolean };
const e = (p: number) => INOUT(Math.min(1, Math.max(0, p)));
const half = (p: number) => ({
  first: p < 0.5,
  k: p < 0.5 ? p * 2 : (p - 0.5) * 2,
});
export const TRANSITIONS: Record<string, (p: number, seed: number) => TStyle> =
  {
    cut: (p) => ({
      a: { opacity: p < 0.5 ? 1 : 0 },
      b: { opacity: p < 0.5 ? 0 : 1 },
    }),
    dissolve: (p) => ({ b: { opacity: e(p) } }),
    dreamy: (p) => ({
      a: { filter: `blur(${8 * p}px) brightness(${1 + 0.4 * p})` },
      b: {
        opacity: e(p),
        filter: `blur(${8 * (1 - p)}px) brightness(${1.4 - 0.4 * p})`,
      },
    }),
    dip_black: (p) => ({
      a: { opacity: 1 - e(p * 2) },
      b: { opacity: e(p * 2 - 1) },
    }),
    dip_white: (p) => ({
      a: { opacity: p < 0.5 ? 1 : 0 },
      b: { opacity: p < 0.5 ? 0 : 1 },
      over: (
        <AbsoluteFill
          style={{ background: "#fff", opacity: 1 - Math.abs(2 * p - 1) }}
        />
      ),
    }),
    blur_dissolve: (p) => ({
      a: { filter: `blur(${18 * p}px)` },
      b: { opacity: e(p), filter: `blur(${18 * (1 - p)}px)` },
    }),
    zoom_in: (p) => {
      const { first, k } = half(p);
      return first
        ? {
            a: {
              transform: `scale(${1 + 0.9 * k * k})`,
              filter: `blur(${10 * k}px)`,
            },
            b: { opacity: 0 },
          }
        : {
            a: { opacity: 0 },
            b: {
              transform: `scale(${1.6 - 0.6 * OUT(k)})`,
              filter: `blur(${10 * (1 - k)}px)`,
            },
          };
    },
    zoom_out: (p) => {
      const { first, k } = half(p);
      return first
        ? {
            a: {
              transform: `scale(${1 - 0.35 * k * k})`,
              filter: `blur(${8 * k}px)`,
            },
            b: { opacity: 0 },
          }
        : {
            a: { opacity: 0 },
            b: {
              transform: `scale(${1.5 - 0.5 * OUT(k)})`,
              filter: `blur(${8 * (1 - k)}px)`,
            },
          };
    },
    zoom_blur: (p) => ({
      a: {
        transform: `scale(${1 + 0.3 * e(p)})`,
        filter: `blur(${14 * Math.sin(Math.PI * p)}px)`,
      },
      b: {
        opacity: e(p),
        transform: `scale(${1.3 - 0.3 * e(p)})`,
        filter: `blur(${14 * Math.sin(Math.PI * p)}px)`,
      },
    }),
    match_zoom: (p) =>
      p < 0.5
        ? {
            a: {
              transform: `scale(${1 + 0.35 * Easing.in(Easing.cubic)(p * 2)})`,
            },
            b: { opacity: 0 },
          }
        : {
            a: { opacity: 0 },
            b: { transform: `scale(${1.35 - 0.35 * OUT((p - 0.5) * 2)})` },
          },
    slide_left: (p) => ({
      b: { transform: `translateX(${100 * (1 - e(p))}%)` },
    }),
    slide_up: (p) => ({ b: { transform: `translateY(${100 * (1 - e(p))}%)` } }),
    push_left: (p) => ({
      a: { transform: `translateX(${-100 * e(p)}%)` },
      b: { transform: `translateX(${100 * (1 - e(p))}%)` },
    }),
    push_up: (p) => ({
      a: { transform: `translateY(${-100 * e(p)}%)` },
      b: { transform: `translateY(${100 * (1 - e(p))}%)` },
    }),
    whip_pan: (p) => ({
      a: {
        transform: `translateX(${-100 * e(p)}%)`,
        filter: `blur(${26 * Math.sin(Math.PI * p)}px)`,
      },
      b: {
        transform: `translateX(${100 * (1 - e(p))}%)`,
        filter: `blur(${26 * Math.sin(Math.PI * p)}px)`,
      },
    }),
    whip_vertical: (p) => ({
      a: {
        transform: `translateY(${100 * e(p)}%)`,
        filter: `blur(${26 * Math.sin(Math.PI * p)}px)`,
      },
      b: {
        transform: `translateY(${-100 * (1 - e(p))}%)`,
        filter: `blur(${26 * Math.sin(Math.PI * p)}px)`,
      },
    }),
    apple_slide: (p) => ({
      a: {
        transform: `translateX(${-30 * e(p)}%) scale(${1 - 0.12 * e(p)})`,
        filter: `brightness(${1 - 0.5 * p})`,
        borderRadius: 24 * p,
      },
      b: {
        transform: `translateX(${100 * (1 - e(p))}%) scale(${0.88 + 0.12 * e(p)})`,
        borderRadius: 24 * (1 - p),
        overflow: "hidden",
      },
    }),
    wipe_linear: (p) => ({
      b: { clipPath: `inset(0 ${100 - 100 * e(p)}% 0 0)` },
    }),
    wipe_soft: (p) => {
      const x = -20 + 140 * e(p);
      const m = `linear-gradient(90deg, #000 ${x - 20}%, transparent ${x + 20}%)`;
      return { b: { maskImage: m, WebkitMaskImage: m } };
    },
    wipe_diagonal: (p) => {
      const k = 200 * e(p);
      return {
        b: { clipPath: `polygon(0 0, ${k}% 0, ${k - 100}% 100%, 0 100%)` },
      };
    },
    iris_circle: (p) => ({
      b: { clipPath: `circle(${78 * e(p)}% at 50% 50%)` },
    }),
    iris_rect: (p) => ({
      b: {
        clipPath: `inset(${50 - 50 * e(p)}% ${50 - 50 * e(p)}% round ${24 * (1 - p)}px)`,
      },
    }),
    barn_door: (p) => ({
      b: { clipPath: `inset(0 ${50 - 50 * e(p)}% 0 ${50 - 50 * e(p)}%)` },
    }),
    clock_wipe: (p) => {
      const m = `conic-gradient(#000 ${360 * e(p)}deg, transparent ${360 * e(p)}deg)`;
      return { b: { maskImage: m, WebkitMaskImage: m } };
    },
    blinds: (p) => {
      const w = 12.5 * e(p);
      const m = `repeating-linear-gradient(90deg, #000 0 ${w}%, transparent ${w}% 12.5%)`;
      return { b: { maskImage: m, WebkitMaskImage: m } };
    },
    spin: (p) => {
      const { first, k } = half(p);
      return first
        ? {
            a: {
              transform: `rotate(${180 * k * k}deg) scale(${1 - 0.6 * k})`,
              filter: `blur(${6 * k}px)`,
            },
            b: { opacity: 0 },
          }
        : {
            a: { opacity: 0 },
            b: {
              transform: `rotate(${-180 * (1 - OUT(k))}deg) scale(${0.4 + 0.6 * OUT(k)})`,
              filter: `blur(${6 * (1 - k)}px)`,
            },
          };
    },
    flip3d: (p) => {
      const { first, k } = half(p);
      return first
        ? {
            a: { transform: `perspective(1400px) rotateY(${90 * k}deg)` },
            b: { opacity: 0 },
          }
        : {
            a: { opacity: 0 },
            b: {
              transform: `perspective(1400px) rotateY(${-90 * (1 - k)}deg)`,
            },
          };
    },
    cube: (p) => ({
      a: {
        transform: `perspective(1400px) translateX(${-100 * e(p)}%) rotateY(${-90 * e(p)}deg)`,
        transformOrigin: "100% 50%",
        filter: `brightness(${1 - 0.5 * p})`,
      },
      b: {
        transform: `perspective(1400px) translateX(${100 * (1 - e(p))}%) rotateY(${90 * (1 - e(p))}deg)`,
        transformOrigin: "0% 50%",
      },
    }),
    squeeze: (p) => {
      const { first, k } = half(p);
      return first
        ? {
            a: { transform: `scaleX(${1 - Easing.in(Easing.cubic)(k)})` },
            b: { opacity: 0 },
          }
        : { a: { opacity: 0 }, b: { transform: `scaleX(${OUT(k)})` } };
    },
    stretch: (p) => {
      const { first, k } = half(p);
      return first
        ? {
            a: {
              transform: `scaleY(${1 + 1.6 * k * k})`,
              filter: `blur(${10 * k}px)`,
            },
            b: { opacity: 0 },
          }
        : {
            a: { opacity: 0 },
            b: {
              transform: `scaleY(${2.6 - 1.6 * OUT(k)})`,
              filter: `blur(${10 * (1 - k)}px)`,
            },
          };
    },
    light_leak: (p) => ({
      b: { opacity: e(p) },
      over: (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at ${20 + 60 * p}% ${30 + 20 * p}%, rgba(255,170,80,.95), rgba(255,60,110,.6) 35%, transparent 70%)`,
            mixBlendMode: "screen",
            opacity: Math.sin(Math.PI * p),
          }}
        />
      ),
    }),
    film_burn: (p) => ({
      a: { opacity: p < 0.55 ? 1 : 0 },
      b: { opacity: p < 0.55 ? 0 : 1 },
      over: (
        <AbsoluteFill
          style={{
            background: `radial-gradient(ellipse at 15% 85%, #fff8e0 0%, #ffb240 ${20 * Math.sin(Math.PI * p) + 5}%, #c2310a ${45 * Math.sin(Math.PI * p) + 8}%, transparent ${80 * Math.sin(Math.PI * p) + 10}%)`,
            mixBlendMode: "screen",
            opacity: Math.sin(Math.PI * p),
          }}
        />
      ),
    }),
    glow_flash: (p) => ({
      a: { filter: `brightness(${1 + 1.5 * e(p * 2)}) blur(${4 * p}px)` },
      b: {
        opacity: p < 0.5 ? 0 : 1,
        filter: `brightness(${2.5 - 1.5 * e(p * 2 - 1)}) blur(${4 * (1 - p)}px)`,
      },
    }),
    glitch: (p, seed) => {
      const f = Math.round(p * 24);
      const showB =
        p > 0.5 ? random(`gb${seed}${f}`) > 0.2 : random(`gb${seed}${f}`) > 0.8;
      const dx = (random(`gx${seed}${f}`) - 0.5) * 16 * Math.sin(Math.PI * p);
      const s: CSS = {
        transform: `translateX(${dx}%)`,
        filter: `hue-rotate(${(random(`gh${seed}${f}`) - 0.5) * 120 * Math.sin(Math.PI * p)}deg) saturate(${1 + Math.sin(Math.PI * p)})`,
      };
      const y = random(`gy${seed}${f}`) * 80;
      return {
        a: { ...s, opacity: showB ? 0 : 1 },
        b: { ...s, opacity: showB ? 1 : 0 },
        over: (
          <AbsoluteFill style={{ opacity: Math.sin(Math.PI * p) }}>
            <div
              style={{
                position: "absolute",
                top: `${y}%`,
                left: 0,
                right: 0,
                height: "4%",
                background: "rgba(0,255,230,.55)",
                mixBlendMode: "screen",
              }}
            />
            <div
              style={{
                position: "absolute",
                top: `${(y + 37) % 95}%`,
                left: 0,
                right: 0,
                height: "2.5%",
                background: "rgba(255,0,90,.55)",
                mixBlendMode: "screen",
              }}
            />
          </AbsoluteFill>
        ),
      };
    },
    shake_cut: (p, seed) => {
      const k = Math.sin(Math.PI * p);
      const s = { transform: `scale(1.08) ${shake(p * 3, 8 * k, seed)}` };
      return {
        a: { ...s, opacity: p < 0.5 ? 1 : 0 },
        b: { ...s, opacity: p < 0.5 ? 0 : 1 },
      };
    },
  };

// ---------------------------------------------------------------- montage: shots on a timeline, one transition id between them
export type MShot = {
  n: number;
  len: number;
  from?: number;
  cam?: string;
  rate?: number;
};
export const Montage: React.FC<{
  shots: MShot[];
  trans?: string | string[];
  td?: number;
  offset?: number;
}> = ({ shots, trans = "cut", td = 0.5, offset = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const starts: number[] = [];
  shots.reduce((acc, s) => (starts.push(acc), acc + s.len), offset);
  const pad = td / 2;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {shots.map((s, i) => {
        const st = starts[i];
        const en = st + s.len;
        const tr = (k: number) =>
          Array.isArray(trans) ? trans[k % trans.length] : trans;
        let style: CSS = {};
        let over: React.ReactNode = null;
        let z = i * 2;
        // incoming (transition at my start) and outgoing (at my end)
        if (i > 0 && t >= st - pad && t < st + pad) {
          const r = (TRANSITIONS[tr(i - 1)] ?? TRANSITIONS.cut)(
            (t - (st - pad)) / td,
            i,
          );
          style = r.b ?? {};
          over = r.over;
          z = r.aTop ? z - 3 : z;
        }
        if (i < shots.length - 1 && t >= en - pad && t < en + pad) {
          const r = (TRANSITIONS[tr(i)] ?? TRANSITIONS.cut)(
            (t - (en - pad)) / td,
            i + 1,
          );
          style = r.a ?? {};
        }
        const inFrom = Math.round((st - (i > 0 ? pad : 0)) * fps);
        const lead = i > 0 ? pad : 0;
        return (
          <Sequence
            key={i}
            from={inFrom}
            durationInFrames={Math.round(
              (s.len + lead + (i < shots.length - 1 ? pad : 0)) * fps,
            )}
            layout="none"
          >
            <AbsoluteFill style={{ zIndex: z }}>
              <AbsoluteFill style={{ ...style, overflow: "hidden" }}>
                <ShotView
                  n={s.n}
                  len={s.len + lead}
                  from={Math.max(0, (s.from ?? 0.2) - lead * (s.rate ?? 1))}
                  cam={s.cam}
                  rate={s.rate}
                />
              </AbsoluteFill>
              {over}
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- text effects
export type FxProps = {
  text: string;
  t: number;
  hold: number;
  W: number;
  H: number;
  accent: string;
  fps: number;
  font?: string;
};
const chars = (s: string) => Array.from(s.normalize("NFC"));
const words = (s: string) => s.split(" ");
const sp = (t: number, fps: number, delay = 0, damping = 14, mass = 0.7) =>
  spring({
    frame: Math.max(0, (t - delay) * fps),
    fps,
    config: { damping, mass },
  });
// Colour, stroke and shadow come from CSS variables so a "look" (LOOKS) can restyle any effect.
const base = (W: number, font?: string): CSS => ({
  fontFamily: font ?? "var(--fx-font, 'Be Vietnam Pro')",
  fontWeight: "var(--fx-weight, 800)" as unknown as number,
  fontSize: W * 0.088,
  color: "var(--fx-color, #fff)",
  lineHeight: 1.15,
  textAlign: "center",
  letterSpacing: "-0.01em",
  textShadow: "var(--fx-shadow, 0 3px 16px rgba(0,0,0,.45))",
  WebkitTextStroke: "var(--fx-stroke, 0 transparent)",
  paintOrder: "stroke fill",
  whiteSpace: "pre-wrap",
});

// Text looks: CSS variables for base() plus an optional box behind the line.
type Look = {
  color?: string;
  stroke?: string;
  shadow?: string;
  weight?: number;
  box?: CSS;
};
export const LOOKS: Record<string, Look> = {
  white: {},
  yellow_stroke: { color: "#ffe600", stroke: "0.07em #000", shadow: "none" },
  white_stroke: { color: "#fff", stroke: "0.07em #000", shadow: "none" },
  black_on_white: {
    color: "#111",
    shadow: "none",
    box: {
      background: "#fff",
      padding: "0.12em 0.4em",
      borderRadius: "0.18em",
    },
  },
  white_on_black: {
    color: "#fff",
    shadow: "none",
    box: {
      background: "rgba(0,0,0,.82)",
      padding: "0.12em 0.4em",
      borderRadius: "0.18em",
    },
  },
  accent_box: {
    color: "#111",
    shadow: "none",
    box: {
      background: "#ffb02e",
      padding: "0.12em 0.4em",
      borderRadius: "0.6em",
    },
  },
  gold: {
    color: "#f1d48a",
    shadow: "0 2px 0 #8a6a2a, 0 6px 18px rgba(0,0,0,.5)",
  },
  neon_cyan: {
    color: "#e9ffff",
    shadow: "0 0 6px #7df9ff, 0 0 18px #00e5ff, 0 0 40px #00b3ff",
  },
  neon_pink: {
    color: "#fff0fb",
    shadow: "0 0 6px #ff7ad9, 0 0 18px #ff2fb4, 0 0 40px #c400ff",
  },
  outline: { color: "transparent", stroke: "0.025em #fff", shadow: "none" },
  hard_shadow: { color: "#fff", shadow: "0.06em 0.06em 0 #111" },
  pastel: { color: "#ffd6e8", shadow: "0 3px 14px rgba(120,40,90,.45)" },
  mint: { color: "#b9fff0", shadow: "0 3px 14px rgba(0,80,60,.5)" },
  red_alert: {
    color: "#fff",
    shadow: "none",
    box: {
      background: "#e5242b",
      padding: "0.1em 0.38em",
      borderRadius: "0.12em",
    },
  },
  glass: {
    color: "#fff",
    shadow: "none",
    box: {
      background: "rgba(255,255,255,.16)",
      backdropFilter: "blur(14px)",
      border: "1px solid rgba(255,255,255,.35)",
      padding: "0.14em 0.45em",
      borderRadius: "0.3em",
    },
  },
  thin: { weight: 400, shadow: "0 2px 10px rgba(0,0,0,.5)" },
};
const Row: React.FC<{ children: React.ReactNode; style?: CSS }> = ({
  children,
  style,
}) => (
  <div
    style={{
      display: "flex",
      flexWrap: "wrap",
      justifyContent: "center",
      alignItems: "baseline",
      columnGap: "0.28em",
      ...style,
    }}
  >
    {children}
  </div>
);
const gradText = (bg: string, extra: CSS = {}): CSS => ({
  background: bg,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
  textShadow: "none",
  ...extra,
});

export const TEXT_FX: Record<string, (p: FxProps) => React.ReactNode> = {
  fade_up: ({ text, t, W, font }) => (
    <div
      style={{
        ...base(W, font),
        opacity: iv(t, [0, 0.6], [0, 1]),
        transform: `translateY(${iv(t, [0, 0.8], [W * 0.06, 0])}px)`,
      }}
    >
      {text}
    </div>
  ),
  blur_in: ({ text, t, W, font }) => (
    <div
      style={{
        ...base(W, font),
        opacity: iv(t, [0, 0.5], [0, 1]),
        filter: `blur(${iv(t, [0, 0.8], [22, 0])}px)`,
        transform: `scale(${iv(t, [0, 0.9], [1.1, 1])})`,
      }}
    >
      {text}
    </div>
  ),
  typewriter: ({ text, t, W, font, fps }) => {
    const c = chars(text);
    const n = Math.min(c.length, Math.floor(t * 16));
    const caret = Math.floor((t * fps) / 15) % 2 === 0 || n < c.length;
    return (
      <div style={{ ...base(W, font), fontWeight: 700 }}>
        {c.slice(0, n).join("")}
        <span
          style={{ opacity: caret ? 1 : 0, color: "#fff", fontWeight: 300 }}
        >
          |
        </span>
      </div>
    );
  },
  word_pop: ({ text, t, W, fps, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) => {
        const s = sp(t, fps, i * 0.12, 9, 0.6);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: `scale(${s})`,
              opacity: Math.min(1, s * 3),
            }}
          >
            {w}
          </span>
        );
      })}
    </Row>
  ),
  char_rise: ({ text, t, W, font }) => (
    <div style={base(W, font)}>
      {chars(text).map((c, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            opacity: iv(t, [i * 0.035, i * 0.035 + 0.3], [0, 1]),
            transform: `translateY(${iv(t, [i * 0.035, i * 0.035 + 0.5], [0.6, 0])}em)`,
          }}
        >
          {c}
        </span>
      ))}
    </div>
  ),
  mask_reveal: ({ text, t, W, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            overflow: "hidden",
            paddingBottom: "0.12em",
          }}
        >
          <span
            style={{
              display: "inline-block",
              transform: `translateY(${iv(t, [i * 0.08, i * 0.08 + 0.7], [110, 0])}%)`,
            }}
          >
            {w}
          </span>
        </span>
      ))}
    </Row>
  ),
  slide_left: ({ text, t, W, fps, font }) => {
    const s = sp(t, fps, 0, 16, 0.8);
    return (
      <div
        style={{
          ...base(W, font),
          transform: `translateX(${(1 - s) * -W}px)`,
          filter: `blur(${(1 - s) * 12}px)`,
        }}
      >
        {text}
      </div>
    );
  },
  zoom_settle: ({ text, t, W, font }) => (
    <div
      style={{
        ...base(W, font),
        opacity: iv(t, [0, 0.3], [0, 1]),
        transform: `scale(${iv(t, [0, 0.7], [2.4, 1])})`,
        filter: `blur(${iv(t, [0, 0.6], [10, 0])}px)`,
      }}
    >
      {text}
    </div>
  ),
  tracking_in: ({ text, t, W, font }) => (
    <div
      style={{
        ...base(W, font),
        opacity: iv(t, [0, 0.6], [0, 1]),
        letterSpacing: `${iv(t, [0, 1.1], [0.55, -0.01])}em`,
        filter: `blur(${iv(t, [0, 0.8], [8, 0])}px)`,
      }}
    >
      {text}
    </div>
  ),
  shine_sweep: ({ text, t, W, font }) => (
    <div
      style={{
        ...base(W, font),
        ...gradText(
          "linear-gradient(110deg,#fff 40%,#fff6cf 48%,#ffffff 52%,#fff 60%)",
          {
            backgroundSize: "300% 100%",
            backgroundPosition: `${iv(t, [0.6, 1.8], [100, 0], INOUT)}% 0`,
          },
        ),
        filter: "drop-shadow(0 3px 12px rgba(0,0,0,.45))",
        opacity: iv(t, [0, 0.5], [0, 1]),
        transform: `translateY(${iv(t, [0, 0.6], [W * 0.03, 0])}px)`,
      }}
    >
      {text}
    </div>
  ),
  neon_glow: ({ text, t, W }) => {
    const on = t > 0.7 || [0.1, 0.25, 0.45].some((x) => t > x && t < x + 0.08);
    return (
      <div
        style={{
          ...base(W, "Barlow Condensed"),
          fontStyle: "italic",
          fontWeight: 900,
          color: on ? "#eaffff" : "rgba(120,240,255,.25)",
          textShadow: on
            ? "0 0 6px #7df9ff,0 0 18px #00e5ff,0 0 40px #00b3ff,0 0 80px #0077ff"
            : "none",
        }}
      >
        {text}
      </div>
    );
  },
  outline_fill: ({ text, t, W, font }) => {
    const k = iv(t, [0.5, 1.4], [0, 100], INOUT);
    return (
      <div style={{ position: "relative", opacity: iv(t, [0, 0.4], [0, 1]) }}>
        <div
          style={{
            ...base(W, font),
            color: "transparent",
            WebkitTextStroke: `${W * 0.004}px #fff`,
            textShadow: "none",
          }}
        >
          {text}
        </div>
        <div
          style={{
            ...base(W, font),
            position: "absolute",
            inset: 0,
            clipPath: `inset(0 ${100 - k}% 0 0)`,
          }}
        >
          {text}
        </div>
      </div>
    );
  },
  gradient_flow: ({ text, t, W, accent, font }) => (
    <div
      style={{
        ...base(W, font),
        ...gradText(
          `linear-gradient(90deg,${accent},#ffffff,#8be9fd,${accent})`,
          {
            backgroundSize: "300% 100%",
            backgroundPosition: `${(t * 40) % 300}% 0`,
          },
        ),
        filter: "drop-shadow(0 3px 12px rgba(0,0,0,.5))",
        opacity: iv(t, [0, 0.5], [0, 1]),
      }}
    >
      {text}
    </div>
  ),
  flip3d: ({ text, t, W, font }) => (
    <Row style={{ ...base(W, font), perspective: 800 }}>
      {words(text).map((w, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            transformOrigin: "50% 100%",
            transform: `rotateX(${iv(t, [i * 0.1, i * 0.1 + 0.6], [-95, 0])}deg)`,
            opacity: iv(t, [i * 0.1, i * 0.1 + 0.2], [0, 1]),
          }}
        >
          {w}
        </span>
      ))}
    </Row>
  ),
  bounce_drop: ({ text, t, W, H, fps, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) => {
        const s = sp(t, fps, i * 0.1, 7, 0.8);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: `translateY(${(1 - s) * -H * 0.35}px)`,
            }}
          >
            {w}
          </span>
        );
      })}
    </Row>
  ),
  karaoke: ({ text, t, W, accent, font }) => {
    const k = (t - 0.3) / 0.35;
    return (
      <Row style={{ ...base(W, font), opacity: iv(t, [0, 0.3], [0, 1]) }}>
        {words(text).map((w, i) => (
          <span
            key={i}
            style={{
              display: "inline-block",
              color: k >= i ? accent : "rgba(255,255,255,.55)",
              transform: `scale(${k >= i && k < i + 1 ? 1.08 : 1})`,
            }}
          >
            {w}
          </span>
        ))}
      </Row>
    );
  },
  underline_draw: ({ text, t, W, accent, font }) => (
    <div
      style={{
        display: "inline-flex",
        flexDirection: "column",
        alignItems: "center",
        opacity: iv(t, [0, 0.4], [0, 1]),
      }}
    >
      <div
        style={{
          ...base(W, font),
          transform: `translateY(${iv(t, [0, 0.6], [W * 0.03, 0])}px)`,
        }}
      >
        {text}
      </div>
      <div
        style={{
          height: W * 0.012,
          borderRadius: 99,
          background: accent,
          width: `${iv(t, [0.5, 1.2], [0, 100])}%`,
          marginTop: W * 0.01,
        }}
      />
    </div>
  ),
  marker_highlight: ({ text, t, W, font }) => (
    <Row style={{ ...base(W, font), textShadow: "none", color: "#111" }}>
      {words(text).map((w, i) => (
        <span
          key={i}
          style={{
            position: "relative",
            display: "inline-block",
            padding: "0 .12em",
          }}
        >
          <span
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "18%",
              bottom: "4%",
              background: "#ffe45c",
              transformOrigin: "0 50%",
              transform: `scaleX(${iv(t, [0.1 + i * 0.15, 0.4 + i * 0.15], [0, 1])}) skewX(-8deg)`,
              borderRadius: 4,
            }}
          />
          <span
            style={{
              position: "relative",
              opacity: iv(t, [i * 0.15, 0.25 + i * 0.15], [0, 1]),
            }}
          >
            {w}
          </span>
        </span>
      ))}
    </Row>
  ),
  scramble: ({ text, t, W, fps }) => {
    const pool = "ABCDEFGHKLMNOPQRSTUVXY0123456789#$%&";
    const f = Math.round(t * fps);
    return (
      <div style={{ ...base(W, "Be Vietnam Pro"), fontWeight: 700 }}>
        {chars(text)
          .map((c, i) =>
            c === " " || t > 0.25 + i * 0.045
              ? c
              : pool[
                  Math.floor(random(`s${i}${Math.floor(f / 2)}`) * pool.length)
                ],
          )
          .join("")}
      </div>
    );
  },
  wave: ({ text, t, W, font }) => (
    <div style={{ ...base(W, font), opacity: iv(t, [0, 0.5], [0, 1]) }}>
      {chars(text).map((c, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            whiteSpace: "pre",
            transform: `translateY(${Math.sin(t * 5 - i * 0.45) * W * 0.014}px)`,
          }}
        >
          {c}
        </span>
      ))}
    </div>
  ),
  glitch_rgb: ({ text, t, W, fps }) => {
    const f = Math.round(t * fps);
    const live = t < 0.6 || random(`gl${Math.floor(f / 3)}`) > 0.9;
    const dx = live ? (random(`gx${f}`) - 0.5) * W * 0.03 : 0;
    const st: CSS = {
      ...base(W, "Be Vietnam Pro"),
      position: "absolute",
      inset: 0,
      textShadow: "none",
    };
    return (
      <div style={{ position: "relative", opacity: t < 0.1 ? 0 : 1 }}>
        <div style={{ ...base(W), visibility: "hidden" }}>{text}</div>
        <div
          style={{
            ...st,
            color: "#ff2a6d",
            transform: `translateX(${-dx - (live ? 3 : 0)}px)`,
            mixBlendMode: "screen",
          }}
        >
          {text}
        </div>
        <div
          style={{
            ...st,
            color: "#05d9e8",
            transform: `translateX(${dx + (live ? 3 : 0)}px)`,
            mixBlendMode: "screen",
          }}
        >
          {text}
        </div>
        <div
          style={{
            ...st,
            color: "#fff",
            clipPath: live
              ? `inset(${random(`c${f}`) * 60}% 0 ${random(`d${f}`) * 30}% 0)`
              : "none",
          }}
        >
          {text}
        </div>
      </div>
    );
  },
  box_pop: ({ text, t, W, fps, accent }) => {
    const s = sp(t, fps, 0, 12, 0.6);
    return (
      <div
        style={{
          display: "inline-block",
          background: accent,
          borderRadius: W * 0.03,
          padding: `${W * 0.02}px ${W * 0.045}px`,
          transform: `scale(${s})`,
          boxShadow: "0 10px 30px rgba(0,0,0,.35)",
        }}
      >
        <div
          style={{
            ...base(W),
            fontSize: W * 0.07,
            color: "#111",
            textShadow: "none",
            opacity: iv(t, [0.15, 0.4], [0, 1]),
          }}
        >
          {text}
        </div>
      </div>
    );
  },
  split_line: ({ text, t, W, accent, font }) => {
    const ws = words(text);
    const h = Math.ceil(ws.length / 2);
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: W * 0.012,
        }}
      >
        <div style={{ overflow: "hidden" }}>
          <div
            style={{
              ...base(W, font),
              transform: `translateY(${iv(t, [0.35, 0.9], [110, 0])}%)`,
            }}
          >
            {ws.slice(0, h).join(" ")}
          </div>
        </div>
        <div
          style={{
            height: 3,
            background: accent,
            width: `${iv(t, [0, 0.45], [0, 80])}%`,
          }}
        />
        <div style={{ overflow: "hidden" }}>
          <div
            style={{
              ...base(W, font),
              fontWeight: 600,
              fontSize: W * 0.06,
              transform: `translateY(${iv(t, [0.35, 0.9], [-110, 0])}%)`,
            }}
          >
            {ws.slice(h).join(" ")}
          </div>
        </div>
      </div>
    );
  },
  long_shadow: ({ text, t, W, accent, font }) => {
    const n = Math.round(iv(t, [0.2, 1], [0, 18]));
    const sh = Array.from(
      { length: n },
      (_, i) => `${i + 1}px ${i + 1}px 0 ${accent}`,
    ).join(",");
    return (
      <div
        style={{
          ...base(W, font),
          textShadow: sh || "none",
          opacity: iv(t, [0, 0.3], [0, 1]),
          transform: `translate(${-n / 2}px, ${-n / 2}px)`,
        }}
      >
        {text}
      </div>
    );
  },
  chrome_metal: ({ text, t, W }) => (
    <div
      style={{
        ...base(W, "Be Vietnam Pro"),
        fontWeight: 800,
        ...gradText(
          "linear-gradient(180deg,#ffffff 0%,#dfe3e8 38%,#7d848e 50%,#c9ced6 62%,#ffffff 100%)",
        ),
        WebkitTextStroke: "1px rgba(255,255,255,.6)",
        filter: `drop-shadow(0 4px 10px rgba(0,0,0,.55)) brightness(${1 + 0.6 * Math.max(0, 1 - Math.abs(t - 1.2) * 3)})`,
        opacity: iv(t, [0, 0.4], [0, 1]),
        transform: `scale(${iv(t, [0, 0.7], [1.15, 1])})`,
      }}
    >
      {text}
    </div>
  ),
  gold_luxury: ({ text, t, W }) => (
    <div
      style={{
        ...base(W, "Playfair Display"),
        fontWeight: 700,
        ...gradText(
          "linear-gradient(110deg,#a67c2e 0%,#f7e3a1 25%,#c99a3d 45%,#fff2c4 50%,#c99a3d 55%,#e6c46a 80%,#a67c2e 100%)",
          {
            backgroundSize: "250% 100%",
            backgroundPosition: `${iv(t, [0.3, 2.2], [100, 0], INOUT)}% 0`,
          },
        ),
        filter: "drop-shadow(0 3px 10px rgba(0,0,0,.55))",
        opacity: iv(t, [0, 0.7], [0, 1]),
        letterSpacing: `${iv(t, [0, 1.4], [0.12, 0.02])}em`,
      }}
    >
      {text}
    </div>
  ),
  glass_plate: ({ text, t, W, fps }) => {
    const s = sp(t, fps, 0, 16, 0.8);
    return (
      <div
        style={{
          display: "inline-block",
          padding: `${W * 0.03}px ${W * 0.05}px`,
          borderRadius: W * 0.04,
          background: "rgba(255,255,255,.16)",
          backdropFilter: "blur(16px) saturate(1.4)",
          border: "1px solid rgba(255,255,255,.35)",
          transform: `scale(${0.85 + 0.15 * s})`,
          opacity: s,
          boxShadow: "0 12px 40px rgba(0,0,0,.25)",
        }}
      >
        <div
          style={{
            ...base(W),
            fontSize: W * 0.07,
            opacity: iv(t, [0.2, 0.5], [0, 1]),
          }}
        >
          {text}
        </div>
      </div>
    );
  },
  stamp: ({ text, t, W, accent }) => {
    const k = iv(t, [0, 0.18], [0, 1], Easing.in(Easing.cubic));
    const shk =
      t > 0.18 && t < 0.45 ? Math.sin(t * 90) * W * 0.006 * (0.45 - t) * 4 : 0;
    return (
      <div
        style={{
          display: "inline-block",
          border: `${W * 0.01}px solid ${accent}`,
          borderRadius: W * 0.02,
          padding: `${W * 0.01}px ${W * 0.035}px`,
          transform: `translate(${shk}px, ${shk}px) rotate(-6deg) scale(${2.2 - 1.2 * k})`,
          opacity: k,
        }}
      >
        <div
          style={{
            ...base(W),
            color: accent,
            textTransform: "uppercase",
            fontWeight: 900,
            textShadow: "none",
            fontSize: W * 0.075,
          }}
        >
          {text}
        </div>
      </div>
    );
  },
  counter: ({ text, t, W, accent, font }) => {
    const m = text.match(/\d+/);
    const n = m
      ? Math.round(
          Number(m[0]) * iv(t, [0.1, 1.3], [0, 1], Easing.out(Easing.cubic)),
        )
      : 0;
    return (
      <div style={{ ...base(W, font), opacity: iv(t, [0, 0.2], [0, 1]) }}>
        {m ? text.slice(0, m.index) : text}
        {m ? (
          <span style={{ color: accent, fontVariantNumeric: "tabular-nums" }}>
            {n}
          </span>
        ) : null}
        {m ? text.slice((m.index ?? 0) + m[0].length) : null}
      </div>
    );
  },
  rotate_in: ({ text, t, W, font }) => (
    <Row style={base(W, font)}>
      {words(text).map((w, i) => (
        <span
          key={i}
          style={{
            display: "inline-block",
            transformOrigin: "0% 100%",
            transform: `rotate(${iv(t, [i * 0.09, i * 0.09 + 0.6], [-80, 0])}deg)`,
            opacity: iv(t, [i * 0.09, i * 0.09 + 0.25], [0, 1]),
          }}
        >
          {w}
        </span>
      ))}
    </Row>
  ),
  stroke_draw: ({ text, t, W, H }) => (
    <svg
      width={W * 0.9}
      height={H * 0.12}
      viewBox={`0 0 ${W * 0.9} ${H * 0.12}`}
      style={{ overflow: "visible" }}
    >
      <text
        x="50%"
        y="70%"
        textAnchor="middle"
        fontFamily="Be Vietnam Pro"
        fontWeight={800}
        fontSize={W * 0.085}
        fill={`rgba(255,255,255,${iv(t, [1.1, 1.6], [0, 1])})`}
        stroke="#fff"
        strokeWidth={2}
        strokeDasharray={900}
        strokeDashoffset={iv(t, [0, 1.3], [900, 0], INOUT)}
      >
        {text}
      </text>
    </svg>
  ),
  emoji_burst: ({ text, t, W, fps, font }) => {
    const s = sp(t, fps, 0, 9, 0.6);
    return (
      <div style={{ position: "relative" }}>
        <div style={{ ...base(W, font), transform: `scale(${s})` }}>{text}</div>
        {Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const r = iv(t, [0.1, 0.9], [0, W * 0.38]);
          return (
            <span
              key={i}
              style={{
                position: "absolute",
                left: "50%",
                top: "45%",
                fontSize: W * 0.06,
                transform: `translate(-50%,-50%) translate(${Math.cos(a) * r}px, ${Math.sin(a) * r * 0.7}px) scale(${iv(t, [0.1, 0.4], [0, 1])})`,
                opacity: iv(t, [0.7, 1.3], [1, 0]),
              }}
            >
              {["✨", "⭐", "💫"][i % 3]}
            </span>
          );
        })}
      </div>
    );
  },
  spotlight: ({ text, t, W, font }) => (
    <>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: W * 3,
          height: W * 6,
          transform: "translate(-50%,-50%)",
          background: `radial-gradient(circle at 50% 50%, transparent ${W * 0.3}px, rgba(0,0,0,.78) ${W * 0.85}px)`,
          opacity: iv(t, [0, 0.6], [0, 1]),
        }}
      />
      <div
        style={{
          ...base(W, font),
          position: "relative",
          opacity: iv(t, [0.3, 1], [0, 1]),
          textShadow: "0 0 30px rgba(255,255,255,.6)",
        }}
      >
        {text}
      </div>
    </>
  ),
  two_tone: ({ text, t, W, accent, fps, font }) => {
    const ws = words(text);
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: W * 0.015,
        }}
      >
        <div
          style={{
            width: `${iv(t, [0, 0.5], [0, 18])}%`,
            height: 4,
            background: accent,
            borderRadius: 4,
          }}
        />
        <Row style={base(W, font)}>
          {ws.map((w, i) => {
            const s = sp(t, fps, 0.1 + i * 0.07, 16, 0.7);
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  color:
                    i >= ws.length - Math.ceil(ws.length / 3) ? accent : "#fff",
                  opacity: s,
                  transform: `translateY(${(1 - s) * 30}px)`,
                }}
              >
                {w}
              </span>
            );
          })}
        </Row>
      </div>
    );
  },
  lower_third: ({ text, t, W, accent, fps }) => {
    const s = sp(t, fps, 0, 18, 0.8);
    const s2 = sp(t, fps, 0.2, 18, 0.8);
    return (
      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
        }}
      >
        <div
          style={{
            background: accent,
            padding: `${W * 0.012}px ${W * 0.03}px`,
            transform: `translateX(${(1 - s) * -W}px)`,
          }}
        >
          <div
            style={{
              ...base(W),
              fontSize: W * 0.06,
              color: "#111",
              textShadow: "none",
              textAlign: "left",
            }}
          >
            {text}
          </div>
        </div>
        <div
          style={{
            background: "rgba(0,0,0,.75)",
            padding: `${W * 0.008}px ${W * 0.03}px`,
            transform: `translateX(${(1 - s2) * -W}px)`,
          }}
        >
          <div
            style={{
              ...base(W),
              fontSize: W * 0.038,
              fontWeight: 600,
              textAlign: "left",
            }}
          >
            TuNnD · túi len handmade
          </div>
        </div>
      </div>
    );
  },
  caption_pop: ({ text, t, W }) => {
    const ws = words(text);
    const k = Math.min(ws.length - 1, Math.floor(t / 0.32));
    return (
      <Row
        style={{
          ...base(W, "Be Vietnam Pro"),
          fontWeight: 900,
          fontSize: W * 0.075,
          textShadow: "none",
          WebkitTextStroke: `${W * 0.006}px #000`,
          paintOrder: "stroke fill",
        }}
      >
        {ws.slice(0, k + 1).map((w, i) => (
          <span
            key={i}
            style={{
              display: "inline-block",
              color: i === k ? "#ffe600" : "#fff",
              transform: `scale(${i === k ? iv(t - k * 0.32, [0, 0.12], [0.6, 1.1]) : 1})`,
            }}
          >
            {w}
          </span>
        ))}
      </Row>
    );
  },
};

// A text effect placed in the frame for `hold` seconds starting at Sequence 0, with a generic soft exit.
const FX_Y: Record<string, number> = { lower_third: 0.7, caption_pop: 0.66 };
export const TextFx: React.FC<{
  id: string;
  text: string;
  hold: number;
  accent?: string;
  y?: number;
  font?: string;
  look?: string;
}> = ({ id, text, hold, accent = "#ffb02e", y, font, look }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const t = f / fps;
  const out = iv(t, [hold - 0.35, hold], [1, 0], Easing.in(Easing.quad));
  const fx = TEXT_FX[id] ?? TEXT_FX.fade_up;
  const L = LOOKS[look ?? "white"] ?? {};
  const vars = {
    ...(L.color ? { "--fx-color": L.color } : {}),
    ...(L.stroke ? { "--fx-stroke": L.stroke } : {}),
    ...(L.shadow ? { "--fx-shadow": L.shadow } : {}),
    ...(L.weight ? { "--fx-weight": L.weight } : {}),
  } as CSS;
  const body = fx({ text, t, hold, W, H, accent, fps, font });
  return (
    <AbsoluteFill style={{ opacity: out, filter: `blur(${(1 - out) * 6}px)` }}>
      <div
        style={{
          position: "absolute",
          top: `${(y ?? FX_Y[id] ?? 0.36) * 100}%`,
          left: "6%",
          right: "6%",
          display: "flex",
          justifyContent: "center",
          ...vars,
        }}
      >
        {L.box ? (
          <div style={{ ...L.box, display: "inline-block" }}>{body}</div>
        ) : (
          body
        )}
      </div>
    </AbsoluteFill>
  );
};

// Shared with more.tsx (the second half of the library).
export {
  clamp,
  OUT,
  INOUT,
  shake,
  e as ease01,
  half,
  chars,
  words,
  sp,
  base,
  Row,
  gradText,
  FX_Y,
};
export type { CSS, TStyle, Cam, Grade };
