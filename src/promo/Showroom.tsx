import React from "react";
import { AbsoluteFill, Easing, Img, Loop, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Graded, TRANSITIONS, iv } from "../stylelab/fx";
import { loadGFont } from "../stylelab/gfonts";
import { PROMO_FPS, Scenes, Shell, TD, useT, vnd, type BaseProps, type CSS, type Hit, type Scene } from "./kit";

// "Showroom": a many-product collection video (every backpack of a shop category, grouped by brand).
// A dark 3D showroom stays put underneath everything: graded abstract footage per brand chapter, a glossy
// perspective floor whose grid surges forward on every cut, a spotlight cone. Each product stands dead centre on a
// glowing turntable, yawing slowly; the next one arrives on a 3D carousel swing (`orbit`). All in-stock colours
// sit on a rail below the hero, which cycles through them on the beat. A glass price card strikes the list price
// with a laser line and rolls down to the price after the voucher. Brand chapters are extruded chrome words that
// fly in from depth; the hook and the outro are 3D rings of the whole range.
const wide = loadGFont("zalando_sans_expanded").family;
const serif = loadGFont("noto_serif_display").family;
const hud = loadGFont("chakra_petch").family;
const W = 1080;
const HORIZON = 1000; // floor line; heroes stand on it
// Mobile safe zone (TikTok / Reels / Shorts UI): keep text and prices within y 210..1440,
// and clear of the right-hand action buttons (x > 940) below y 900.
const SAFE = { top: 210, bottom: 1440, left: 60, right: 940 };
const CHROME = "linear-gradient(180deg,#ffffff 0%,#dfe5ec 34%,#7d8894 50%,#f1f4f7 64%,#aab3bc 100%)";

export type Bg = { src: string; grade: string; len: number; rate?: number; dim?: number };
export type Color = { label: string; hex: string; cut: string; aspect: number };
export type Item = { name: string; tag: string; from: boolean; old: number; code: string; off: number; colors: Color[] };
export type Brand = { name: string; accent: string; count: string; bg: Bg; items: Item[] };
export type ShowroomProps = BaseProps & {
  hook: { big: string; line: string; brands: string; sub: string; bg: Bg };
  brands: Brand[];
  outro: { title: string; codes: { code: string; text: string }[]; note: string; site: string; bg: Bg };
  safeGuide?: boolean; // draw the platform UI zones in red (for checking stills only)
  hookBeats?: number; // hook length in beats (default 8)
  outroBeats?: number; // outro length in beats (default 12)
};

// ---------------------------------------------------------------- timeline (all on the beat)
export const showroomTimeline = (p: ShowroomProps) => {
  const b = 60 / p.music.bpm;
  const s: Scene[] = [{ id: "hook", len: (p.hookBeats ?? 8) * b, tr: "warp" }];
  p.brands.forEach((br, bi) => {
    s.push({ id: `brand${bi}`, len: 4 * b, tr: "glint" });
    br.items.forEach((_, ii) => s.push({ id: `item${bi}_${ii}`, len: 6 * b, tr: ii === br.items.length - 1 ? "warp" : "orbit" }));
  });
  s.push({ id: "outro", len: (p.outroBeats ?? 12) * b, tr: "cut" });
  const start: Record<string, number> = {};
  s.reduce((a, x) => ((start[x.id] = a), a + x.len), 0);
  const total = s.reduce((a, x) => a + x.len, 0);
  return { scenes: s, start, beat: b, total };
};

// ---------------------------------------------------------------- transitions
const ease = Easing.bezier(0.65, 0, 0.35, 1);
const cl = (x: number) => Math.min(1, Math.max(0, x));
// Carousel swing: both products ride one big ring whose pivot sits far behind the screen.
TRANSITIONS.orbit = (p) => {
  const k = ease(cl(p));
  const ring = (deg: number): CSS => ({ transform: `perspective(2200px) translateZ(-1100px) rotateY(${deg}deg) translateZ(1100px)` });
  return {
    a: { ...ring(-62 * k), opacity: 1 - cl((p - 0.35) / 0.5), filter: `brightness(${1 - 0.5 * k})` },
    b: { ...ring(62 * (1 - k)), opacity: cl((p - 0.1) / 0.5) },
  };
};
// Warp: the old scene rushes past the camera, the new one comes up out of depth through light streaks.
TRANSITIONS.warp = (p) => {
  const k = ease(cl(p));
  return {
    a: { transform: `scale(${1 + 1.6 * k})`, opacity: 1 - cl(p * 2), filter: `blur(${14 * k}px)` },
    b: { transform: `scale(${0.35 + 0.65 * k})`, opacity: cl(p * 2 - 0.4), filter: `blur(${10 * (1 - k)}px)` },
    over: (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          zIndex: 60,
          opacity: Math.sin(Math.PI * cl(p)) * 0.9,
          background: "repeating-conic-gradient(from 0deg at 50% 46%, rgba(190,235,255,.55) 0deg 0.6deg, transparent 0.6deg 7deg)",
          WebkitMaskImage: "radial-gradient(circle at 50% 46%, transparent 8%, #000 60%)",
          maskImage: "radial-gradient(circle at 50% 46%, transparent 8%, #000 60%)",
          transform: `scale(${1 + k})`,
          mixBlendMode: "screen",
        }}
      />
    ),
  };
};
// Glint: a chrome light bar sweeps across while the chapter word lifts away.
TRANSITIONS.glint = (p) => {
  const k = ease(cl(p));
  return {
    a: { opacity: 1 - k, transform: `translateY(${-220 * k}px)` },
    b: { opacity: k, transform: `translateY(${160 * (1 - k)}px)` },
    over: (
      <AbsoluteFill
        style={{
          pointerEvents: "none",
          zIndex: 60,
          background: `linear-gradient(115deg, transparent ${-30 + 160 * k}%, rgba(255,255,255,.85) ${-20 + 160 * k}%, transparent ${-10 + 160 * k}%)`,
          mixBlendMode: "screen",
        }}
      />
    ),
  };
};

// ---------------------------------------------------------------- persistent stage
const BgClip: React.FC<{ bg: Bg; dir: string }> = ({ bg, dir }) => {
  const rate = bg.rate ?? 0.6;
  return (
    <AbsoluteFill>
      <Graded id={bg.grade}>
        <Loop durationInFrames={Math.floor(((bg.len - 0.2) / rate) * PROMO_FPS)}>
          <OffthreadVideo src={staticFile(`${dir}/${bg.src}`)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover", scale: "1.08" }} />
        </Loop>
      </Graded>
      <AbsoluteFill style={{ background: `rgba(3,4,7,${bg.dim ?? 0.5})` }} />
    </AbsoluteFill>
  );
};

// Background clip per chapter, crossfading in over 0.5 s at each chapter start.
const Backdrops: React.FC<{ p: ShowroomProps; start: Record<string, number>; total: number }> = ({ p, start, total }) => {
  const spans: { bg: Bg; from: number }[] = [{ bg: p.hook.bg, from: 0 }, ...p.brands.map((b, i) => ({ bg: b.bg, from: start[`brand${i}`] - TD / 2 })), { bg: p.outro.bg, from: start.outro - TD / 2 }];
  return (
    <AbsoluteFill>
      {spans.map((s, i) => {
        const end = i < spans.length - 1 ? spans[i + 1].from + 0.6 : total;
        return (
          <Sequence key={i} from={Math.round(s.from * PROMO_FPS)} durationInFrames={Math.max(1, Math.round((end - s.from) * PROMO_FPS))} layout="none">
            <Fade>
              <BgClip bg={s.bg} dir={p.dir} />
            </Fade>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
const Fade: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: iv(f / PROMO_FPS, [0, 0.5], [0, 1]) }}>{children}</AbsoluteFill>;
};

// Floor grid offset: a steady drift plus a surge at every cut, so each cut feels like the camera glides forward.
const floorOffset = (t: number, cuts: number[]) => {
  let o = t * 60;
  for (const c of cuts) o += 260 * cl((t - c + 0.3) / 0.6) ** 1.5;
  return o;
};
const Stage: React.FC<{ cuts: number[]; accentAt: (t: number) => string }> = ({ cuts, accentAt }) => {
  const f = useCurrentFrame();
  const t = f / PROMO_FPS;
  const off = floorOffset(t, cuts) % 140;
  const acc = accentAt(t);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* spotlight cone from above */}
      <AbsoluteFill
        style={{
          background: "radial-gradient(ellipse 34% 62% at 50% -8%, rgba(225,238,255,.30), rgba(225,238,255,.06) 55%, transparent 75%)",
          mixBlendMode: "screen",
        }}
      />
      {/* glossy perspective floor */}
      <div style={{ position: "absolute", left: 0, right: 0, top: HORIZON, bottom: 0, overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            left: -1400,
            right: -1400,
            top: 0,
            height: 2600,
            transformOrigin: "50% 0%",
            transform: "perspective(700px) rotateX(74deg)",
            background: `linear-gradient(180deg, rgba(4,6,9,.55), rgba(4,6,9,.92) 40%),
              repeating-linear-gradient(90deg, rgba(210,225,240,.22) 0 2px, transparent 2px 140px),
              repeating-linear-gradient(0deg, rgba(210,225,240,.22) 0 2px, transparent 2px 140px)`,
            backgroundPosition: `0 0, 0 0, 0 ${off}px`,
            WebkitMaskImage: "linear-gradient(180deg, transparent 0%, #000 12%)",
            maskImage: "linear-gradient(180deg, transparent 0%, #000 12%)",
          }}
        />
        {/* horizon glow in the chapter's accent */}
        <div style={{ position: "absolute", left: 0, right: 0, top: -2, height: 4, background: `linear-gradient(90deg, transparent, ${acc}, transparent)`, opacity: 0.8 }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 260, background: `radial-gradient(ellipse 50% 100% at 50% 0%, ${acc}33, transparent 70%)` }} />
      </div>
      {/* vignette */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 48%, transparent 55%, rgba(0,0,0,.7) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- pieces
// Extruded chrome word: a dark stack of offset copies for depth, the chrome face on top, a light sweep over it.
export const ChromeWord: React.FC<{ text: string; size: number; t: number; font?: string; sweepAt?: number; depth?: number; style?: CSS }> = ({
  text,
  size,
  t,
  font = wide,
  sweepAt = 0.35,
  depth = 14,
  style,
}) => {
  const sweep = iv(t, [sweepAt, sweepAt + 0.9], [-30, 130], Easing.inOut(Easing.cubic));
  const shadow = Array.from({ length: depth }, (_, k) => `0 ${(k + 1) * (size / 110)}px 0 rgb(${22 + k * 1.2},${27 + k * 1.2},${34 + k * 1.2})`).join(",");
  const base: CSS = { fontFamily: font, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: "-0.01em", whiteSpace: "nowrap" };
  return (
    <div style={{ position: "relative", display: "inline-block", ...style }}>
      <div style={{ ...base, color: "#2a313a", textShadow: `${shadow}, 0 ${size / 5}px ${size / 3}px rgba(0,0,0,.7)` }}>{text}</div>
      <div style={{ ...base, position: "absolute", inset: 0, backgroundImage: CHROME, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>{text}</div>
      <div
        style={{
          ...base,
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(105deg, transparent ${sweep - 14}%, rgba(255,255,255,.95) ${sweep}%, transparent ${sweep + 14}%)`,
          WebkitBackgroundClip: "text",
          backgroundClip: "text",
          color: "transparent",
          mixBlendMode: "screen",
        }}
      >
        {text}
      </div>
    </div>
  );
};

// how colourful a swatch is (0..1): the rings show each product in its most colourful colour, not all-black
export const chroma = (hex: string) => {
  const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return Math.max(...v) - Math.min(...v) + 0.25 * Math.max(...v);
};
export const fit = (aspect: number, bw: number, bh: number) => {
  const h = Math.min(bh, bw / aspect);
  return { w: h * aspect, h };
};

// Hero cut-out on the turntable: slow yaw, rim light, floor reflection, contact shadow.
const Hero: React.FC<{ c: Color; t: number; op: number; pop: number; accent: string; sweepAt: number }> = ({ c, t, op, pop, accent, sweepAt }) => {
  const { w, h } = fit(c.aspect, 640, 460);
  const url = staticFile(c.cut);
  const yaw = 9 * Math.sin((2 * Math.PI * t) / 3.4);
  const sweep = iv(t, [sweepAt, sweepAt + 0.7], [-30, 130], Easing.inOut(Easing.cubic));
  const bottom = HORIZON + 6;
  const mask: CSS = { WebkitMaskImage: `url(${url})`, WebkitMaskSize: "100% 100%", maskImage: `url(${url})`, maskSize: "100% 100%" };
  return (
    <div style={{ position: "absolute", left: W / 2 - w / 2, top: bottom - h, width: w, height: h, opacity: op, perspective: 1300 }}>
      <div style={{ position: "absolute", inset: 0, transform: `rotateY(${yaw}deg) scale(${1 + 0.06 * pop})`, transformOrigin: "50% 100%" }}>
        {/* reflection */}
        <Img
          src={url}
          style={{
            position: "absolute",
            left: 0,
            top: h + 4,
            width: w,
            height: h,
            transform: "scaleY(-1)",
            opacity: 0.28,
            filter: "blur(3px)",
            WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,.85), transparent 34%)",
            maskImage: "linear-gradient(to top, rgba(0,0,0,.85), transparent 34%)",
          }}
        />
        <Img src={url} style={{ position: "absolute", inset: 0, width: w, height: h, filter: `drop-shadow(0 0 2px rgba(255,255,255,.35)) drop-shadow(0 0 26px ${accent}55) drop-shadow(0 30px 40px rgba(0,0,0,.65))` }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            ...mask,
            background: `linear-gradient(110deg, transparent ${sweep - 16}%, rgba(235,248,255,.55) ${sweep}%, transparent ${sweep + 16}%)`,
            mixBlendMode: "screen",
          }}
        />
      </div>
    </div>
  );
};

const Turntable: React.FC<{ t: number; accent: string; k: number }> = ({ t, accent, k }) => (
  <div style={{ position: "absolute", left: W / 2 - 360, top: HORIZON - 90, width: 720, height: 180, perspective: 900, opacity: k }}>
    <div style={{ position: "absolute", inset: 0, transform: "rotateX(76deg)", transformStyle: "preserve-3d" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `radial-gradient(closest-side, ${accent}44, transparent 70%)`, filter: "blur(8px)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `3px solid ${accent}`, boxShadow: `0 0 24px ${accent}, inset 0 0 24px ${accent}88` }} />
      <div
        style={{
          position: "absolute",
          inset: 36,
          borderRadius: "50%",
          background: "repeating-conic-gradient(rgba(255,255,255,.4) 0deg 1.2deg, transparent 1.2deg 10deg)",
          WebkitMaskImage: "radial-gradient(closest-side, transparent 86%, #000 88%, #000 96%, transparent 98%)",
          maskImage: "radial-gradient(closest-side, transparent 86%, #000 88%, #000 96%, transparent 98%)",
          transform: `rotate(${t * 40}deg)`,
        }}
      />
    </div>
  </div>
);

export const Label: React.FC<{ children: React.ReactNode; style?: CSS }> = ({ children, style }) => (
  <div style={{ fontFamily: hud, fontWeight: 400, fontSize: 28, letterSpacing: "0.32em", textTransform: "uppercase", color: "rgba(230,238,246,.7)", ...style }}>{children}</div>
);

// ---------------------------------------------------------------- scenes
export const Hook: React.FC<{ p: ShowroomProps; lead: number; ring: Color[] }> = ({ p, lead, ring }) => {
  const t = useT(lead);
  const { fps } = useVideoConfig();
  const s = spring({ frame: Math.max(0, t * fps), fps, config: { damping: 15, mass: 0.8 } });
  return (
    <AbsoluteFill>
      <Ring items={ring} t={t} cy={1000} r={450} h={290} speed={0.55} k={iv(t, [0.2, 0.9], [0, 1])} />
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center", perspective: 1400 }}>
        <div style={{ transform: `translateZ(${(1 - s) * -2200}px) rotateX(${(1 - s) * 30}deg)`, opacity: cl(t * 4) }}>
          <ChromeWord text={p.hook.big} size={330} t={t} sweepAt={0.5} />
        </div>
        <div style={{ marginTop: 18, opacity: iv(t, [0.35, 0.7], [0, 1]), transform: `translateY(${iv(t, [0.35, 0.8], [40, 0])}px)` }}>
          <ChromeWord text={p.hook.line} size={112} t={t - 0.4} depth={8} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1160, left: 0, right: 0, textAlign: "center" }}>
        <Label style={{ fontSize: 34, letterSpacing: "0.18em", color: "#cfe9ff", opacity: iv(t, [0.9, 1.3], [0, 1]) }}>{p.hook.brands}</Label>
        <div
          style={{
            marginTop: 26,
            fontFamily: serif,
            fontWeight: 400,
            fontSize: 54,
            color: "#fff",
            opacity: iv(t, [1.4, 1.9], [0, 1]),
            filter: `blur(${iv(t, [1.4, 1.9], [8, 0])}px)`,
            textShadow: "0 6px 24px rgba(0,0,0,.7)",
          }}
        >
          {p.hook.sub}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// A tilted 3D ring of products seen from slightly above; items are billboards sorted by depth.
const Ring: React.FC<{ items: Color[]; t: number; cy: number; r: number; h: number; speed: number; k: number }> = ({ items, t, cy, r, h, speed, k }) => (
  <AbsoluteFill style={{ opacity: k }}>
    {items
      .map((c, i) => {
        const a = (2 * Math.PI * i) / items.length + t * speed;
        const z = Math.cos(a); // 1 = front
        const sc = 0.55 + 0.45 * ((z + 1) / 2);
        const sz = fit(c.aspect, h * 0.9, h);
        return { c, i, z, x: W / 2 + Math.sin(a) * r * k, y: cy + z * 90, sc, sz };
      })
      .sort((a, b) => a.z - b.z)
      .map(({ c, i, z, x, y, sc, sz }) => (
        <Img
          key={i}
          src={staticFile(c.cut)}
          style={{
            position: "absolute",
            left: x - (sz.w * sc) / 2,
            top: y - sz.h * sc,
            width: sz.w * sc,
            height: sz.h * sc,
            filter: `brightness(${0.35 + 0.65 * ((z + 1) / 2)}) blur(${(1 - (z + 1) / 2) * 3}px) drop-shadow(0 16px 20px rgba(0,0,0,.6))`,
          }}
        />
      ))}
  </AbsoluteFill>
);

export const BrandScene: React.FC<{ b: Brand; lead: number }> = ({ b, lead }) => {
  const t = useT(lead);
  const { fps } = useVideoConfig();
  const s = spring({ frame: Math.max(0, t * fps), fps, config: { damping: 14, mass: 0.9 } });
  const size = Math.min(230, 980 / (b.name.length * 0.92));
  const line = iv(t, [0.3, 0.8], [0, 1], Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, textAlign: "center", perspective: 1500 }}>
        <div style={{ transform: `translateZ(${(1 - s) * -2600 + t * 60}px) rotateX(${12 - 8 * s}deg)`, opacity: cl(t * 5) }}>
          <ChromeWord text={b.name.toUpperCase()} size={size} t={t} sweepAt={0.4} depth={18} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 850, left: W / 2 - 330 * line, width: 660 * line, height: 3, background: `linear-gradient(90deg, transparent, ${b.accent}, transparent)`, boxShadow: `0 0 18px ${b.accent}` }} />
      <div style={{ position: "absolute", top: 890, left: 0, right: 0, textAlign: "center" }}>
        <Label style={{ fontSize: 40, color: b.accent, opacity: iv(t, [0.45, 0.8], [0, 1]), letterSpacing: "0.45em" }}>{b.count}</Label>
      </div>
    </AbsoluteFill>
  );
};

// Digits roll from one price to another.
const rollPrice = (from: number, to: number, k: number) => Math.round((from + (to - from) * k) / 1000) * 1000;

// Which colour the hero shows t s into its scene: it cycles through all colours on the beat.
export const colorSlot = (t: number, n: number, beat: number) => {
  const step = Math.max(1, Math.floor(6 / n)); // beats per colour
  const slot = Math.max(0, Math.floor((t + 0.04) / (step * beat)));
  return { slot, ci: slot % n, prev: slot > 0 ? (slot - 1) % n : slot % n, since: t - slot * step * beat };
};

export const ItemScene: React.FC<{ b: Brand; it: Item; lead: number; beat: number; flat?: boolean }> = ({ b, it, lead, beat, flat }) => {
  const t = useT(lead);
  const n = it.colors.length;
  const { slot, ci, prev, since } = colorSlot(t, n, beat);
  const swap = n > 1 && slot > 0 ? cl(since / 0.08) : 1;
  const pop = n > 1 && slot > 0 ? Math.max(0, 1 - since / 0.25) : 0;
  const strike = 1.5 * beat; // price after voucher lands early: ~2 s to read it on a phone
  const fresh = it.old - it.off;
  const nameSize = it.name.length <= 14 ? 88 : it.name.length <= 22 ? 72 : 62;
  const reveal = iv(t, [0, 0.4], [0, 1], Easing.out(Easing.cubic));
  const card = iv(t, [0.12, 0.5], [0, 1], Easing.out(Easing.cubic));
  const roll = iv(t, [strike, strike + 0.35], [0, 1], Easing.out(Easing.cubic));
  const laser = iv(t, [strike - 0.12, strike + 0.1], [0, 1]);
  const railW = 116;
  const gap = n > 4 ? 18 : 34;
  const rowW = n * railW + (n - 1) * gap;
  return (
    <AbsoluteFill>
      {/* name block */}
      <div style={{ position: "absolute", top: 228, left: 150, right: 150, textAlign: "center" }}>
        <Label style={{ fontSize: 34, color: b.accent, fontWeight: 700, letterSpacing: "0.5em", opacity: reveal }}>{b.name}</Label>
        <div style={{ clipPath: `inset(0 0 ${(1 - reveal) * 100}% 0)`, transform: `translateY(${(1 - reveal) * 30}px)` }}>
          <div
            style={{
              marginTop: 12,
              fontFamily: serif,
              fontWeight: 400,
              fontSize: nameSize,
              lineHeight: 1.08,
              textWrap: "balance",
              backgroundImage: CHROME,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              filter: "drop-shadow(0 6px 18px rgba(0,0,0,.6))",
            }}
          >
            {it.name.replace(/-/g, "\u2011") /* non-breaking hyphen: "Carry-On" stays on one line */}
          </div>
        </div>
        <div
          style={{
            display: "inline-block",
            marginTop: 14,
            padding: "6px 22px",
            border: `1.5px solid ${b.accent}99`,
            borderRadius: 40,
            fontFamily: hud,
            fontSize: 34,
            letterSpacing: "0.08em",
            color: "#eef6ff",
            background: "rgba(10,14,20,.45)",
            opacity: iv(t, [0.25, 0.55], [0, 1]),
          }}
        >
          {it.tag}
        </div>
      </div>
      {flat ? null : <Turntable t={t} accent={b.accent} k={iv(t, [0, 0.3], [0, 1])} />}
      {!flat && n > 1 && swap < 1 ? <Hero c={it.colors[prev]} t={t} op={1 - swap} pop={0} accent={b.accent} sweepAt={9} /> : null}
      {flat ? null : <Hero c={it.colors[ci]} t={t} op={swap} pop={pop} accent={b.accent} sweepAt={0.2} />}
      {/* colour rail */}
      {n > 1 ? (
        <div style={{ position: "absolute", top: 1024, left: W / 2 - rowW / 2, width: rowW, height: 112 }}>
          {it.colors.map((c, i) => {
            const on = i === ci;
            const sz = fit(c.aspect, railW - 8, 88);
            const appear = iv(t, [0.2 + i * 0.06, 0.45 + i * 0.06], [0, 1]);
            return (
              <div key={i} style={{ position: "absolute", left: i * (railW + gap), top: 0, width: railW, height: 112, opacity: appear, filter: on ? undefined : "brightness(.6)", transform: `translateY(${on ? -8 : 0}px) scale(${on ? 1.12 : 1})` }}>
                <div style={{ position: "absolute", left: 10, right: 10, bottom: 0, height: 18, borderRadius: "50%", border: `2px solid ${on ? b.accent : "rgba(255,255,255,.25)"}`, boxShadow: on ? `0 0 14px ${b.accent}` : undefined }} />
                <Img src={staticFile(c.cut)} style={{ position: "absolute", left: (railW - sz.w) / 2, bottom: 9, width: sz.w, height: sz.h, filter: "drop-shadow(0 0 1.5px rgba(255,255,255,.55)) drop-shadow(0 6px 8px rgba(0,0,0,.6))" }} />
              </div>
            );
          })}
        </div>
      ) : null}
      {/* colour name */}
      <div style={{ position: "absolute", top: n > 1 ? 1140 : 1040, left: 0, right: 0, textAlign: "center", opacity: iv(t, [0.3, 0.6], [0, 1]) }}>
        <span style={{ display: "inline-block", width: 26, height: 26, borderRadius: 13, background: it.colors[ci].hex, border: "2px solid rgba(255,255,255,.8)", verticalAlign: "-3px", marginRight: 14 }} />
        <span style={{ fontFamily: hud, fontSize: 36, letterSpacing: "0.08em", color: "#fff", textShadow: "0 2px 10px rgba(0,0,0,.8)" }}>
          {it.colors[ci].label}
          {n > 1 ? <span style={{ color: "rgba(255,255,255,.55)" }}>{`  ·  ${n} màu`}</span> : null}
        </span>
      </div>
      {/* glass price card: three centred rows, inside the safe zone */}
      <div
        style={{
          position: "absolute",
          left: W - SAFE.right,
          right: W - SAFE.right,
          top: 1200,
          height: SAFE.bottom - 1200,
          borderRadius: 30,
          background: "linear-gradient(135deg, rgba(255,255,255,.14), rgba(255,255,255,.04) 60%)",
          border: "1.5px solid rgba(255,255,255,.22)",
          boxShadow: `inset 0 1px 0 rgba(255,255,255,.35), 0 30px 60px rgba(0,0,0,.45), 0 0 40px ${b.accent}22`,
          opacity: card,
          transform: `translateY(${(1 - card) * 60}px)`,
          overflow: "hidden",
          textAlign: "center",
        }}
      >
        <div style={{ position: "absolute", left: 0, right: 0, top: 18, display: "flex", justifyContent: "center", alignItems: "baseline", gap: 18 }}>
          <Label style={{ fontSize: 30, letterSpacing: "0.2em" }}>Giá gốc</Label>
          <span style={{ position: "relative", fontFamily: hud, fontWeight: 700, fontSize: 48, color: `rgba(235,242,250,${1 - 0.4 * laser})` }}>
            {it.from ? <span style={{ fontSize: "0.65em", fontWeight: 400 }}>{"từ "}</span> : null}
            {vnd(it.old)}
            <span style={{ position: "absolute", left: -6, top: "54%", height: 4, width: `calc(${laser * 100}% + 12px)`, background: b.accent, boxShadow: `0 0 10px ${b.accent}, 0 0 3px #fff` }} />
          </span>
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 72,
            fontFamily: hud,
            fontWeight: 700,
            fontSize: 98,
            lineHeight: 1,
            opacity: iv(t, [strike - 0.1, strike + 0.1], [0, 1]),
            transform: `scale(${1 + 0.1 * Math.max(0, 1 - Math.abs(t - strike - 0.35) / 0.25)})`,
          }}
        >
          <span
            style={{
              backgroundImage: `linear-gradient(180deg, #ffffff 20%, ${b.accent})`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              filter: `drop-shadow(0 0 18px ${b.accent}66)`,
            }}
          >
            {it.from ? <span style={{ fontSize: "0.42em" }}>{"từ "}</span> : null}
            {vnd(rollPrice(it.old, fresh, roll))}
          </span>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 176, opacity: iv(t, [strike - 0.1, strike + 0.15], [0, 1]) }}>
          <span
            style={{
              display: "inline-block",
              padding: "4px 18px",
              borderRadius: 10,
              background: b.accent,
              color: "#061018",
              fontFamily: hud,
              fontWeight: 700,
              fontSize: 30,
              letterSpacing: "0.06em",
            }}
          >
            {`Sau mã ${it.code}`}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Outro: React.FC<{ p: ShowroomProps; lead: number; ring: Color[]; siteTop?: number }> = ({ p, lead, ring, siteTop = 1150 }) => {
  const t = useT(lead);
  const [main, ...rest] = p.outro.codes;
  return (
    <AbsoluteFill>
      <Ring items={ring} t={t} cy={1010} r={460} h={240} speed={0.45} k={iv(t, [0, 0.8], [0, 1])} />
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center" }}>
        <Label style={{ fontSize: 34, color: "#cfe9ff", opacity: iv(t, [0.3, 0.7], [0, 1]) }}>{p.outro.title}</Label>
        <div style={{ marginTop: 26, opacity: iv(t, [0.5, 0.9], [0, 1]), transform: `scale(${iv(t, [0.5, 0.9], [0.85, 1])})` }}>
          <div
            style={{
              display: "inline-block",
              padding: "22px 48px",
              borderRadius: 24,
              border: "2px dashed rgba(255,255,255,.7)",
              background: "linear-gradient(135deg, rgba(127,231,255,.22), rgba(139,123,255,.18))",
              boxShadow: "0 0 40px rgba(127,231,255,.25)",
            }}
          >
            <ChromeWord text={main.code} size={104} t={t - 0.6} depth={8} />
            <div style={{ fontFamily: serif, fontSize: 50, color: "#fff", marginTop: 8 }}>{main.text}</div>
          </div>
        </div>
        {rest.map((c, i) => (
          <div key={c.code} style={{ marginTop: 26, opacity: iv(t, [1.2 + i * 0.3, 1.6 + i * 0.3], [0, 1]), fontFamily: hud, fontSize: 34, color: "#e6eef6", letterSpacing: "0.04em" }}>
            <span style={{ padding: "4px 14px", borderRadius: 8, background: "#5ff2d0", color: "#061018", fontWeight: 700, marginRight: 14 }}>{c.code}</span>
            {c.text}
          </div>
        ))}
        <div style={{ marginTop: 30, fontFamily: serif, fontSize: 44, color: "rgba(255,255,255,.85)", opacity: iv(t, [1.7, 2.1], [0, 1]) }}>{p.outro.note}</div>
      </div>
      <div style={{ position: "absolute", top: siteTop, left: 0, right: 0, textAlign: "center", opacity: iv(t, [1.6, 2.1], [0, 1]) }}>
        <ChromeWord text={p.outro.site} size={130} t={t - 1.8} depth={10} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sound
export const SFX = (p: ShowroomProps, start: Record<string, number>, beat: number): Hit[] => {
  const h: Hit[] = [
    { at: 0, file: "mk_498", peak: 0.05, vol: 0.6 }, // opening hit under "25"
    { at: start.brand0, file: "mk_2900", peak: 4.6, vol: 0.55, dur: 5.2 }, // riser into the first chapter
    { at: start.outro, file: "mk_2353", peak: 1.0, vol: 0.5 },
    { at: start.outro + 0.6, file: "mk_3122", peak: 0.65, vol: 0.4 },
  ];
  p.brands.forEach((b, bi) => {
    if (bi > 0) h.push({ at: start[`brand${bi}`], file: "mk_2901", peak: 1.4, vol: 0.55, dur: 3 });
    b.items.forEach((_, ii) => {
      const at = start[`item${bi}_${ii}`];
      h.push(ii % 2 ? { at, file: "mk_1714", peak: 1.05, vol: 0.3, dur: 1.7 } : { at, file: "mk_2596", peak: 0.75, vol: 0.32, dur: 1.4 });
      h.push({ at: at + 1.5 * beat, file: "mk_3117", peak: 0.2, vol: 0.28 });
    });
  });
  return h.map((x) => ({ ...x, vol: x.vol * 0.8 }));
};

// Red = where TikTok / Reels / Shorts draw their UI. Only drawn with "safeGuide": true, for checking stills.
export const SafeGuide: React.FC = () => {
  const r: CSS = { position: "absolute", background: "rgba(255,0,0,.28)", outline: "2px solid red" };
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 99 }}>
      <div style={{ ...r, left: 0, right: 0, top: 0, height: SAFE.top }} />
      <div style={{ ...r, left: 0, right: 0, top: SAFE.bottom, bottom: 0 }} />
      <div style={{ ...r, left: SAFE.right, right: 0, top: 900, height: SAFE.bottom - 900 }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- composition
export const Showroom: React.FC<ShowroomProps> = (p) => {
  const { scenes, start, beat, total } = showroomTimeline(p);
  const all = p.brands.flatMap((b) => b.items.map((it) => [...it.colors].sort((x, y) => chroma(y.hex) - chroma(x.hex))[0]));
  const hookRing = all.filter((_, i) => i % 2 === 0).slice(0, 12);
  const cuts = scenes.slice(1).map((s) => start[s.id]);
  const accentAt = (t: number) => {
    let a = "#9fe8ff";
    p.brands.forEach((b, i) => {
      if (t >= start[`brand${i}`]) a = b.accent;
    });
    return t >= start.outro ? "#9fe8ff" : a;
  };
  return (
    <AbsoluteFill style={{ background: "#030407" }}>
      <Backdrops p={p} start={start} total={total} />
      {/* own stacking layers: the 3D floor otherwise paints over the scenes' lower half in Chrome */}
      <AbsoluteFill style={{ zIndex: 0, isolation: "isolate" }}>
        <Stage cuts={cuts} accentAt={accentAt} />
      </AbsoluteFill>
      <AbsoluteFill style={{ zIndex: 1 }}>
        <Scenes
          scenes={scenes}
          bg="transparent"
          render={(id, lead) => {
            if (id === "hook") return <Hook p={p} lead={lead} ring={hookRing} />;
            if (id === "outro") return <Outro p={p} lead={lead} ring={all} />;
            if (id.startsWith("brand")) return <BrandScene b={p.brands[Number(id.slice(5))]} lead={lead} />;
            const [bi, ii] = id.slice(4).split("_").map(Number);
            return <ItemScene b={p.brands[bi]} it={p.brands[bi].items[ii]} lead={lead} beat={beat} />;
          }}
        />
      </AbsoluteFill>
      <Shell p={p} sfx={SFX(p, start, beat)} />
      {p.safeGuide ? <SafeGuide /> : null}
    </AbsoluteFill>
  );
};
