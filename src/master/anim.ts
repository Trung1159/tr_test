import { Easing } from "remotion";
import type { Key, VideoLayer } from "./types";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// Concat keyframes: `at` is a fraction of the layer's own duration; values hold before the first and after
// the last key; a segment eases with the curve of the key it is heading to (no ease = linear).
export const keyValue = (keys: Key[] | undefined, u: number, fallback: number): number => {
  if (!keys || keys.length === 0) {
    return fallback;
  }
  if (u <= keys[0][0]) {
    return keys[0][1];
  }
  for (let i = 1; i < keys.length; i++) {
    const [a1, v1, ease] = keys[i];
    const [a0, v0] = keys[i - 1];
    if (u <= a1) {
      const p = a1 > a0 ? (u - a0) / (a1 - a0) : 1;
      const e = ease ? Easing.bezier(ease[0], ease[1], ease[2], ease[3])(p) : p;
      return v0 + (v1 - v0) * e;
    }
  }
  return keys[keys.length - 1][1];
};

// Opacity ramps of Concat's clip fadeIn / fadeOut (seconds), t = seconds into the layer.
export const fades = (t: number, dur: number, fadeIn: number, fadeOut: number): number => {
  const a = fadeIn > 0 ? clamp01(t / fadeIn) : 1;
  const b = fadeOut > 0 ? clamp01((dur - t) / fadeOut) : 1;
  return a * b;
};

const curveSpeed = (pts: { at: number; speed: number }[], u: number): number => {
  if (u <= pts[0].at) {
    return pts[0].speed;
  }
  for (let i = 1; i < pts.length; i++) {
    if (u <= pts[i].at) {
      const f = (u - pts[i - 1].at) / Math.max(1e-9, pts[i].at - pts[i - 1].at);
      return pts[i - 1].speed + f * (pts[i].speed - pts[i - 1].speed);
    }
  }
  return pts[pts.length - 1].speed;
};

// Source second shown t seconds into a main-track clip. Handles (t < 0 or t > duration, used by centred
// transitions) run at the clip's constant speed, or at 1x around a speed curve.
export const sourceTime = (v: VideoLayer, t: number): number => {
  const D = v.duration;
  if (!v.curve || v.curve.length === 0) {
    return v.srcIn + t * v.speed;
  }
  if (t <= 0) {
    return v.srcIn + t;
  }
  if (t >= D) {
    return v.srcIn + v.srcLen + (t - D);
  }
  const pts = [...v.curve].sort((a, b) => a.at - b.at);
  const steps = 400;
  let whole = 0;
  let part = 0;
  for (let i = 0; i < steps; i++) {
    const s = curveSpeed(pts, (i + 0.5) / steps);
    whole += s;
    if ((i + 0.5) / steps < t / D) {
      part += s;
    }
  }
  // scale so the curve consumes exactly srcLen over the clip
  return v.srcIn + (part / whole) * v.srcLen;
};
