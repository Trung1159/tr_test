import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Loop, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Graded, Grain, TextFx, TRANSITIONS, iv } from "../stylelab/fx";
import "../stylelab/more";
import { loadGFont } from "../stylelab/gfonts";

// Building blocks shared by every promo style (ProductPromo = gold luxury, Editorial = editorial colour-switch, ...).
export type CSS = React.CSSProperties;
export const PROMO_FPS = 30;
export const PROMO_SECONDS = 30;
export const TD = 0.45; // transition overlap
export const vnd = (n: number) => `${n.toLocaleString("de-DE")}₫`; // 2.999.000₫
const sans = loadGFont("be_vietnam_pro").family;
const mono = loadGFont("jetbrains_mono").family;

export type Scene = { id: string; len: number; tr: string };
export type Hit = { at: number; file: string; peak: number; vol: number; dur?: number; skip?: number }; // dur: cut after this many s (0.4 s fade-out); skip: start this far into the file (so a long build-up starts later)
// What every product JSON has, whatever the style.
export type BaseProps = {
  style?: string;
  dir: string;
  price: number;
  shop: string;
  logo?: string; // path under public/, shown top-left
  logoBox?: { top: number; height: number }; // default top 58, height 130; lower it to clear phone UI
  music: { file: string; bpm: number; vol: number };
  seconds?: number; // video length; default PROMO_SECONDS
  safeGuide?: boolean; // draw the phone UI zones in red (check stills only)
  duck?: number[]; // seconds where the music dips ~3 dB for a moment, so big hits land clean
};

// Scenes with library transitions between them (same overlap logic as stylelab Montage, for any content).
export const Scenes: React.FC<{ scenes: Scene[]; render: (id: string, lead: number, len: number) => React.ReactNode; bg?: string }> = ({
  scenes,
  render,
  bg = "#000", // "transparent" lets a persistent stage drawn underneath show through
}) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const pad = TD / 2;
  let st = 0;
  return (
    // isolate: the scenes' z-indexes stay inside, so overlays drawn after (dust, grain, logo) stay on top
    <AbsoluteFill style={{ background: bg, isolation: "isolate" }}>
      {scenes.map((s, i) => {
        const start = st;
        st += s.len;
        const en = start + s.len;
        let style: CSS = {};
        let over: React.ReactNode = null;
        let z = i * 2;
        if (i > 0 && t >= start - pad && t < start + pad) {
          const r = (TRANSITIONS[scenes[i - 1].tr] ?? TRANSITIONS.cut)((t - (start - pad)) / TD, i);
          style = r.b ?? {};
          over = r.over;
          z = r.aTop ? z - 3 : z;
        }
        if (i < scenes.length - 1 && t >= en - pad && t < en + pad) {
          style = (TRANSITIONS[s.tr] ?? TRANSITIONS.cut)((t - (en - pad)) / TD, i + 1).a ?? {};
        }
        const lead = i > 0 ? pad : 0;
        return (
          <Sequence
            key={s.id}
            from={Math.round((start - lead) * fps)}
            durationInFrames={Math.round((s.len + lead + (i < scenes.length - 1 ? pad : 0)) * fps)}
            layout="none"
          >
            <AbsoluteFill style={{ zIndex: z }}>
              <AbsoluteFill style={{ ...style, overflow: "hidden" }}>{render(s.id, lead, s.len)}</AbsoluteFill>
              {over}
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// Seconds since this scene's visible start (negative during the incoming transition).
export const useT = (lead: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps - lead;
};

// ---------------------------------------------------------------- building blocks
export const BgVideo: React.FC<{ src: string; grade: string; dim?: number; rate?: number; from?: number; zoom?: number; t?: number }> = ({
  src,
  grade,
  dim = 0,
  rate = 1,
  from = 0,
  zoom = 0.06,
  t = 0,
}) => (
  <AbsoluteFill>
    <Graded id={grade}>
      <OffthreadVideo
        src={staticFile(src)}
        muted
        playbackRate={rate}
        trimBefore={Math.round(from * PROMO_FPS)}
        style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(1.04 + zoom * Math.max(0, t) / 6), filter: "blur(1.5px)" }}
      />
    </Graded>
    {dim ? <AbsoluteFill style={{ background: `rgba(4,5,7,${dim})` }} /> : null}
  </AbsoluteFill>
);

// Cut-out product on a light stage: glow behind, soft shadow, floor reflection, a light sweep across the bag.
export const Product: React.FC<{
  src: string;
  t: number;
  cx?: number;
  cy?: number;
  h: number;
  aspect: number;
  enter?: "rise" | "fly" | "fade";
  sweepAt?: number;
  push?: number;
  reflect?: boolean;
  glow?: string; // rgb triple of the halo behind the product
}> = ({ src, t, cx = 0.5, cy = 0.55, h, aspect, enter = "rise", sweepAt = 0.6, push = 0.05, reflect = true, glow = "230,196,120" }) => {
  const { width: W, height: H, fps } = useVideoConfig();
  const ph = h * H;
  const pw = ph * aspect;
  const s = spring({ frame: Math.max(0, t * fps), fps, config: { damping: 18, mass: 0.9 } });
  const enterT: Record<string, string> = {
    rise: `translateY(${(1 - s) * H * 0.12}px)`,
    fly: `translateZ(0) scale(${0.25 + 0.75 * s}) rotateY(${(1 - s) * -35}deg)`,
    fade: "",
  };
  const op = enter === "fade" ? iv(t, [0, 0.5], [0, 1]) : iv(t, [0, 0.25], [0, 1]);
  const blur = enter === "fly" ? (1 - s) * 14 : 0;
  const url = staticFile(src);
  const sweep = iv(t, [sweepAt, sweepAt + 1.1], [-40, 140], Easing.inOut(Easing.cubic));
  const mask: CSS = { WebkitMaskImage: `url(${url})`, WebkitMaskSize: "100% 100%", maskImage: `url(${url})`, maskSize: "100% 100%" };
  return (
    <AbsoluteFill style={{ perspective: 1400 }}>
      <div
        style={{
          position: "absolute",
          left: cx * W - pw / 2,
          top: cy * H - ph / 2,
          width: pw,
          height: ph,
          opacity: op,
          transform: `${enterT[enter]} scale(${1 + push * Math.max(0, t) / 3})`,
          filter: blur ? `blur(${blur}px)` : undefined,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: `-${ph * 0.25}px -${pw * 0.6}px`,
            background: `radial-gradient(closest-side, rgba(${glow},.38), rgba(${glow},.08) 55%, transparent 75%)`,
            filter: "blur(10px)",
          }}
        />
        {reflect ? (
          <Img
            src={url}
            style={{
              position: "absolute",
              left: 0,
              top: ph * 1.005,
              width: pw,
              height: ph,
              transform: "scaleY(-1)",
              opacity: 0.22,
              WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,.9), transparent 28%)",
              maskImage: "linear-gradient(to top, rgba(0,0,0,.9), transparent 28%)",
              filter: "blur(2px)",
            }}
          />
        ) : null}
        <Img src={url} style={{ position: "absolute", inset: 0, width: pw, height: ph, filter: "drop-shadow(0 40px 50px rgba(0,0,0,.6))" }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            ...mask,
            background: `linear-gradient(105deg, transparent ${sweep - 18}%, rgba(255,240,205,.75) ${sweep}%, transparent ${sweep + 18}%)`,
            mixBlendMode: "screen",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// A library text effect, placed at y (fraction of height) and scaled from its default size.
export const Fx: React.FC<{ id: string; text: string; at: number; hold: number; lead: number; y: number; scale?: number; font?: string; look?: string; accent?: string }> = ({
  id,
  text,
  at,
  hold,
  lead,
  y,
  scale = 1,
  font,
  look,
  accent = "#d6b77a",
}) => (
  <Sequence from={Math.round((lead + at) * PROMO_FPS)} durationInFrames={Math.round(hold * PROMO_FPS)} layout="none">
    {/* widen the box by 1/scale so a shrunk line wraps like a line of that smaller size */}
    <AbsoluteFill style={{ width: `${100 / scale}%`, left: `${(100 - 100 / scale) / 2}%`, scale: String(scale), transformOrigin: `50% ${y * 100 + 3}%`, ...(font ? ({ "--fx-font": font } as CSS) : {}) }}>
      <TextFx id={id} text={text} hold={hold} y={y} font={font} look={look} accent={accent} />
    </AbsoluteFill>
  </Sequence>
);

export const Line: React.FC<{ text: string; t: number; y: number; size: number; weight?: number; color?: string; font?: string; style?: CSS }> = ({
  text,
  t,
  y,
  size,
  weight = 600,
  color = "#fff",
  font = sans,
  style,
}) => (
  <div
    style={{
      position: "absolute",
      top: y * 1920,
      left: 140, // clear of the phone UI buttons on the right
      right: 140,
      textAlign: "center",
      fontFamily: font,
      fontWeight: weight,
      fontSize: size,
      color,
      lineHeight: 1.25,
      opacity: iv(t, [0, 0.45], [0, 1]),
      transform: `translateY(${iv(t, [0, 0.6], [26, 0], Easing.out(Easing.cubic))}px)`,
      filter: `blur(${iv(t, [0, 0.4], [6, 0])}px)`,
      textShadow: "0 4px 18px rgba(0,0,0,.65)",
      ...style,
    }}
  >
    {text}
  </div>
);

// Over the scenes: an optional looping blend overlay, grain, the shop logo top-left, music and SFX.
export const Shell: React.FC<{ p: BaseProps; overlay?: { src: string; opacity: number; loop: number; blend?: CSS["mixBlendMode"] }; sfx: Hit[] }> = ({ p, overlay, sfx }) => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <>
      {overlay ? (
        <AbsoluteFill style={{ mixBlendMode: overlay.blend ?? "screen", opacity: overlay.opacity, pointerEvents: "none" }}>
          <Loop durationInFrames={Math.round(overlay.loop * fps)}>
            <OffthreadVideo src={staticFile(overlay.src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Loop>
        </AbsoluteFill>
      ) : null}
      <Grain opacity={0.07} />
      {p.safeGuide ? (
        // Shorts / Reels / TikTok UI: keep text inside y 210..1440 and left of x 940 (same zone as Showroom)
        <AbsoluteFill style={{ pointerEvents: "none", zIndex: 999 }}>
          {[{ top: 0, height: 210, left: 0, right: 0 }, { top: 1440, bottom: 0, left: 0, right: 0 }, { top: 900, height: 540, left: 940, right: 0 }].map((r, i) => (
            <div key={i} style={{ position: "absolute", background: "rgba(255,0,0,.3)", ...r }} />
          ))}
        </AbsoluteFill>
      ) : null}
      {p.logo ? (
        <Img
          src={staticFile(p.logo)}
          style={{ position: "absolute", top: p.logoBox?.top ?? 58, left: 56, height: p.logoBox?.height ?? 130, filter: "drop-shadow(0 0 10px rgba(255,255,255,.35)) drop-shadow(0 4px 12px rgba(0,0,0,.45))" }}
        />
      ) : (
        <div style={{ position: "absolute", top: 70, left: 64, fontFamily: mono, fontSize: 24, letterSpacing: "0.4em", color: "rgba(255,255,255,.55)" }}>{p.shop}</div>
      )}
      <Audio
        src={staticFile(`${p.dir}/${p.music.file}`)}
        volume={(f) => {
          const dip = (p.duck ?? []).reduce((m, d) => Math.max(m, Math.exp(-(((f / fps - d - 0.12) / 0.35) ** 2))), 0);
          return p.music.vol * Math.min(1, f / (0.3 * fps)) * Math.min(1, (durationInFrames - f) / (1.5 * fps)) * (1 - 0.3 * dip);
        }}
      />
      {sfx.map((s, i) => {
        const skip = Math.round((s.skip ?? 0) * fps);
        const from = Math.round((s.at - s.peak) * fps) + skip;
        const end = s.dur ? Math.round(s.dur * fps) : undefined;
        return (
          <Sequence key={i} from={Math.max(0, from)} durationInFrames={end} layout="none">
            <Audio
              src={staticFile(`${p.dir}/sfx/${s.file}.mp3`)}
              volume={end ? (f) => s.vol * Math.min(1, (end - f) / (0.4 * fps)) : s.vol}
              trimBefore={skip + (from < 0 ? -from : 0) || undefined}
            />
          </Sequence>
        );
      })}
    </>
  );
};
