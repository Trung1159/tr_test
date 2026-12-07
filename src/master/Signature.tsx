import React from "react";
import { AbsoluteFill, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { SignatureLayer } from "./types";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (p: number) => {
  const q = clamp01(p);
  return q * q * (3 - 2 * q);
};

// One held source frame, drawn like a main-track clip.
const Still: React.FC<{
  src: string;
  at: number;
  grade?: string;
  style?: React.CSSProperties;
  crop?: SignatureLayer["params"]["crop"]; // the ending's framing, when a still stands in for that shot
}> = ({ src, at, grade, style, crop }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  return (
    <AbsoluteFill style={{ filter: grade, overflow: "hidden", ...style }}>
      <Sequence from={frame} durationInFrames={1} layout="none">
        <OffthreadVideo
          src={staticFile(src)}
          trimBefore={Math.round(at * fps)}
          muted
          style={{
            width: W,
            height: H,
            objectFit: "cover",
            scale: crop ? String(crop.scale) : undefined,
            translate: crop ? `0 ${crop.y * H}px` : undefined,
          }}
        />
      </Sequence>
    </AbsoluteFill>
  );
};

// The bare laptop becomes the finished one: stills cross-fade through the job under one slow push-in.
const Morph: React.FC<{ s: SignatureLayer; t: number; grade?: string }> = ({ s, t, grade }) => {
  const stills = s.params.stills ?? [];
  const seg = s.duration / Math.max(1, stills.length);
  const i = Math.min(stills.length - 1, Math.floor(t / seg));
  const mix = smooth((t - i * seg) / (seg * 0.7)); // the current still settles, then holds a moment
  return (
    <AbsoluteFill
      style={{
        opacity: clamp01((s.duration - t) / 0.4),
        scale: String(1 + 0.06 * clamp01(t / s.duration)),
      }}
    >
      {i > 0 ? <Still src={s.src} at={stills[i - 1]} grade={grade} /> : null}
      <Still
        src={s.src}
        at={stills[i]}
        grade={grade}
        style={{ opacity: i > 0 ? mix : 1 }}
        crop={i === stills.length - 1 ? s.params.crop : undefined}
      />
    </AbsoluteFill>
  );
};

const Tag: React.FC<{ text: string; side: "left" | "right"; opacity: number; accent: string }> = ({
  text,
  side,
  opacity,
  accent,
}) => {
  const { height: H } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        [side]: "6%",
        translate: "0 -50%",
        opacity,
        padding: `${0.008 * H}px ${0.016 * H}px`,
        borderRadius: 0.008 * H,
        background: side === "left" ? "#FFFFFFE6" : accent,
        color: "#111111",
        fontFamily: '"Be Vietnam Pro", sans-serif',
        fontWeight: 800,
        fontSize: 0.024 * H,
        letterSpacing: 0.004 * H,
      }}
    >
      {text}
    </div>
  );
};

// The ending starts on the 'before' still; a line sweeps right to left, uncovering the finished shot below.
const Slider: React.FC<{ s: SignatureLayer; t: number; grade?: string }> = ({ s, t, grade }) => {
  const { height: H } = useVideoConfig();
  const accent = s.params.accent ?? "#FFFFFF";
  const sweepFrom = Math.min(0.35, s.duration * 0.25);
  const x = 1 - smooth((t - sweepFrom) / (s.duration - sweepFrom)); // fraction of the frame still 'before'
  const fadeIn = clamp01(t / 0.2);
  const clip = `inset(0 ${((1 - x) * 100).toFixed(3)}% 0 0)`;
  return (
    <AbsoluteFill style={{ opacity: fadeIn }}>
      <Still src={s.src} at={s.params.before ?? 0} grade={grade} style={{ clipPath: clip }} crop={s.params.crop} />
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${(x * 100).toFixed(3)}%`,
          width: 0.003 * H,
          translate: "-50% 0",
          background: accent,
          boxShadow: `0 0 ${0.012 * H}px ${accent}`,
          opacity: x > 0.005 && x < 0.995 ? 1 : 0,
        }}
      />
      <Tag text="TRƯỚC" side="left" opacity={clamp01((x - 0.25) / 0.15)} accent={accent} />
      <Tag text="SAU" side="right" opacity={clamp01((0.75 - x) / 0.15)} accent={accent} />
    </AbsoluteFill>
  );
};

const PART_LABEL: Record<string, string> = { lid: "Nắp", screen: "Màn", palm: "Kê tay", base: "Đáy" };

const PartIcon: React.FC<{ part: string; color: string; size: number }> = ({ part, color, size }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" stroke={color} strokeWidth={4}>
    <rect x={7} y={13} width={50} height={38} rx={5} />
    {part === "lid" ? <circle cx={32} cy={32} r={6} fill={color} stroke="none" /> : null}
    {part === "screen" ? <rect x={14} y={20} width={36} height={24} rx={1} fill={color} stroke="none" /> : null}
    {part === "palm" ? (
      <>
        <path d="M14 22h36M14 29h36" />
        <rect x={23} y={35} width={18} height={11} rx={2} />
      </>
    ) : null}
    {part === "base"
      ? [
          [15, 21],
          [49, 21],
          [15, 43],
          [49, 43],
        ].map(([cx, cy]) => <circle key={`${cx}${cy}`} cx={cx} cy={cy} r={3.5} fill={color} stroke="none" />)
      : null}
  </svg>
);

// A rail on the left edge (captions sit in the middle, TikTok's buttons on the right): one tile per part,
// the part being worked on lights up, and the rail ends with every part done.
const PartMap: React.FC<{ s: SignatureLayer; t: number }> = ({ s, t }) => {
  const { fps, width: W, height: H } = useVideoConfig();
  const steps = s.params.steps ?? [];
  const accent = s.params.accent ?? "#FFFFFF";
  const now = s.start + t;
  const tile = 0.098 * W;
  const appear = clamp01(t / 0.35);
  return (
    <div
      style={{
        position: "absolute",
        left: 0.02 * W,
        top: "50%",
        translate: `${(appear - 1) * 0.2 * W}px -50%`,
        opacity: appear * clamp01((s.duration - t) / 0.4),
        display: "flex",
        flexDirection: "column",
        gap: 0.006 * H,
        padding: 0.006 * H,
        borderRadius: 0.012 * H,
        background: "rgba(11,16,22,0.62)",
        border: `${Math.max(1, 0.0006 * H)}px solid rgba(255,255,255,0.18)`,
      }}
    >
      {steps.map((st, i) => {
        const active = now >= st.from && now < st.to;
        const done = now >= st.to;
        const pop = active
          ? spring({ frame: (now - st.from) * fps, fps, config: { damping: 12 }, durationInFrames: Math.round(0.5 * fps) })
          : 1;
        const color = active || done ? accent : "rgba(255,255,255,0.45)";
        return (
          <div
            key={`${st.part}${i}`}
            style={{
              width: tile,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              scale: String(active ? 0.85 + 0.2 * pop : 1),
            }}
          >
            <PartIcon part={st.part} color={color} size={tile * 0.72} />
            <div
              style={{
                fontFamily: '"Be Vietnam Pro", sans-serif',
                fontWeight: 700,
                fontSize: 0.0115 * H,
                color,
              }}
            >
              {done ? `✓ ${PART_LABEL[st.part]}` : PART_LABEL[st.part]}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Signature: React.FC<{ s: SignatureLayer; t: number; grade?: string }> = ({ s, t, grade }) => {
  if (s.kind === "morph") {
    return <Morph s={s} t={t} grade={grade} />;
  }
  if (s.kind === "slider") {
    return <Slider s={s} t={t} grade={grade} />;
  }
  return <PartMap s={s} t={t} />;
};
