import React from "react";
import { AbsoluteFill, Img, spring, staticFile, useVideoConfig } from "remotion";
import { face } from "./fonts";
import type { ProductLayer } from "./types";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const INK = "#0B1A24";
const SHINE_AT = 0.5; // seconds: the card has landed
const SHINE_LEN = 0.9;
const CHIP_AT = 0.55;
const CHIP_STAGGER = 0.14;
const OUT = 0.35;

// "Which product is this?": the shop's product photo on a white card, over the footage blurred behind it.
// Inside the safe zone: TikTok's caption and buttons never cover the photo or the name.
export const ProductCard: React.FC<{ l: ProductLayer; t: number }> = ({ l, t }) => {
  const { fps, width: W, height: H } = useVideoConfig();
  const { name, sub, chips = [], accent = "#7DF9E8" } = l.params;
  const out = clamp01((l.duration - t) / OUT);
  const scrim = clamp01(t / OUT) * out;
  const pop = spring({ frame: t * fps, fps, config: { damping: 15, stiffness: 120, mass: 0.9 } });
  const band = -0.3 + 1.6 * clamp01((t - SHINE_AT) / SHINE_LEN);
  const title = face("Barlow Condensed Black");
  const body = '"Be Vietnam Pro", sans-serif';
  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background: `rgba(5,8,12,${(0.58 * scrim).toFixed(3)})`,
          backdropFilter: `blur(${(0.012 * H * scrim).toFixed(2)}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "46%",
          width: 0.88 * W,
          translate: `-50% calc(-50% + ${((1 - pop) * 0.09 * H).toFixed(2)}px)`,
          transform: `perspective(${1.4 * W}px) rotateX(${((1 - pop) * 16).toFixed(3)}deg)`,
          scale: String((0.88 + 0.12 * pop) * (1 + (1 - out) * 0.04)),
          opacity: clamp01(t / 0.15) * out,
          borderRadius: 0.022 * H,
          background: "#FFFFFF",
          boxShadow: `0 ${0.016 * H}px ${0.05 * H}px rgba(0,0,0,0.5), 0 0 ${0.03 * H}px ${accent}66`,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: "50%",
            translate: "-50% -50%",
            whiteSpace: "nowrap",
            padding: `${0.008 * H}px ${0.02 * H}px`,
            borderRadius: 0.012 * H,
            background: accent,
            color: INK,
            fontFamily: body,
            fontWeight: 800,
            fontSize: 0.0175 * H,
            letterSpacing: 0.0012 * H,
            zIndex: 1,
          }}
        >
          SẢN PHẨM TRONG VIDEO
        </div>
        <div
          style={{
            overflow: "hidden",
            position: "relative",
            margin: `${0.024 * H}px ${0.014 * H}px 0`,
            borderRadius: 0.01 * H,
          }}
        >
          <Img
            src={staticFile(l.src)}
            style={{
              display: "block",
              width: "100%",
              maxHeight: 0.42 * H, // a tall photo must not push the card out of the safe zone
              objectFit: "contain",
              scale: String(1 + 0.05 * clamp01(t / l.duration)),
            }}
          />
          <AbsoluteFill
            style={{
              background: `linear-gradient(105deg, transparent ${((band - 0.14) * 100).toFixed(2)}%, rgba(255,255,255,0.75) ${(band * 100).toFixed(2)}%, transparent ${((band + 0.14) * 100).toFixed(2)}%)`,
            }}
          />
        </div>
        <div style={{ padding: `${0.004 * H}px ${0.024 * H}px ${0.02 * H}px`, textAlign: "center" }}>
          <div
            style={{
              fontFamily: `"${title.family}", sans-serif`,
              fontWeight: title.weight,
              fontStyle: title.italic ? "italic" : "normal",
              fontSize: 0.052 * H,
              lineHeight: 1.1,
              color: INK,
            }}
          >
            {name}
          </div>
          {sub ? (
            <div
              style={{ fontFamily: body, fontWeight: 600, fontSize: 0.0205 * H, color: "#44525E", marginTop: 0.002 * H }}
            >
              {sub}
            </div>
          ) : null}
          <div
            style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 0.008 * H, marginTop: 0.012 * H }}
          >
            {chips.map((c, i) => {
              const p = spring({
                frame: (t - CHIP_AT - i * CHIP_STAGGER) * fps,
                fps,
                config: { damping: 14, stiffness: 160 },
              });
              return (
                <div
                  key={c}
                  style={{
                    whiteSpace: "nowrap",
                    padding: `${0.0065 * H}px ${0.0125 * H}px`,
                    borderRadius: 0.02 * H,
                    background: INK,
                    color: "#FFFFFF",
                    fontFamily: body,
                    fontWeight: 700,
                    fontSize: 0.0172 * H,
                    opacity: p,
                    scale: String(0.8 + 0.2 * p),
                  }}
                >
                  <span style={{ color: accent }}>✓</span> {c}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
