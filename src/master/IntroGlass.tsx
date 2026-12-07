import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import { fonts } from "./JobClock";
import type { ProductLayer } from "./types";

// Product intro "glass-sheet" (user 2026-11-12: the lucas.vn photo in the intro, a new look on every video).
// For a single screen protector: the shop's photo sits in a screen-shaped window, a clear sheet slides down over
// it, a few scratches land on the sheet and a shine sweeps them away, then the name and the page's benefits.
// No job clock to land on: it simply rises out at its end. Designed for 1080x1920; times are 30 fps frames.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const outCubic = Easing.out(Easing.cubic);
const inCubic = Easing.in(Easing.cubic);
const INK = "#071A1F";
const WIN = { w: 760, h: 560, top: 170 };
const LEN = 114;
// scratch strokes across the window (window px), drawn one after another
const SCRATCHES = [
  "M 90 120 C 220 170, 340 150, 470 250",
  "M 300 420 C 420 360, 560 380, 690 300",
  "M 150 330 C 230 300, 300 310, 380 280",
];

type Product = { src: string; title: string; sub: string; fit: { size: number; x: number; y: number }; bg?: string };

export const IntroGlass: React.FC<{ l: ProductLayer; t: number }> = ({ l, t }) => {
  const { width: W, height: H } = useVideoConfig();
  const u = W / 1080;
  const f = t * 30;
  if (f < 0 || f >= LEN) {
    return null;
  }
  const p = l.params as ProductLayer["params"] & { products: Product[] };
  const pr = p.products[0];
  const chips = p.chips ?? [];
  const accent = p.accent ?? "#5EEAD4";
  const { tiktok, inter } = fonts();

  const band = interpolate(f, [0, 8], [0, 1], clamp) * interpolate(f, [102, LEN], [1, 0], clamp);
  const pop = spring({ frame: f, fps: 30, config: { damping: 15, stiffness: 150, mass: 0.9 } });
  const sheet = interpolate(f, [8, 26], [0, 1], { ...clamp, easing: outCubic });
  const sweep = interpolate(f, [44, 60], [-0.35, 1.35], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const exit = interpolate(f, [100, LEN], [0, 1], { ...clamp, easing: inCubic });
  const push = interpolate(f, [0, 100], [1, 1.04], clamp);
  const rise = (at: number) => {
    const q = interpolate(f, [at, at + 9], [0, 1], { ...clamp, easing: outCubic });
    return { opacity: q, transform: `translateY(${(1 - q) * 26 * u}px)` };
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          height: 0.56 * H,
          opacity: band,
          background: "linear-gradient(180deg, rgba(4,22,26,0.62) 0%, rgba(4,22,26,0.45) 60%, rgba(4,22,26,0) 100%)",
        }}
      />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - exit, transform: `translateY(${-50 * exit * u}px)` }}>
        <div
          style={{
            position: "absolute",
            left: (1080 - WIN.w) / 2 * u,
            top: WIN.top * u,
            width: WIN.w * u,
            height: WIN.h * u,
            borderRadius: 26 * u,
            overflow: "hidden",
            background: pr.bg ?? "#FFFFFF",
            border: `${10 * u}px solid #0E1114`,
            boxSizing: "content-box",
            boxShadow: `0 ${20 * u}px ${50 * u}px rgba(0,0,0,0.45)`,
            opacity: interpolate(f, [0, 5], [0, 1], clamp),
            transform: `scale(${0.9 + 0.1 * pop})`,
          }}
        >
          <Img
            src={staticFile(pr.src)}
            style={{
              position: "absolute",
              left: pr.fit.x * WIN.w * u,
              top: pr.fit.y * WIN.w * u,
              width: pr.fit.size * WIN.w * u,
              height: pr.fit.size * WIN.w * u,
              transform: `scale(${push})`,
            }}
          />
          {/* the clear sheet: slides down from the top, its pull tab in the corner */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              transform: `translateY(${(sheet - 1) * (WIN.h + 40) * u}px)`,
              background: "linear-gradient(160deg, rgba(255,255,255,0.30) 0%, rgba(255,255,255,0.06) 45%, rgba(255,255,255,0.16) 100%)",
              boxShadow: `inset 0 0 0 ${3 * u}px rgba(255,255,255,0.85)`,
              borderRadius: 16 * u,
            }}
          >
            <svg width={WIN.w * u} height={WIN.h * u} viewBox={`0 0 ${WIN.w} ${WIN.h}`} style={{ position: "absolute", inset: 0 }}>
              {SCRATCHES.map((d, i) => {
                const draw = interpolate(f, [27 + 4 * i, 34 + 4 * i], [0, 1], { ...clamp, easing: outCubic });
                // the sweep wipes each scratch as its line passes over it
                const gone = interpolate(sweep, [0.2 + 0.2 * i, 0.4 + 0.2 * i], [1, 0], clamp);
                return (
                  <path
                    key={i}
                    d={d}
                    fill="none"
                    stroke="rgba(16,24,32,0.55)"
                    strokeWidth={4}
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray={1}
                    strokeDashoffset={1 - draw}
                    opacity={gone}
                  />
                );
              })}
            </svg>
            <div
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                width: 160 * u,
                left: `${sweep * 100}%`,
                translate: "-50% 0",
                transform: "skewX(-18deg)",
                background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.75) 50%, rgba(255,255,255,0) 100%)",
              }}
            />
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: (WIN.top + WIN.h + 60) * u, textAlign: "center" }}>
          <div
            style={{
              ...rise(40),
              fontFamily: `${tiktok}, sans-serif`,
              fontWeight: 900,
              fontSize: 70 * u,
              lineHeight: 1.05,
              textTransform: "uppercase",
              color: "#FFFFFF",
              textShadow: `0 ${6 * u}px ${24 * u}px rgba(0,0,0,0.55)`,
              whiteSpace: "nowrap",
            }}
          >
            {pr.title}
          </div>
          <div
            style={{
              ...rise(45),
              marginTop: 10 * u,
              fontFamily: `${inter}, sans-serif`,
              fontWeight: 600,
              fontSize: 34 * u,
              color: accent,
              textShadow: `0 ${4 * u}px ${16 * u}px rgba(0,0,0,0.6)`,
              whiteSpace: "nowrap",
            }}
          >
            {pr.sub}
          </div>
          <div style={{ marginTop: 26 * u, display: "flex", justifyContent: "center", gap: 14 * u, flexWrap: "nowrap" }}>
            {chips.map((c, i) => (
              <div
                key={c}
                style={{
                  ...rise(54 + 5 * i),
                  padding: `${10 * u}px ${22 * u}px`,
                  borderRadius: 40 * u,
                  background: i === 0 ? accent : "rgba(7,26,31,0.72)",
                  border: `${3 * u}px solid ${accent}`,
                  color: i === 0 ? INK : "#FFFFFF",
                  fontFamily: `${inter}, sans-serif`,
                  fontWeight: 800,
                  fontSize: 28 * u,
                  whiteSpace: "nowrap",
                }}
              >
                {c}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
