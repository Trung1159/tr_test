import React from "react";
import {
  AbsoluteFill,
  Audio,
  OffthreadVideo,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fades, keyValue, sourceTime } from "./anim";
import { face, waitForFonts } from "./fonts";
import { IntroGlass } from "./IntroGlass";
import { IntroPeel } from "./IntroPeel";
import { IntroSum } from "./IntroSum";
import { ProductCard } from "./ProductCard";
import { Signature } from "./Signature";
import { JobClock } from "./JobClock";
import { Timer } from "./Timer";
import type {
  EffectLayer,
  Layer,
  Mask,
  MasterProps,
  ShapeLayer,
  TextStyle,
  TitleLayer,
  VideoLayer,
} from "./types";

// Concat look layers as CSS filters at full strength; the layer's opacity mixes them toward neutral.
// All stay colour-faithful: the skin colour is what the shop sells.
const GRADES: Record<string, Record<string, number>> = {
  "concat.contrast-pop": { contrast: 1.14, saturate: 1.1 },
  "concat.silver": { saturate: 0.8, contrast: 1.08, brightness: 1.02 },
  "concat.vivid": { saturate: 1.28, contrast: 1.06 },
  "concat.classic-chrome": { saturate: 0.92, contrast: 1.1, brightness: 1.01 },
  "concat.soft-light": { contrast: 0.96, brightness: 1.03, saturate: 1.06 },
};

const gradeFilter = (fx: EffectLayer, t: number): string | undefined => {
  const g = GRADES[fx.effectId];
  if (!g || t < 0 || t >= fx.duration) {
    return undefined;
  }
  const s = fx.opacity * keyValue(fx.keys.opacity, t / fx.duration, 1);
  return Object.entries(g)
    .map(([f, v]) => `${f}(${1 + (v - 1) * s})`)
    .join(" ");
};

const pct = (x: number) => `${(x * 100).toFixed(3)}%`;
const smooth = (p: number) => {
  const q = Math.min(1, Math.max(0, p));
  return q * q * (3 - 2 * q);
};

// Concat mask units, calibrated on its renders: mirror/rectangle sizes count in half-extents of the layer
// (height 1.0 = half the layer), a linear mask's x runs from -0.5 (left edge) to 0.5 (right edge).
const maskImage = (m: Mask | null, maskX: number | null): string | undefined => {
  if (!m) {
    return undefined;
  }
  if (m.shape === "linear") {
    const x = 0.5 + (maskX ?? m.x ?? 0);
    const f = (m.feather ?? 0) / 2;
    return `linear-gradient(to right, black ${pct(x - f)}, transparent ${pct(x + f)})`;
  }
  const c = 0.5 + (m.y ?? 0);
  const h = (m.height ?? 1) / 2;
  const f = m.shape === "mirror" ? Math.min(h * (m.feather ?? 0), h / 2) : 0; // stops must not cross
  return `linear-gradient(to bottom, transparent ${pct(c - h / 2)}, black ${pct(c - h / 2 + f)}, black ${pct(c + h / 2 - f)}, transparent ${pct(c + h / 2)})`;
};

const maskCss = (img: string | undefined): React.CSSProperties =>
  img ? { maskImage: img, WebkitMaskImage: img } : {};

const common = (l: Layer, t: number) => {
  const u = l.duration > 0 ? t / l.duration : 0;
  const k = (p: string, f: number) => keyValue(l.keys[p], u, f);
  return {
    scale: (l.transform.scale ?? 1) * k("scale", 1),
    // a keyed offset adds to the base offset (Concat behaviour, see concat_master.OFFSET_UNIT)
    x: (l.transform.offsetX ?? 0) + k("offsetX", 0),
    y: (l.transform.offsetY ?? 0) + k("offsetY", 0),
    opacity: l.opacity * k("opacity", 1) * fades(t, l.duration, l.fadeIn, l.fadeOut),
    maskX: l.keys.maskX ? k("maskX", 0) : null,
  };
};

// How a main-track clip looks around a centred transition: t = seconds into the clip (negative while the
// incoming half plays before the cut). Blur sizes are frame-height fractions.
const transitionLook = (v: VideoLayer, t: number, H: number) => {
  let alpha = 1;
  let blur = 0;
  let scale = 1;
  let mask: string | undefined;
  if (v.tin) {
    const p = (t + v.tin.d / 2) / v.tin.d;
    if (p < 1) {
      const s = smooth(p);
      const b = v.tin.base;
      if (b === "dip_black") {
        alpha *= Math.max(0, 2 * p - 1); // black, then the incoming clip
      } else if (b === "soft_wipe") {
        const edge = -0.25 + 1.5 * s; // a feathered edge travels left → right
        mask = `linear-gradient(to right, black ${pct(edge - 0.25)}, transparent ${pct(edge)})`;
      } else {
        alpha *= s;
        if (b === "blur_dissolve") {
          blur += (1 - s) * 0.007 * H;
          scale *= 1 + 0.03 * (1 - s);
        } else if (b === "zoom_blur") {
          blur += (1 - s) * 0.009 * H;
          scale *= 1 + 0.09 * (1 - s);
        }
      }
    }
  }
  if (v.tout) {
    const p = (t - (v.duration - v.tout.d / 2)) / v.tout.d;
    if (p > 0) {
      const s = smooth(p);
      const b = v.tout.base;
      if (b === "dip_black") {
        alpha *= Math.max(0, 1 - 2 * p);
      } else if (b === "blur_dissolve") {
        blur += s * 0.007 * H;
        scale *= 1 + 0.02 * s;
      } else if (b === "zoom_blur") {
        blur += s * 0.009 * H;
        scale *= 1 + 0.06 * s;
      }
    }
  }
  return { alpha, blur, scale, mask };
};

const Video: React.FC<{ v: VideoLayer; t: number; sourceDuration: number; grade?: string }> = ({
  v,
  t,
  sourceDuration,
  grade,
}) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const c = common(v, Math.min(Math.max(t, 0), v.duration));
  const tr = transitionLook(v, t, H);
  const alpha = c.opacity * tr.alpha;
  if (alpha <= 0) {
    return null;
  }
  const st = Math.min(Math.max(sourceTime(v, t), 0), sourceDuration - 1 / fps);
  const filter = [grade, tr.blur > 0.3 ? `blur(${tr.blur.toFixed(2)}px)` : ""].filter(Boolean).join(" ");
  return (
    <AbsoluteFill style={{ ...maskCss(tr.mask) }}>
      <AbsoluteFill
        style={{
          opacity: alpha,
          translate: `${c.x * W}px ${c.y * H}px`,
          // blur fades the layer's own edges to transparent: grow by ~3 sigma so the frame edge stays solid
          scale: String(c.scale * tr.scale * (1 + (3 * tr.blur) / W)),
          filter: filter || undefined,
          ...maskCss(maskImage(v.mask, c.maskX)),
        }}
      >
        {/* one-frame sequence: the clip shows exactly source second `st` on this frame */}
        <Sequence from={frame} durationInFrames={1} layout="none">
          <OffthreadVideo
            src={staticFile(v.src)}
            trimBefore={Math.round(st * fps)}
            muted
            style={{ width: W, height: H, objectFit: "cover" }}
          />
        </Sequence>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Shape: React.FC<{ s: ShapeLayer; t: number }> = ({ s, t }) => {
  const { width: W, height: H } = useVideoConfig();
  const c = common(s, t);
  const st = s.style;
  const line = st.kind === "line";
  const w = st.size * H * (line ? 1 : (s.transform.stretchX ?? 1));
  const h = line ? (st.strokeWidth ?? 0.004) * H : st.size * H * (s.transform.stretchY ?? 1);
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2 + c.x * W - w / 2,
        top: H / 2 + c.y * H - h / 2,
        width: w,
        height: h,
        background: line ? (st.stroke ?? st.fill) : st.fill,
        borderRadius: line ? h / 2 : 0,
        opacity: c.opacity,
        scale: String(c.scale),
        ...maskCss(maskImage(s.mask, c.maskX)),
      }}
    />
  );
};

const WORD_STAGGER = 0.055; // seconds between words entering
const SHINE_AT = 0.55; // seconds after the layer starts: the line has landed
const SHINE_LEN = 0.8;

// Words rise in one after another (whole words only: splitting letters would detach Vietnamese marks).
const Words: React.FC<{ text: string; t: number; animate: boolean; accent?: number[]; accentColor?: string }> = ({
  text,
  t,
  animate,
  accent,
  accentColor,
}) => {
  const { fps } = useVideoConfig();
  let n = 0;
  return (
    <>
      {text.split("\n").map((line, li) => (
        <React.Fragment key={li}>
          {li > 0 ? "\n" : null}
          {line.split(/(\s+)/).map((w, wi) => {
            if (!w.trim()) {
              return w;
            }
            const i = n++;
            const p = animate
              ? spring({
                  frame: (t - i * WORD_STAGGER) * fps,
                  fps,
                  config: { damping: 200 },
                  durationInFrames: Math.round(0.5 * fps),
                })
              : 1;
            return (
              <span
                key={wi}
                style={{
                  display: "inline-block",
                  color: accent?.includes(i) ? accentColor : undefined,
                  opacity: p,
                  translate: `0 ${((1 - p) * 0.32).toFixed(4)}em`,
                  filter: p < 0.99 ? `blur(${((1 - p) * 0.07).toFixed(4)}em)` : undefined,
                }}
              >
                {w}
              </span>
            );
          })}
        </React.Fragment>
      ))}
    </>
  );
};

const opaque = (c: string) => !(c.length === 9 && c.slice(7).toUpperCase() === "00");

const textCss = (s: TextStyle, H: number): React.CSSProperties => {
  const f = face(s.fontFamily);
  return {
    fontFamily: `"${f.family}", "Be Vietnam Pro", sans-serif`,
    fontWeight: f.weight,
    fontStyle: f.italic ? "italic" : "normal",
    fontSize: (s.fontSize ?? 0.03) * H,
    lineHeight: s.lineHeight ?? 1.2,
    letterSpacing: (s.tracking ?? 0) * H,
    textAlign: s.align ?? "center",
    whiteSpace: "pre-line",
  };
};

const Title: React.FC<{ l: TitleLayer; t: number }> = ({ l, t }) => {
  const { width: W, height: H } = useVideoConfig();
  const c = common(l, t);
  const s = l.style;
  const color = s.color ?? "#FFFFFF";
  const glow = l.videoEffects.find((e) => e.id === "concat.glow");
  const shadows: string[] = [];
  if (s.shadow) {
    shadows.push(`0 ${0.002 * H}px ${0.004 * H}px rgba(0,0,0,0.45)`, `0 ${0.006 * H}px ${0.02 * H}px rgba(0,0,0,0.35)`);
  }
  if (glow) {
    const a = Math.round(((glow.params?.amount ?? 50) / 100) * 255)
      .toString(16)
      .padStart(2, "0");
    const base = color.slice(0, 7);
    shadows.push(`0 0 ${0.01 * H}px ${base}${a}`, `0 0 ${0.028 * H}px ${base}${a}`);
  }
  const stroke = s.strokeWidth ? s.strokeWidth * H : 0;
  const boxed = Boolean(s.background);
  const pad = boxed ? `${(s.backgroundPaddingY ?? 0) * H}px ${(s.backgroundPaddingX ?? 0) * H}px` : 0;
  const shine = s.shine && opaque(color) && t >= SHINE_AT && t <= SHINE_AT + SHINE_LEN;
  const band = -0.15 + 1.3 * smooth((t - SHINE_AT) / SHINE_LEN); // left → right across the line
  const img = maskImage(l.mask, c.maskX);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: W,
        top: H * (0.5 + c.y),
        display: "flex",
        justifyContent: "center",
        translate: `${c.x * W}px -50%`,
        opacity: c.opacity,
        scale: String(c.scale),
        ...maskCss(img),
      }}
    >
      <div
        style={{
          ...textCss(s, H),
          position: "relative",
          boxSizing: "border-box",
          width: boxed && s.maxWidth ? s.maxWidth * W : undefined,
          maxWidth: (s.maxWidth ?? 0.98) * W,
          padding: pad,
          background: s.glass
            ? "linear-gradient(160deg, rgba(255,255,255,0.16), rgba(255,255,255,0.03) 45%), rgba(11,16,22,0.8)"
            : s.background,
          border: s.glass ? `${Math.max(1, 0.0008 * H)}px solid rgba(255,255,255,0.22)` : undefined,
          boxShadow: s.glass ? `0 ${0.01 * H}px ${0.03 * H}px rgba(0,0,0,0.35)` : undefined,
          borderRadius: (s.backgroundRadius ?? 0) * H,
          color,
          // stroke drawn behind the fill, so `strokeWidth` is the visible outline width
          WebkitTextStroke: stroke ? `${2 * stroke}px ${s.strokeColor ?? "#000000"}` : undefined,
          paintOrder: "stroke fill",
          textShadow: shadows.length ? shadows.join(", ") : undefined,
        }}
      >
        {/* masked layers (wipes) already animate; others reveal word by word */}
        <Words text={s.content} t={t} animate={!img} accent={s.accentWords} accentColor={s.accentColor} />
        {shine ? (
          <div
            style={{
              ...textCss(s, H),
              position: "absolute",
              inset: 0,
              padding: pad,
              // a bloom band travels across the letters (white on white text needs a glow to show)
              WebkitTextStroke: "0",
              textShadow: `0 0 ${0.012 * H}px rgba(255,255,255,0.95), 0 0 ${0.03 * H}px rgba(255,255,255,0.6)`,
              ...maskCss(
                `linear-gradient(105deg, transparent ${pct(band - 0.12)}, black ${pct(band)}, transparent ${pct(band + 0.12)})`,
              ),
            }}
          >
            {s.content}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const Master: React.FC<MasterProps> = ({ layers, sourceDuration, base }) => {
  waitForFonts();
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = frame / fps;
  const grade = layers
    .filter((l): l is EffectLayer => l.type === "effect")
    .map((fx) => gradeFilter(fx, now - fx.start))
    .find(Boolean);
  const main = layers.filter((l): l is VideoLayer => l.type === "video" && l.track === "T1");
  const visible = (l: Layer, pre = 0, post = 0) => now >= l.start - pre && now < l.start + l.duration + post;
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {/* an already finished video (picture + its music) under new layers, e.g. the job clock on an old export */}
      {base ? <OffthreadVideo src={staticFile(base)} style={{ width: "100%", height: "100%" }} /> : null}
      {/* sound accents drawn with the picture (the base video already carries the music) */}
      {layers
        .filter((l) => l.type === "sound")
        .map((l) =>
          l.type === "sound" ? (
            <Sequence key={l.id} from={Math.round(l.start * fps)} durationInFrames={Math.max(1, Math.round(l.duration * fps))} layout="none">
              <Audio src={staticFile(l.src)} volume={(f) => l.volume * fades(f / fps, l.duration, l.fadeIn, l.fadeOut)} trimBefore={Math.round(l.trim * fps)} />
            </Sequence>
          ) : null,
        )}
      {main
        .filter((v) => visible(v, (v.tin?.d ?? 0) / 2, (v.tout?.d ?? 0) / 2))
        .map((v) => (
          <Video key={v.id} v={v} t={now - v.start} sourceDuration={sourceDuration} grade={grade} />
        ))}
      {layers
        .filter((l) => !(l.type === "video" && l.track === "T1") && l.type !== "effect" && l.type !== "sound" && visible(l))
        .map((l) =>
          l.type === "video" ? (
            <Video key={l.id} v={l} t={now - l.start} sourceDuration={sourceDuration} grade={grade} />
          ) : l.type === "shape" ? (
            <Shape key={l.id} s={l} t={now - l.start} />
          ) : l.type === "title" ? (
            <Title key={l.id} l={l} t={now - l.start} />
          ) : l.type === "signature" ? (
            <Signature key={l.id} s={l} t={now - l.start} grade={grade} />
          ) : l.type === "product" ? (
            l.params.style === "one-plus-one" ? (
              <IntroSum key={l.id} l={l} t={now - l.start} />
            ) : l.params.style === "glass-sheet" ? (
              <IntroGlass key={l.id} l={l} t={now - l.start} />
            ) : l.params.style === "peel-reveal" ? (
              <IntroPeel key={l.id} l={l} t={now - l.start} />
            ) : (
              <ProductCard key={l.id} l={l} t={now - l.start} />
            )
          ) : l.type === "timer" ? (
            l.params.variant ? <JobClock key={l.id} l={l} t={now - l.start} /> : <Timer key={l.id} l={l} t={now - l.start} />
          ) : null,
        )}
    </AbsoluteFill>
  );
};
