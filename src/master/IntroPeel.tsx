import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import type { ProductLayer } from "./types";

// Product intro "peel-reveal" (user 2026-11-12: the lucas.vn photo in the intro, a new look on every video).
// For a full-body skin set: a sheet in the machine's colour covers the shop's photo and peels off corner to corner
// (its curled back catches the light), then the set's name in a serif and the page's positions tick in.
// No job clock hand-off: it rises out at its end. Designed for 1080x1920; times are 30 fps frames.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const outCubic = Easing.out(Easing.cubic);
const WIN = { w: 820, h: 520, top: 170 };
const LEN = 114;
const FLAP = 90; // width of the curled-back strip along the peel line, window px

type Product = { src: string; title: string; sub: string; fit: { size: number; x: number; y: number }; bg?: string };

export const IntroPeel: React.FC<{ l: ProductLayer; t: number }> = ({ l, t }) => {
  const { width: W, height: H } = useVideoConfig();
  const u = W / 1080;
  const f = t * 30;
  if (f < 0 || f >= LEN) {
    return null;
  }
  const p = l.params as ProductLayer["params"] & { products: Product[]; film?: string };
  const pr = p.products[0];
  const chips = p.chips ?? [];
  const accent = p.accent ?? "#FF8A3D";
  const film = p.film ?? "#1D1E21";

  const band = interpolate(f, [0, 8], [0, 1], clamp) * interpolate(f, [102, LEN], [1, 0], clamp);
  const pop = spring({ frame: f, fps: 30, config: { damping: 16, stiffness: 140, mass: 0.9 } });
  // the peel line x + y = L sweeps from the top-left corner to beyond the bottom-right one
  const D = WIN.w + WIN.h;
  const L = interpolate(f, [10, 36], [-FLAP, D + FLAP], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const exit = interpolate(f, [100, LEN], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const push = interpolate(f, [10, 100], [1.06, 1], clamp);
  const rise = (at: number) => {
    const q = interpolate(f, [at, at + 9], [0, 1], { ...clamp, easing: outCubic });
    return { opacity: q, transform: `translateY(${(1 - q) * 24 * u}px)` };
  };
  // polygon of {x + y >= a} inside the window, in window px
  const beyond = (a: number) => {
    const pts: [number, number][] = [];
    const c = [[0, 0], [WIN.w, 0], [WIN.w, WIN.h], [0, WIN.h]];
    for (let i = 0; i < 4; i++) {
      const [x1, y1] = c[i];
      const [x2, y2] = c[(i + 1) % 4];
      const s1 = x1 + y1 - a;
      const s2 = x2 + y2 - a;
      if (s1 >= 0) pts.push([x1, y1]);
      if ((s1 >= 0) !== (s2 >= 0)) {
        const k = s1 / (s1 - s2);
        pts.push([x1 + k * (x2 - x1), y1 + k * (y2 - y1)]);
      }
    }
    return pts.length ? `polygon(${pts.map(([x, y]) => `${x * u}px ${y * u}px`).join(",")})` : "polygon(0 0)";
  };
  const between = (a: number, b: number) => {
    // strip a <= x + y < b: the window minus {>= b} minus {< a}, drawn as {>= a} clipped by a mask of {< b}
    return { clipPath: beyond(a), maskImage: `linear-gradient(135deg, #000 ${(b / D) * 100}%, transparent ${(b / D) * 100}%)` };
  };

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          height: 0.58 * H,
          opacity: band,
          background: "linear-gradient(180deg, rgba(10,10,12,0.66) 0%, rgba(10,10,12,0.48) 62%, rgba(10,10,12,0) 100%)",
        }}
      />
      <div style={{ position: "absolute", inset: 0, opacity: 1 - exit, transform: `translateY(${-50 * exit * u}px)` }}>
        <div
          style={{
            position: "absolute",
            left: ((1080 - WIN.w) / 2) * u,
            top: WIN.top * u,
            width: WIN.w * u,
            height: WIN.h * u,
            borderRadius: 22 * u,
            overflow: "hidden",
            background: pr.bg ?? "#FFFFFF",
            boxShadow: `0 ${20 * u}px ${50 * u}px rgba(0,0,0,0.5), 0 0 0 ${3 * u}px ${accent}`,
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
          {/* the sheet still on: everything past the curl */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(135deg, ${film} 0%, #2A2C30 55%, ${film} 100%)`,
              clipPath: beyond(L + FLAP),
            }}
          />
          {/* the curled-back strip: the film's lighter underside, brightest at the fold */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(135deg, rgba(255,255,255,0) ${((L - 10) / D) * 100}%, rgba(235,238,242,0.95) ${((L + FLAP * 0.75) / D) * 100}%, #8E9298 ${((L + FLAP) / D) * 100}%)`,
              boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.4)",
              ...between(L, L + FLAP),
            }}
          />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: (WIN.top + WIN.h + 54) * u, textAlign: "center" }}>
          <div
            style={{
              ...rise(38),
              fontFamily: '"Playfair Display", serif',
              fontWeight: 700,
              fontSize: 76 * u,
              lineHeight: 1.05,
              color: "#FFFFFF",
              textShadow: `0 ${6 * u}px ${24 * u}px rgba(0,0,0,0.55)`,
              whiteSpace: "nowrap",
            }}
          >
            {pr.title}
          </div>
          <div
            style={{
              ...rise(43),
              marginTop: 12 * u,
              fontFamily: '"Be Vietnam Pro", sans-serif',
              fontWeight: 700,
              fontSize: 32 * u,
              color: accent,
              textShadow: `0 ${4 * u}px ${16 * u}px rgba(0,0,0,0.6)`,
              whiteSpace: "nowrap",
            }}
          >
            {pr.sub}
          </div>
          <div
            style={{
              margin: `${24 * u}px auto 0`,
              width: 760 * u,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: `${12 * u}px ${14 * u}px`,
            }}
          >
            {chips.map((c, i) => (
              <div
                key={c}
                style={{
                  ...rise(52 + 5 * i),
                  padding: `${9 * u}px ${20 * u}px`,
                  borderRadius: 12 * u,
                  background: "rgba(16,16,18,0.78)",
                  border: `${2 * u}px solid rgba(255,255,255,0.22)`,
                  color: "#FFFFFF",
                  fontFamily: '"Be Vietnam Pro", sans-serif',
                  fontWeight: 700,
                  fontSize: 28 * u,
                  whiteSpace: "nowrap",
                }}
              >
                <span style={{ color: accent, marginRight: 8 * u }}>✓</span>
                {c}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
