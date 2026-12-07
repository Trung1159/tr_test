import React from "react";
import { Easing, spring, useVideoConfig } from "remotion";
import { loadFont as loadInterTight } from "@remotion/google-fonts/InterTight";
import { loadFont as loadTikTok } from "@remotion/google-fonts/TikTokSans";
import { fades } from "./anim";
import { clockAt } from "./Timer";
import type { TimerLayer } from "./types";

// The job clock's 30-minute dial (capcut_autopilot/timer.py, chosen 2026-11-12 over a speedrun timer and a REC
// stamp): over the same honest value as Timer.clockAt (the recording second on screen, never backwards).
// Fonts load only when a clock is drawn: a Master render without one never waits on the network.
const SUBSETS: { subsets: ("latin" | "vietnamese")[] } = {
  subsets: ["latin", "vietnamese"],
};
let FONTS: { tiktok: string; inter: string } | null = null;
export const fonts = () => {
  if (!FONTS) {
    FONTS = {
      tiktok: loadTikTok("normal", {
        weights: ["700", "800", "900"],
        ...SUBSETS,
      }).fontFamily,
      inter: loadInterTight("normal", { weights: ["600", "800"], ...SUBSETS })
        .fontFamily,
    };
  }
  return FONTS;
};

const CYAN = "#7DF9E8";
const INK = "#0B1A24";
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (p: number) => {
  const q = clamp01(p);
  return q * q * (3 - 2 * q);
};
const outCubic = Easing.bezier(0.16, 1, 0.3, 1);
const ease = (p: number) => outCubic(clamp01(p));
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const mmss = (v: number) => {
  const s = Math.max(0, Math.floor(v + 1e-6));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};

type P = TimerLayer["params"];

// Odometer: the seconds digit rolls on every step (in ROLL s at normal speed, continuously when time runs
// faster than that); a higher digit moves only while every digit below it is turning over, like a real
// counter, so a fast roll never shows a value the clock did not pass through.
const ROLL = 0.22;
const COLS: [number, number][] = [
  [600, 10],
  [60, 10],
  [10, 6],
  [1, 10],
];
const Odo: React.FC<{
  v: number;
  ahead?: number;
  rate: number;
  size: number;
  font: string;
  weight: number;
  color: string;
}> = ({ v, ahead, rate, size, font, weight, color }) => {
  const x = Math.max(0, v);
  // seconds column: its own step progress — only toward a second the clock reaches (it may be about to stop)
  const f = x - Math.floor(x);
  const w = Math.min(1, ROLL * Math.max(rate, 1));
  const goes = ahead === undefined || Math.floor(ahead) > Math.floor(x);
  let q = rate <= 0 || !goes ? 0 : w >= 1 ? f : ease((f - (1 - w)) / w);
  const digits: { d: number; base: number; q: number }[] = [];
  for (let i = COLS.length - 1; i >= 0; i--) {
    const [place, base] = COLS[i];
    const d = Math.floor(x / place) % base;
    digits.unshift({ d, base, q });
    if (d !== base - 1) {
      q = 0; // this digit is not about to wrap: the ones above stay put
    }
  }
  const cell = (i: number, g: { d: number; base: number; q: number }) => (
    <span
      key={i}
      style={{
        display: "inline-block",
        position: "relative",
        width: "0.6em",
        height: "1em",
        overflow: "hidden",
      }}
    >
      {[0, 1].map((k) => (
        <span
          key={k}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            textAlign: "center",
            top: `${(k - g.q).toFixed(4)}em`,
          }}
        >
          {(g.d + k) % g.base}
        </span>
      ))}
    </span>
  );
  return (
    <span
      style={{
        display: "inline-flex",
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1,
        color,
      }}
    >
      {cell(0, digits[0])}
      {cell(1, digits[1])}
      <span
        style={{
          display: "inline-block",
          width: "0.3em",
          textAlign: "center",
          translate: "0 -0.06em",
        }}
      >
        :
      </span>
      {cell(2, digits[2])}
      {cell(3, digits[3])}
    </span>
  );
};

const Check: React.FC<{ size: number; color: string; p?: number }> = ({
  size,
  color,
  p = 1,
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ flex: "none" }}>
    <circle cx="12" cy="12" r="11" fill={color} opacity={smooth(p * 2)} />
    <path
      d="M6.5 12.5 L10.4 16.2 L17.6 8.4"
      fill="none"
      stroke={INK}
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - smooth((p - 0.3) / 0.7)}
    />
  </svg>
);

const glass = (H: number, a = 0.55): React.CSSProperties => ({
  background: `linear-gradient(160deg, rgba(255,255,255,0.10), rgba(255,255,255,0.02) 55%), rgba(10,12,14,${a})`,
  border: `${Math.max(1, 0.0006 * H)}px solid rgba(255,255,255,0.14)`,
  backdropFilter: `blur(${(0.0075 * H).toFixed(1)}px)`,
  boxShadow: `0 ${0.008 * H}px ${0.026 * H}px rgba(0,0,0,0.32)`,
});

const shadow = (H: number) =>
  `0 ${0.0012 * H}px ${0.008 * H}px rgba(0,0,0,0.55)`;

// Hook lines over the intro: each springs in, all leave together before the clock starts.
const Hook: React.FC<{
  lines: P["hook"];
  now: number;
  end: number;
  top: number;
}> = ({ lines, now, end, top }) => {
  const { fps, width: W, height: H } = useVideoConfig();
  if (!lines || now > end) {
    return null;
  }
  const out = 1 - smooth((now - (end - 0.35)) / 0.35);
  return (
    <div
      style={{
        position: "absolute",
        left: 0.05 * W,
        right: 0.05 * W,
        top: top * H,
        textAlign: "center",
        opacity: out,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: `${-0.03 * H}px ${-0.05 * W}px`,
          background:
            "radial-gradient(closest-side, rgba(0,0,0,0.5), rgba(0,0,0,0))",
          filter: `blur(${0.01 * H}px)`,
        }}
      />
      {lines.map((l, i) => {
        const p = spring({
          frame: (now - 0.12 - i * 0.28) * fps,
          fps,
          config: { damping: 15, stiffness: 140 },
        });
        return (
          <div
            key={i}
            style={{
              fontFamily: fonts().tiktok,
              fontWeight: l.weight ?? 900,
              fontSize: l.size * H,
              lineHeight: 1.08,
              letterSpacing: (l.tracking ?? 0) * H,
              color: l.color ?? "#FFFFFF",
              textShadow: `${shadow(H)}, 0 0 ${0.02 * H}px rgba(0,0,0,0.45)`,
              position: "relative",
              opacity: clamp01(p * 1.4),
              translate: `0 ${((1 - p) * 0.03 * H).toFixed(2)}px`,
              scale: String(0.9 + 0.1 * p),
              marginTop: i ? 0.008 * H : 0,
              whiteSpace: "pre-line",
            }}
          >
            {l.text}
          </div>
        );
      })}
    </div>
  );
};

// The laptop moves in the hand: a point on it (its lock-screen clock) through measured points [t, x, y].
const trackAt = (
  k: [number, number, number][],
  now: number,
): [number, number] => {
  if (!k.length) {
    return [0.5, 0.5];
  }
  const i = k.findIndex((q) => q[0] > now);
  if (i <= 0) {
    return i === 0
      ? [k[0][1], k[0][2]]
      : [k[k.length - 1][1], k[k.length - 1][2]];
  }
  const [t0, x0, y0] = k[i - 1];
  const [t1, x1, y1] = k[i];
  const f = smooth((now - t0) / (t1 - t0));
  return [lerp(x0, x1, f), lerp(y0, y1, f)];
};

const hiddenBy = (p: P, now: number) =>
  (p.hide ?? []).reduce(
    (m, [a, b]) => Math.min(m, clamp01(Math.max(a - now, now - b) / 0.3)),
    1,
  );

const rateAt = (p: P, now: number, fps: number) =>
  (clockAt(p, now) - clockAt(p, now - 1 / fps)) * fps;

// -------------------------------------------------------------------------------------------------- dial
const Ring: React.FC<{
  d: number;
  v: number;
  under: number;
  splits: number[];
  margin: number;
}> = ({ d, v, under, splits, margin }) => {
  const r = 42;
  const fill = clamp01(v / (under * 60));
  const ang = (x: number) => -Math.PI / 2 + 2 * Math.PI * x;
  return (
    <svg
      width={d}
      height={d}
      viewBox="0 0 100 100"
      style={{ overflow: "visible" }}
    >
      <circle cx="50" cy="50" r="49" fill="rgba(10,12,14,0.55)" />
      {Array.from({ length: 60 }, (_, i) => {
        const a = ang(i / 60);
        const long = i % 5 === 0;
        return (
          <line
            key={i}
            x1={50 + Math.cos(a) * (long ? 36.5 : 38)}
            y1={50 + Math.sin(a) * (long ? 36.5 : 38)}
            x2={50 + Math.cos(a) * 39.5}
            y2={50 + Math.sin(a) * 39.5}
            stroke="rgba(255,255,255,0.45)"
            strokeWidth={long ? 0.9 : 0.5}
          />
        );
      })}
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="5"
      />
      {/* the margin: from the hand round to the 30:00 mark */}
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke={CYAN}
        strokeOpacity={0.35}
        strokeWidth="5"
        pathLength={1}
        strokeDasharray={`${(1 - fill) * margin} 1`}
        strokeDashoffset={-fill}
        transform="rotate(-90 50 50)"
      />
      <circle
        cx="50"
        cy="50"
        r={r}
        fill="none"
        stroke={CYAN}
        strokeWidth="5"
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray={`${fill} 1`}
        transform="rotate(-90 50 50)"
      />
      <line
        x1="50"
        y1="2"
        x2="50"
        y2="10"
        stroke={CYAN}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {splits.map((x, i) => {
        const a = ang(clamp01(x / (under * 60)));
        return (
          <circle
            key={i}
            cx={50 + Math.cos(a) * r}
            cy={50 + Math.sin(a) * r}
            r="2.1"
            fill="#FFFFFF"
            stroke={INK}
            strokeWidth="0.6"
          />
        );
      })}
      <line
        x1="50"
        y1="50"
        x2={50 + Math.cos(ang(fill)) * 33}
        y2={50 + Math.sin(ang(fill)) * 33}
        stroke="#FFFFFF"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="50" cy="50" r="2.2" fill="#FFFFFF" />
      <text
        x="50"
        y="17"
        textAnchor="middle"
        fontSize="5.2"
        fontWeight="800"
        fill={CYAN}
        fontFamily={fonts().inter}
      >
        {under}:00
      </text>
    </svg>
  );
};

const chip = (H: number): React.CSSProperties => ({
  ...glass(H, 0.6),
  borderRadius: 0.009 * H,
  padding: `${0.005 * H}px ${0.011 * H}px`,
  fontFamily: fonts().tiktok,
  fontWeight: 800,
  fontSize: 0.02 * H,
  color: "#FFFFFF",
  whiteSpace: "nowrap",
  display: "inline-flex",
  alignItems: "center",
  gap: 0.006 * H,
});

// A 30-minute stopwatch: big and empty under the hook, docked top-left over the shelves while the job runs
// (out of the hands' way), a chip per finished step; at the end it shrinks into a result bar along the top
// edge so the finished laptop stays clear, and a ring marks the laptop's own clock agreeing with the time.
const Dial: React.FC<{ p: P; now: number; fade: number }> = ({
  p,
  now,
  fade,
}) => {
  const { fps, width: W, height: H } = useVideoConfig();
  const v = clockAt(p, now);
  const under = p.under ?? 0; // set only when the job beat the shop's usual time: no claim otherwise
  const scale = under || 30; // the ring's scale, which claims nothing
  const show = p.show ?? p.finish;
  const cardAt = p.cardAt ?? p.finish;
  // with a hook the empty ring sits big under it and docks as the clock starts; without one it appears docked
  // handoff: a product intro's coin lands on the dock at `show` and fades over the ring, already in place
  const intro = p.handoff
    ? Number(now >= show)
    : spring({
        frame: (p.hook ? now : now - show) * fps - 6,
        fps,
        config: { damping: 16, stiffness: 110 },
      });
  const dock = p.hook ? ease((now - (show - 0.5)) / 0.6) : 1;
  const fin = ease((now - cardAt) / 0.7);
  const big = { x: 0.5, y: 0.43, d: 0.46 };
  const docked = { x: 0.17, y: 0.185, d: 0.27 };
  const end = { x: 0.13, y: (p.cardTop ?? 0.082) + 0.066, d: 0.19 };
  const x = lerp(lerp(big.x, docked.x, dock), end.x, fin);
  const y = lerp(lerp(big.y, docked.y, dock), end.y, fin);
  const d = lerp(lerp(big.d, docked.d, dock), end.d, fin) * W;
  const away = fin > 0 ? 1 : hiddenBy(p, now); // a caption burnt in at the top: step aside, come back
  const margin = clamp01((now - cardAt - 0.8) / 0.9);
  const bar = spring({
    frame: (now - cardAt - 0.35) * fps,
    fps,
    config: { damping: 17, stiffness: 140 },
  });
  const done = (p.splits ?? []).filter((s) => now >= s.at);
  const shown = now < show ? 0 : v;
  const left = under ? under * 60 - Math.floor(p.final) : 0;
  // the step that just locked, shown beside the ring for a moment
  const recent = (p.splits ?? [])
    .slice(0, -1)
    .find((s) => now >= s.at && now < s.at + 1.8);
  const stepP = recent
    ? spring({
        frame: (now - recent.at) * fps,
        fps,
        config: { damping: 16, stiffness: 170 },
      })
    : 0;
  const stepOut = recent ? 1 - smooth((now - recent.at - 1.45) / 0.35) : 0;
  const startP = p.wall
    ? clamp01((now - show - 0.2) / 0.3) *
      (1 - smooth((now - show - 2.2) / 0.35))
    : 0;
  const lp = p.mark;
  const k = lp?.track ?? [];
  // only where the laptop's clock was measured: fades in and out at the ends of the track
  const measured = k.length
    ? clamp01((now - k[0][0]) / 0.3) * clamp01((k[k.length - 1][0] - now) / 0.3)
    : 0;
  const mark = lp
    ? spring({
        frame: (now - cardAt - 1.1) * fps,
        fps,
        config: { damping: 15, stiffness: 120 },
      }) * measured
    : 0;
  const [mx, my] = trackAt(k, now);
  const sideX = (docked.x + docked.d / 2) * W + 0.025 * W;
  return (
    <>
      {/* result bar: behind the shrunken ring */}
      {bar > 0.01 ? (
        <div
          style={{
            position: "absolute",
            left: 0.03 * W,
            right: 0.03 * W,
            top: (p.cardTop ?? 0.082) * H,
            height: 0.142 * H,
            ...glass(H, 0.58),
            borderRadius: 0.016 * H,
            opacity: clamp01(bar * 1.5) * fade,
            scale: String(0.94 + 0.06 * bar),
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 0.24 * W,
              top: 0.012 * H,
              right: 0.03 * W,
            }}
          >
            <div
              style={{
                fontFamily: fonts().tiktok,
                fontWeight: 800,
                fontSize: 0.0135 * H,
                letterSpacing: 0.0016 * H,
                color: CYAN,
              }}
            >
              {p.title ?? "XONG TRONG"}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 0.012 * H,
                marginTop: 0.002 * H,
              }}
            >
              <Odo
                v={v}
                rate={0}
                size={0.052 * H}
                font={fonts().inter}
                weight={800}
                color="#FFFFFF"
              />
              {under ? (
                <span
                  style={{
                    fontFamily: fonts().tiktok,
                    fontWeight: 900,
                    fontSize: 0.021 * H,
                    color: INK,
                    background: CYAN,
                    borderRadius: 0.007 * H,
                    padding: `${0.004 * H}px ${0.011 * H}px`,
                    rotate: `${(-3 * margin).toFixed(2)}deg`,
                    scale: String(lerp(1.5, 1, ease(margin * 1.6))),
                    opacity: clamp01(margin * 2),
                  }}
                >
                  DƯỚI {under} PHÚT
                </span>
              ) : null}
            </div>
            <div
              style={{
                fontFamily: fonts().tiktok,
                fontWeight: 700,
                fontSize: 0.0165 * H,
                color: "rgba(255,255,255,0.9)",
                marginTop: 0.004 * H,
                opacity: margin,
              }}
            >
              {under ? (
                <>
                  còn dư{" "}
                  <span style={{ color: CYAN, fontWeight: 900 }}>
                    {mmss(left)}
                  </span>
                </>
              ) : null}
              {/* with seconds: two separately rounded minutes can read a minute longer than the clock */}
              <div
                style={{
                  fontSize: 0.0128 * H,
                  fontWeight: 600,
                  color: "rgba(255,255,255,0.78)",
                  marginTop: 0.002 * H,
                }}
              >
                {[p.scope, p.wall ? `${p.wall[0]} → ${p.wall[1]}` : null]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            </div>
          </div>
        </div>
      ) : null}
      <div
        style={{
          position: "absolute",
          left: x * W - d / 2,
          top: y * H - d / 2,
          width: d,
          height: d,
          opacity: clamp01(intro * 1.4) * fade * away,
          scale: String(0.85 + 0.15 * intro),
        }}
      >
        <Ring
          d={d}
          v={shown}
          under={scale}
          splits={done.map((s) => s.value)}
          margin={under ? margin : 0}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingTop: d * 0.1,
            opacity: 1 - fin, // the result bar carries the number at the end
          }}
        >
          <Odo
            v={shown}
            ahead={now < show ? 0 : clockAt(p, now + ROLL)}
            rate={rateAt(p, now, fps)}
            size={d * 0.21}
            font={fonts().inter}
            weight={800}
            color="#FFFFFF"
          />
          <div
            style={{
              fontFamily: fonts().inter,
              fontWeight: 600,
              fontSize: d * 0.07,
              color: "rgba(255,255,255,0.65)",
            }}
          >
            / {scale}:00
          </div>
        </div>
      </div>
      {/* the clock starts: when, by the phone's own record */}
      {startP > 0.01 && fin === 0 ? (
        <div
          style={{
            position: "absolute",
            left: sideX,
            top: (docked.y - 0.018) * H,
            opacity: startP * fade * away,
          }}
        >
          <span style={chip(H)}>Bắt đầu {p.wall?.[0].slice(0, 5)}</span>
        </div>
      ) : null}
      {/* a step finished */}
      {recent && fin === 0 ? (
        <div
          style={{
            position: "absolute",
            left: sideX,
            top: (docked.y - 0.018) * H,
            opacity: clamp01(stepP * 1.5) * stepOut * fade * away,
            translate: `${((1 - stepP) * -0.03 * W).toFixed(2)}px 0`,
          }}
        >
          <span style={chip(H)}>
            <Check size={0.02 * H} color={CYAN} p={clamp01(stepP * 1.4)} />
            {recent.name}
            <span style={{ color: CYAN }}>{mmss(recent.value)}</span>
          </span>
        </div>
      ) : null}
      {/* the laptop's own clock agrees */}
      {lp && mark > 0.01 ? (
        <>
          <div
            style={{
              position: "absolute",
              left: mx * W - (lp.size * W) / 2,
              top: my * H - (lp.size * W) / 2,
              width: lp.size * W,
              height: lp.size * W,
              borderRadius: "50%",
              border: `${0.0028 * H}px solid ${CYAN}`,
              boxShadow: `0 0 ${0.012 * H}px rgba(125,249,232,0.45)`,
              scale: String(lerp(1.6, 1, mark)),
              opacity: clamp01(mark * 1.5) * fade,
            }}
          />
          <div
            style={{
              position: "absolute",
              left: mx * W + (lp.size * W) / 2 + 0.015 * W,
              top: my * H - 0.017 * H,
              opacity: clamp01((mark - 0.3) * 2) * fade,
            }}
          >
            <span style={chip(H)}>
              {lp.caption}
              <Check
                size={0.02 * H}
                color={CYAN}
                p={clamp01((now - cardAt - 1.5) / 0.5)}
              />
            </span>
          </div>
        </>
      ) : null}
    </>
  );
};

export const JobClock: React.FC<{ l: TimerLayer; t: number }> = ({ l, t }) => {
  const now = l.start + t;
  const p = l.params;
  const fade = fades(t, l.duration, 0, l.fadeOut);
  const v = p.variant;
  return (
    <>
      <Hook
        lines={p.hook}
        now={now}
        end={(p.show ?? 4.6) - 0.1}
        top={p.hookTop ?? 0.27}
      />
      {v === "dial" ? <Dial p={p} now={now} fade={fade} /> : null}
    </>
  );
};
