import React from "react";
import { spring, useVideoConfig } from "remotion";
import { fades, sourceTime } from "./anim";
import type { TimerLayer, VideoLayer } from "./types";

// The job clock (capcut_autopilot/timer.py): the source second on screen = real time since the phone started
// recording. Hidden before `start`; rolls over the minutes a cut skips; never runs backwards; at `finish`
// it rolls to `final` and becomes the result card. Only fades, slides and digit rolls: no flash, no red.
const ROLL = 0.3; // seconds a cut's roll takes (clock_at in timer.py uses the same)
const FINISH_ROLL = 0.6;
const SUB_FOR = 2.0; // "Bắt đầu 14:02" shows this long after the pill enters
const MORPH = 0.5; // pill → result card
const INK = "rgba(8,12,16,0.62)";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (p: number) => 1 - (1 - clamp01(p)) ** 3;
const smooth = (p: number) => {
  const q = clamp01(p);
  return q * q * (3 - 2 * q);
};

type Seg = TimerLayer["params"]["segments"][number];
const asLayer = (s: Seg) => ({ ...s, type: "video" }) as unknown as VideoLayer;

// Clock value at timeline second `now` (absolute). Same rule as timer.clock_at.
export const clockAt = (p: TimerLayer["params"], now: number): number => {
  let shown = p.segments[0]?.srcIn ?? 0; // enters already reading the first body frame
  for (const s of p.segments) {
    if (now < s.start || s.start >= p.finish) {
      break;
    }
    const u = Math.min(now - s.start, s.duration);
    let src = sourceTime(asLayer(s), u);
    if (now < s.start + s.duration && u < ROLL && src > shown) {
      src = shown + (src - shown) * easeOut(u / ROLL);
    }
    shown = Math.max(shown, src);
  }
  if (now >= p.finish && p.final > shown) {
    shown += (p.final - shown) * easeOut((now - p.finish) / FINISH_ROLL);
  }
  return shown;
};

const speedNow = (p: TimerLayer["params"], now: number): number => {
  const s = p.segments.find(
    (x) => now >= x.start && now < x.start + x.duration && now < p.finish,
  );
  return s && s.duration > 0 ? s.srcLen / s.duration : 1;
};

const mmss = (v: number) => {
  const s = Math.max(0, Math.floor(v));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

// Fixed-width digit cells: the clock never changes width from one second to the next.
const Digits: React.FC<{ text: string; size: number; color: string }> = ({
  text,
  size,
  color,
}) => (
  <span
    style={{
      display: "inline-flex",
      color,
      fontSize: size,
      fontWeight: 800,
      lineHeight: 1,
    }}
  >
    {text.split("").map((ch, i) => (
      <span
        key={i}
        style={{
          display: "inline-block",
          width: ch === ":" ? "0.32em" : "0.62em",
          textAlign: "center",
        }}
      >
        {ch}
      </span>
    ))}
  </span>
);

const Watch: React.FC<{ size: number; color: string; fill: number }> = ({
  size,
  color,
  fill,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: "none" }}>
    <rect x="9" y="1" width="6" height="2.4" rx="1.2" fill={color} />
    <circle
      cx="12"
      cy="14"
      r="8.2"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
    />
    <circle cx="12" cy="14" r="5.2" fill={color} opacity={0.9 * fill} />
    <line
      x1="12"
      y1="14"
      x2="12"
      y2="9"
      stroke={fill > 0.5 ? "#0B1A24" : color}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

const Check: React.FC<{ size: number; color: string; p: number }> = ({
  size,
  color,
  p,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: "none" }}>
    <circle cx="12" cy="12" r="11" fill={color} opacity={smooth(p * 2)} />
    <path
      d="M6.5 12.5 L10.4 16.2 L17.6 8.4"
      fill="none"
      stroke="#0B1A24"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - smooth((p - 0.3) / 0.7)}
    />
  </svg>
);

export const Timer: React.FC<{ l: TimerLayer; t: number }> = ({ l, t }) => {
  const { fps, width: W, height: H } = useVideoConfig();
  const p = l.params;
  const accent = p.accent ?? "#7DF9E8";
  const now = l.start + t;
  const value = clockAt(p, now);
  const body = '"Be Vietnam Pro", sans-serif';
  // collision windows (a caption the bot cannot move sits where the pill is): fade out, then back
  const hidden = (p.hide ?? []).reduce(
    (m, [a, b]) => Math.min(m, clamp01(Math.max(a - now, now - b) / 0.3)),
    1,
  );
  const enter = spring({
    frame: t * fps,
    fps,
    config: { damping: 200 },
    durationInFrames: Math.round(0.35 * fps),
  });
  const sub = p.wall ? 1 - smooth((t - SUB_FOR) / 0.3) : 0;
  const cardAt = p.cardAt ?? p.finish; // a before/after reveal plays first: the pill waits, frozen
  const m = smooth((now - cardAt) / MORPH); // 0 pill … 1 card
  const card = clamp01((now - cardAt - MORPH * 0.6) / 0.4);
  const spd = speedNow(p, now);
  const fast = spd > 1.15 ? 1 : 0;
  const fill = p.under ? clamp01(value / (p.under * 60)) : 0;

  // pill geometry (fractions of the frame), interpolated into the card's
  const lerp = (a: number, b: number) => a + (b - a) * m;
  const left = lerp(0.6, 0.15) * W;
  const right = lerp(0.94, 0.85) * W;
  const top = lerp(p.top ?? 0.095, p.cardTop ?? p.top ?? 0.095) * H;
  const digit = lerp(0.028, 0.05) * H;
  const label = lerp(0.0108, 0.0125) * H;
  const pad = lerp(0.008, 0.012) * H;
  const opacity =
    enter * (m > 0 ? 1 : hidden) * fades(t, l.duration, 0, l.fadeOut);
  if (opacity <= 0.001) {
    return null;
  }
  return (
    <div
      style={{
        position: "absolute",
        left,
        top,
        width: right - left,
        translate: `0 ${((1 - enter) * 0.0045 * H).toFixed(2)}px`,
        opacity,
        boxSizing: "border-box",
        padding: `${pad}px ${pad * 1.25}px ${pad * 1.1}px`,
        borderRadius: lerp(0.0095, 0.016) * H,
        background: `linear-gradient(160deg, rgba(255,255,255,0.12), rgba(255,255,255,0.02) 50%), ${INK}`,
        border: `${Math.max(1, 0.0007 * H)}px solid rgba(255,255,255,0.18)`,
        backdropFilter: `blur(${(0.006 * H).toFixed(1)}px)`,
        boxShadow: `0 ${0.008 * H}px ${0.024 * H}px rgba(0,0,0,0.3)`,
        fontFamily: body,
        color: "#FFFFFF",
        textAlign: m > 0.5 ? "center" : "left",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: m > 0.5 ? "center" : "space-between",
          gap: 0.006 * H,
          fontSize: label,
          fontWeight: 700,
          letterSpacing: 0.0011 * H,
          color: "rgba(255,255,255,0.72)",
          whiteSpace: "nowrap",
        }}
      >
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.004 * H,
          }}
        >
          <Watch size={label * 1.35} color={accent} fill={m} />
          {m > 0.5
            ? (p.title ?? "HOÀN THIỆN TRONG")
            : (p.label ?? "THỜI GIAN THỰC")}
        </span>
        {m < 0.5 ? (
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 0.002 * H,
              color: accent,
              opacity: fast * (1 - 2 * m),
              fontWeight: 800,
            }}
          >
            <svg width={label * 1.1} height={label * 1.1} viewBox="0 0 24 24">
              <path
                d="M3 5 L12 12 L3 19 Z M12 5 L21 12 L12 19 Z"
                fill={accent}
              />
            </svg>
            x{(Math.round(spd * 10) / 10).toFixed(1)}
          </span>
        ) : null}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: m > 0.5 ? "center" : "flex-start",
          gap: 0.008 * H,
          marginTop: lerp(0.003, 0.005) * H,
        }}
      >
        <Digits text={mmss(value)} size={digit} color="#FFFFFF" />
        {card > 0 ? (
          <Check size={digit * 0.62} color={accent} p={card} />
        ) : null}
      </div>
      {p.under ? (
        <div
          style={{ position: "relative", marginTop: lerp(0.005, 0.009) * H }}
        >
          <div
            style={{
              height: lerp(0.0021, 0.003) * H,
              borderRadius: H,
              background: "rgba(255,255,255,0.16)",
            }}
          >
            <div
              style={{
                width: `${(fill * 100).toFixed(2)}%`,
                height: "100%",
                borderRadius: H,
                background: accent,
              }}
            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: 0.003 * H,
              fontSize: lerp(0.0086, 0.0098) * H,
              fontWeight: 600,
              color: "rgba(255,255,255,0.55)",
            }}
          >
            <span>00:00</span>
            <span>{p.under}:00</span>
          </div>
        </div>
      ) : null}
      {sub > 0 && m === 0 ? (
        <div
          style={{
            fontSize: label,
            fontWeight: 600,
            color: "rgba(255,255,255,0.7)",
            marginTop: 0.003 * H,
            opacity: sub,
          }}
        >
          Bắt đầu {p.wall?.[0]}
        </div>
      ) : null}
      {card > 0 && (p.scope || p.wall) ? (
        <div
          style={{
            fontSize: 0.0136 * H,
            fontWeight: 600,
            color: "rgba(255,255,255,0.82)",
            marginTop: 0.006 * H,
            opacity: card,
            lineHeight: 1.35,
          }}
        >
          {[p.scope, p.wall ? `${p.wall[0]} → ${p.wall[1]}` : null]
            .filter(Boolean)
            .join(" · ")}
        </div>
      ) : null}
    </div>
  );
};
