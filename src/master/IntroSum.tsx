import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, interpolateColors, spring, staticFile, useVideoConfig } from "remotion";
import { fonts } from "./JobClock";
import type { ProductLayer } from "./types";

// Product intro "one-plus-one" (user 2026-11-12: the lucas.vn photo of each product in the intro, a new look
// on every video). For a combo video: a giant "1 + 1" lands on the shelf wall, each "1" irises open into one
// product tile, the tiles lock under a sticker saying what the sum covers, and the "+" coin slides into the
// job clock's dock. Designed for 1080x1920 (px below are at that size); times are frames into the layer.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const NAVY = "#0B1424";
const outCubic = Easing.out(Easing.cubic);
const inCubic = Easing.in(Easing.cubic);
const inQuad = Easing.in(Easing.quad);
const inOutCubic = Easing.inOut(Easing.cubic);

const TILE = { w: 389, h: 509, win: 389, top: 144, left: [97, 529] };
const ROW = 337; // the digits, the tile irises and the coin share this row
const CX = [291.5, 723.5];
const PLUS_X = 507.6;
const STICKER_Y = 726;
const DOCK = { x: 0.17, y: 0.185, d: 0.27 }; // JobClock's docked ring, no hook (JobClock.tsx `docked`)

type Product = {
  src: string;
  title: string;
  sub: string;
  fit: { size: number; x: number; y: number }; // the photo inside its square window, window fractions
  zoom?: { to: number; ox: number; oy: number }; // slow push-in toward a point of the photo
  bg?: string; // behind a cut-out photo
};

export const IntroSum: React.FC<{ l: ProductLayer; t: number }> = ({ l, t }) => {
  const { width: W, height: H } = useVideoConfig();
  const u = W / 1080;
  const f = t * 30; // designed at 30 fps: the same seconds at any frame rate (the clock hand-off is timed in s)
  const p = l.params as ProductLayer["params"] & { products: Product[]; sticker: string[] };
  const accent = p.accent ?? "#C4E538";
  const tiktok = fonts().tiktok;
  if (f >= 136 || f < 0) {
    return null;
  }
  const sp = (at: number, damping: number, stiffness: number, mass = 1) =>
    spring({ frame: f - at, fps: 30, config: { damping, stiffness, mass } });

  const band = interpolate(f, [0, 9], [0, 1], clamp) * interpolate(f, [115.5, 126], [1, 0], clamp);
  const drift = interpolate(f, [8, 27], [1, 1.03], clamp);
  const digitsOut = interpolate(f, [27, 31], [0, 1], { ...clamp, easing: inCubic });
  const iris = interpolate(f, [27, 42], [0, 1], { ...clamp, easing: Easing.bezier(0.22, 1, 0.36, 1) });
  const tilt = interpolate(sp(27, 12, 140), [0, 1], [6, 3]);
  const lock = sp(78, 18, 160);
  const exit = interpolate(f, [114, 123], [0, 1], { ...clamp, easing: inQuad });
  const groupOut = f >= 126 ? 0 : 1;

  const digit = (i: number) => {
    const s = sp(i === 0 ? 0 : 8, 14, 180, 0.8);
    const op = interpolate(f, [i === 0 ? 0 : 8, i === 0 ? 6 : 14], [0, 1], clamp) * (1 - digitsOut);
    return (
      <div
        key={`d${i}`}
        style={{
          position: "absolute",
          left: CX[i] * u,
          top: ROW * u,
          translate: "-50% -50%",
          transform: `translateY(${interpolate(s, [0, 1], [-140, 0]) * u}px) scale(${interpolate(s, [0, 1], [1.25, 1]) * drift * (1 - 0.7 * digitsOut)})`,
          opacity: op,
          fontFamily: '"Barlow Condensed", sans-serif',
          fontWeight: 900,
          fontSize: 460 * u,
          lineHeight: 1,
          color: "#FFFFFF",
          textShadow: `0 ${10 * u}px ${36 * u}px rgba(0,0,0,0.5)`,
          whiteSpace: "nowrap",
        }}
      >
        1
      </div>
    );
  };

  const tile = (i: number) => {
    const pr = p.products[i];
    const dir = i === 0 ? -1 : 1;
    const rot = dir * tilt * (1 - lock);
    const slide = -dir * 18 * lock;
    const z = pr.zoom ? interpolate(f, [27, 114], [1, pr.zoom.to], clamp) : 1;
    const label = (at: number) => {
      const q = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: outCubic });
      return { opacity: q, transform: `translateY(${(1 - q) * 20 * u}px)` };
    };
    return (
      <div
        key={`t${i}`}
        style={{
          position: "absolute",
          left: (TILE.left[i] + slide) * u,
          top: TILE.top * u,
          width: TILE.w * u,
          height: TILE.h * u,
          borderRadius: 30 * u,
          overflow: "hidden",
          boxShadow: `0 ${18 * u}px ${40 * u}px rgba(0,0,0,0.38)`,
          outline: `${2 * u}px solid rgba(255,255,255,0.26)`,
          outlineOffset: -2 * u,
          transform: `rotate(${rot}deg) scale(${0.92 + 0.08 * iris})`,
          clipPath: `circle(${380 * iris * u}px at 50% ${193 * u}px)`,
          background: NAVY,
        }}
      >
        <div style={{ position: "relative", width: TILE.win * u, height: TILE.win * u, overflow: "hidden", background: pr.bg ?? "#000" }}>
          <Img
            src={staticFile(pr.src)}
            style={{
              position: "absolute",
              left: pr.fit.x * TILE.win * u,
              top: pr.fit.y * TILE.win * u,
              width: pr.fit.size * TILE.win * u,
              height: pr.fit.size * TILE.win * u,
              transform: `scale(${z})`,
              transformOrigin: pr.zoom
                ? `${(pr.zoom.ox - pr.fit.x) / pr.fit.size * 100}% ${(pr.zoom.oy - pr.fit.y) / pr.fit.size * 100}%`
                : "50% 50%",
            }}
          />
        </div>
        <div style={{ height: (TILE.h - TILE.win) * u, padding: `0 ${22 * u}px`, display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 * u }}>
          <div
            style={{
              ...label(i === 0 ? 35 : 38),
              fontFamily: '"Barlow Condensed", sans-serif',
              fontWeight: 900,
              fontSize: 42 * u,
              lineHeight: 1.1,
              letterSpacing: "0.01em",
              textTransform: "uppercase",
              color: "#FFFFFF",
              whiteSpace: "nowrap",
            }}
          >
            {pr.title}
          </div>
          <div
            style={{
              ...label(i === 0 ? 39 : 42),
              fontFamily: '"Be Vietnam Pro", sans-serif',
              fontWeight: 600,
              fontSize: 25 * u,
              lineHeight: 1.25,
              color: accent,
              whiteSpace: "nowrap",
            }}
          >
            {pr.sub}
          </div>
        </div>
      </div>
    );
  };

  const plate = interpolate(f, [83, 92], [0, 1], { ...clamp, easing: outCubic });
  const sticker = (
    <div
      style={{
        position: "absolute",
        left: PLUS_X * u,
        top: STICKER_Y * u,
        translate: "-50% -50%",
        height: 100 * u,
        padding: `${8 * u}px ${36 * u}px 0`,
        maxWidth: 700 * u,
        borderRadius: 50 * u,
        background: accent,
        clipPath: `inset(0 ${50 * (1 - plate)}% 0 ${50 * (1 - plate)}% round ${50 * u}px)`,
        display: "flex",
        alignItems: "center",
        gap: `0 ${0.28 * 80 * u}px`,
        whiteSpace: "nowrap",
        boxSizing: "border-box",
      }}
    >
      {p.sticker.map((w, i) => {
        const q = interpolate(f, [86 + 3 * i, 95 + 3 * i], [0, 1], { ...clamp, easing: outCubic });
        return (
          <span
            key={w + i}
            style={{
              display: "inline-block",
              opacity: q,
              transform: `translateY(${(1 - q) * 30 * u}px)`,
              fontFamily: '"Barlow Condensed", sans-serif',
              fontWeight: 900,
              fontSize: 80 * u,
              lineHeight: 1.15,
              letterSpacing: "0.01em",
              textTransform: "uppercase",
              color: NAVY,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );

  // the "+": giant and lime, then the glyph on the coin, then a disc that becomes the clock's base
  const plusIn = sp(4, 14, 180, 0.8);
  const plusShrink = interpolate(f, [27, 36], [0, 1], clamp);
  const coin = sp(28, 13, 200);
  const beat = interpolate(f, [78, 82.5, 87], [1, 1.12, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const hand = interpolate(f, [114, 126], [0, 1], { ...clamp, easing: inOutCubic });
  // lime and solid while the cards leave, then the clock's own dark base; it lands at f126 (the clock's
  // `show`, where the ring is already in place) and fades over it
  const lime = interpolate(f, [118, 124], [1, 0], clamp);
  const ghost = interpolate(f, [126, 136], [1, 0], clamp);
  const cx = interpolate(hand, [0, 1], [PLUS_X * u, DOCK.x * W]);
  const cy = interpolate(hand, [0, 1], [ROW * u, DOCK.y * H]);
  const d = interpolate(hand, [0, 1], [112 * u, 0.98 * DOCK.d * W]) * (f < 114 ? coin * beat : 1); // Ring's base: r 49/100
  const glyph = interpolate(f, [114, 119], [1, 0], clamp);

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          height: 0.46 * H,
          opacity: band,
          background: "linear-gradient(180deg, rgba(8,13,26,0.55) 0%, rgba(8,13,26,0.40) 50%, rgba(8,13,26,0) 100%)",
        }}
      />
      {groupOut ? (
        <div style={{ position: "absolute", inset: 0, opacity: 1 - exit, transform: `translateY(${-60 * exit * u}px) scale(${1 - 0.04 * exit})` }}>
          {[0, 1].map(tile)}
          {sticker}
        </div>
      ) : null}
      {[0, 1].map(digit)}
      {[0, 1].map((k) => (
        <div
          key={`c${k}`}
          style={{
            position: "absolute",
            left: cx,
            top: cy,
            width: d,
            height: d,
            translate: "-50% -50%",
            borderRadius: "50%",
            opacity: k === 0 ? (1 - lime) * ghost : lime,
            background: k === 0 ? "rgba(10,12,14,0.55)" : accent,
            border: k === 0 ? "none" : `${5 * u}px solid ${NAVY}`,
            boxShadow: k === 0 ? "none" : `0 ${8 * u}px ${20 * u}px rgba(0,0,0,0.35)`,
            boxSizing: "border-box",
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: f < 27 ? PLUS_X * u : cx,
          top: f < 27 ? ROW * u : cy,
          translate: "-50% -50%",
          transform: `scale(${f < 27 ? plusIn : (1 - 0.7 * plusShrink) * (f < 114 ? beat : 1)}) rotate(${interpolate(plusIn, [0, 1], [-90, 0])}deg)`,
          opacity: (f < 4 ? 0 : 1) * glyph,
          fontFamily: `${tiktok}, sans-serif`,
          fontWeight: 800,
          fontSize: 300 * u,
          lineHeight: 1,
          color: interpolateColors(coin, [0.3, 0.7], [accent, NAVY]), // navy only once the coin is under it
          textShadow: `0 ${10 * u}px ${36 * u}px rgba(0,0,0,${0.5 * (1 - Math.min(1, coin))})`,
        }}
      >
        +
      </div>
    </AbsoluteFill>
  );
};
