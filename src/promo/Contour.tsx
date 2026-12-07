import React from "react";
import { AbsoluteFill, cancelRender, Easing, Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import * as Newsreader from "@remotion/google-fonts/Newsreader";
import { TRANSITIONS, iv } from "../stylelab/fx";
import { loadGFont } from "../stylelab/gfonts";
import { Scenes, Shell, TD, useT, vnd, type BaseProps, type CSS, type Hit, type Scene } from "./kit";

// "Contour" promo (style 11): the product's mountain-shaped cap is the summit of a topographic map. Contour lines
// ripple out from the cap on every beat (the scent spreading), on a deep field in the colour of the scent on screen.
// The product never leaves dead centre: scenes change around it, so the story reads as one take. Signature cut: the
// next scene opens from the cap as a wobbly contour ring. Fonts: Newsreader (words, italic for scent names) + Manrope.
const serif = loadGFont("newsreader").family;
const sans = loadGFont("manrope").family;
Newsreader.loadFont("italic", { weights: ["400"], subsets: ["vietnamese", "latin"] });
const W = 1080;
const H = 1920;
const CAP_Y = 760; // the cap of the product in its default pose; rings and the signature cut start here
const TEXT = "#f6f1e7";
const MUTED = "rgba(246,241,231,.78)";

type Tone = "murk" | "moss" | "coco" | "onyx";
const TONES: Record<Tone, { a: string; b: string; line: string; glow: string; accent: string }> = {
  murk: { a: "#46443b", b: "#1c1b18", line: "190,180,150", glow: "120,112,90", accent: "#b7ad8d" },
  moss: { a: "#3a5a44", b: "#0c140f", line: "214,234,200", glow: "150,196,140", accent: "#cfe6b8" },
  coco: { a: "#6a4431", b: "#140c08", line: "244,214,172", glow: "226,170,110", accent: "#e9c48c" },
  onyx: { a: "#43464e", b: "#09090b", line: "228,231,238", glow: "210,190,130", accent: "#e8cf8a" },
};

type Cut = { file: string; aspect: number; tone: Tone };
type Pose = { h: number; cy: number };
export type ContourProps = BaseProps & {
  brand: string;
  model: string;
  site: string;
  cuts: Record<string, Cut>;
  beats: Record<"hook" | "hero" | "scents" | "rotate" | "days" | "gentle" | "place" | "price" | "outro", number>;
  dropBeat: number; // the music's drop, in beats from frame 0: the hook's reveal lands here
  hook: { q: string; smells: string[]; answer: string; sub: string; cut: string };
  hero: { kicker: string; title: string; chips: string[]; cut: string };
  scents: { title: string; items: { cut: string; name: string; label: string }[] };
  rotate: { title: string; more: string; less: string; cut: string };
  days: { big: string; unit: string; note: string; cut: string };
  gentle: { title: string; sub: string; cut: string };
  place: { title: string; sub: string; photo: string; cut: string; match: Pose & { card: [number, number, number] } }; // card: x, y, size
  offer: { label: string; perks: string[]; gift: string; giftNote: string; cut: string };
  outro: { title: string; cut: string; flanks: string[] };
  sfxKit: Record<"clear" | "sweep" | "pop" | "twist" | "ding" | "sparkle", { file: string; peak: number; vol: number }>;
};

// ---------------------------------------------------------------- timeline (whole beats)
const ORDER = ["hook", "hero", "scents", "rotate", "days", "gentle", "place", "price", "outro"] as const;
const TR: Record<string, string> = { hook: "blur_dissolve", hero: "scent", scents: "scent", rotate: "ink_bleed", days: "scent", gentle: "scent", place: "blur_dissolve", price: "scent", outro: "cut" };
const timeline = (p: ContourProps) => {
  const beat = 60 / p.music.bpm;
  const scenes: Scene[] = ORDER.map((id) => ({ id, len: p.beats[id] * beat, tr: TR[id] }));
  const total = scenes.reduce((a, x) => a + x.len, 0);
  if (Math.abs(total - (p.seconds ?? 30)) > 0.02) cancelRender(new Error(`contour: seconds ${p.seconds} != beats ${total.toFixed(3)}`));
  const start: Record<string, number> = {};
  scenes.reduce((a, x) => ((start[x.id] = a), a + x.len), 0);
  return { scenes, start, beat };
};

// ---------------------------------------------------------------- contour geometry
// A closed, gently wobbling ring (topographic line) around (cx, cy).
const ring = (cx: number, cy: number, r: number, seed: number, t: number, n = 96) => {
  const pts: string[] = [];
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2;
    const rr = r * (1 + 0.05 * Math.sin(3 * a + seed * 1.7 + 0.5 * t) + 0.032 * Math.sin(5 * a - seed * 2.3 - 0.35 * t) + 0.018 * Math.sin(8 * a + seed));
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * 0.9 * Math.sin(a)).toFixed(1)}`);
  }
  return pts;
};
const ringPath = (cx: number, cy: number, r: number, seed: number, t: number) => `M${ring(cx, cy, r, seed, t).join(" L")}Z`;

// The deep field: radial light behind the cap, contour rings born on the beat and drifting outwards.
const Field: React.FC<{ tone: Tone; t: number; beat: number; period?: number; strength?: number; speed?: number }> = ({ tone, t, beat, period = 1, strength = 1, speed = 165 }) => {
  const T = TONES[tone];
  const per = period * beat;
  const k1 = Math.floor(t / per);
  const rings: React.ReactNode[] = [];
  for (let k = k1; k > k1 - 20; k--) {
    const age = t - k * per;
    const r = 150 + speed * age + 40 * (1 - Math.exp(-age * 6));
    if (r > 1500) break;
    const o = strength * Math.min(1, age / 0.12) * Math.max(0, 1 - r / 1500) * (0.6 + 0.4 * Math.exp(-age * 2.5));
    rings.push(<path key={k} d={ringPath(W / 2, CAP_Y, r, k * 0.83, t)} fill="none" stroke={`rgba(${T.line},${(0.42 * o).toFixed(3)})`} strokeWidth={1.6 + 1.6 * Math.exp(-age * 1.5)} />);
  }
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(120% 75% at 50% ${CAP_Y / H * 100}%, ${T.a} 0%, ${T.b} 72%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {rings}
      </svg>
      {/* mist motes rising slowly */}
      {Array.from({ length: 14 }, (_, i) => {
        const x = ((i * 0.618) % 1) * W;
        const y = H - (((t * (22 + (i % 5) * 7) + i * 140) % (H + 200)));
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 6 + (i % 3) * 3, height: 6 + (i % 3) * 3, borderRadius: "50%", background: `rgba(${T.line},.35)`, filter: "blur(2px)" }} />;
      })}
      {/* a little shade under the title band so words stay crisp over the lines */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.42) 0%, rgba(0,0,0,.12) 34%, transparent 45%, transparent 78%, rgba(0,0,0,.3) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- signature transition: the next scene opens from the cap
const opening = (R: number, t: number) => `polygon(${ring(W / 2, CAP_Y, R, 2.1, t, 72).map((s) => s.replace(" ", "px ") + "px").join(", ")})`;
TRANSITIONS.scent = (p) => {
  const e = Easing.inOut(Easing.cubic)(p);
  const R = 40 + e * 1750;
  return {
    b: { clipPath: opening(R, p * 2), WebkitClipPath: opening(R, p * 2) },
    over: (
      <AbsoluteFill style={{ pointerEvents: "none", zIndex: 60 }}>
        <svg width={W} height={H}>
          {[0, 1, 2].map((j) => (
            <path key={j} d={ringPath(W / 2, CAP_Y, Math.max(10, R - j * 46), 2.1, p * 2)} fill="none" stroke={`rgba(255,250,235,${(0.85 - j * 0.25) * Math.sin(Math.PI * Math.min(1, p * 1.05))})`} strokeWidth={4 - j} />
          ))}
        </svg>
      </AbsoluteFill>
    ),
  };
};

// ---------------------------------------------------------------- text
// Words drift up out of a blur, one after another, like scent rising.
const Drift: React.FC<{ text: string; t: number; y: number; size: number; font?: string; weight?: number; color?: string; italic?: boolean; gap?: number; style?: CSS; instant?: boolean }> = ({
  text,
  t,
  y,
  size,
  font = serif,
  weight = 400,
  color = TEXT,
  italic,
  gap = 0.07,
  style,
  instant,
}) => {
  let n = 0;
  return (
    <div style={{ position: "absolute", top: y, left: 140, right: 140, textAlign: "center", fontFamily: font, fontWeight: weight, fontStyle: italic ? "italic" : "normal", fontSize: size, lineHeight: 1.1, color, whiteSpace: "pre-line", textShadow: "0 4px 24px rgba(0,0,0,.45)", ...style }}>
      {text.split("\n").map((line, li) => (
        <div key={li}>
          {line.split(" ").map((w, wi) => {
            const u = instant ? 1 : iv(t - n++ * gap, [0, 0.5], [0, 1], Easing.out(Easing.cubic));
            return (
              <span key={wi} style={{ display: "inline-block", whiteSpace: "pre", opacity: u, transform: `translateY(${(1 - u) * 28}px)`, filter: u < 1 ? `blur(${(1 - u) * 8}px)` : undefined }}>
                {w}
                {wi < line.split(" ").length - 1 ? " " : ""}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const sp = (t: number, damping = 14, mass = 0.7) => spring({ frame: Math.max(0, t * 30), fps: 30, config: { damping, mass } });

// A rounded glass chip that springs in.
const Chip: React.FC<{ x: number; y: number; w: number; h?: number; t: number; at: number; children: React.ReactNode; style?: CSS }> = ({ x, y, w, h = 92, t, at, children, style }) => {
  if (t < at) return null;
  const s = sp(t - at, 12, 0.6);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: h / 2,
        background: "rgba(255,255,255,.12)",
        border: "1.5px solid rgba(255,255,255,.4)",
        backdropFilter: "blur(10px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: sans,
        fontWeight: 800,
        fontSize: 34,
        color: TEXT,
        opacity: Math.min(1, s * 2.5),
        transform: `translateY(${(1 - s) * 30}px) scale(${0.85 + 0.15 * s})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ---------------------------------------------------------------- the product: one persistent layer, dead centre
const rectOf = (c: Cut, pose: Pose) => {
  const h = pose.h;
  const w = h * c.aspect;
  return { x: W / 2 - w / 2, y: pose.cy - h / 2, w, h };
};
const ProductImg: React.FC<{ p: ContourProps; cut: string; pose: Pose; opacity?: number; dy?: number; scale?: number; shadow?: boolean }> = ({ p, cut, pose, opacity = 1, dy = 0, scale = 1, shadow = true }) => {
  const c = p.cuts[cut];
  const r = rectOf(c, pose);
  if (opacity <= 0) return null;
  return (
    <div style={{ position: "absolute", left: r.x, top: r.y + dy, width: r.w, height: r.h, opacity, transform: `scale(${scale})`, transformOrigin: "50% 92%" }}>
      {shadow ? <div style={{ position: "absolute", left: "8%", right: "8%", bottom: -r.h * 0.05, height: r.h * 0.09, borderRadius: "50%", background: "rgba(0,0,0,.55)", filter: "blur(24px)" }} /> : null}
      <Img src={staticFile(`${p.dir}/${c.file}`)} style={{ position: "absolute", inset: 0, width: r.w, height: r.h, filter: "drop-shadow(0 34px 40px rgba(0,0,0,.45))" }} />
    </div>
  );
};

const DEFAULT: Pose = { h: 640, cy: 1010 };
const POSES: Record<string, Pose> = { rotate: { h: 720, cy: 1050 }, price: { h: 480, cy: 846 } };
const poseOf = (p: ContourProps, id: string): Pose => (id === "place" ? p.place.match : POSES[id] ?? DEFAULT);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// Which cut shows at time t (scenes that swap colour inside report their own).
const cutAt = (p: ContourProps, id: string, local: number, beat: number) => {
  if (id === "scents") return p.scents.items[Math.min(p.scents.items.length - 1, Math.max(0, Math.floor(local / (3 * beat))))].cut;
  const m: Record<string, string> = { hook: p.hook.cut, hero: p.hero.cut, rotate: p.rotate.cut, days: p.days.cut, gentle: p.gentle.cut, place: p.place.cut, price: p.offer.cut, outro: p.outro.cut };
  return m[id];
};

const Stage: React.FC<{ p: ContourProps; scenes: Scene[]; start: Record<string, number>; beat: number }> = ({ p, scenes, start, beat }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const i = Math.max(0, scenes.findIndex((s) => t < start[s.id] + s.len));
  const s = scenes[i];
  const local = t - start[s.id];
  // glide between poses across the cut, centred on the boundary
  let pose = poseOf(p, s.id);
  const pad = TD / 2;
  let k = 0;
  let from = pose;
  if (i > 0 && local < pad) {
    from = poseOf(p, scenes[i - 1].id);
    k = Easing.inOut(Easing.cubic)(0.5 + local / TD);
  } else if (i < scenes.length - 1 && s.len - local < pad) {
    from = pose;
    pose = poseOf(p, scenes[i + 1].id);
    k = Easing.inOut(Easing.cubic)(0.5 - (s.len - local) / TD);
  } else from = pose;
  const ps: Pose = { h: lerp(from.h, pose.h, k), cy: lerp(from.cy, pose.cy, k) };
  // colour: crossfade across a cut that changes colour
  const cur = cutAt(p, s.id, local, beat);
  const prevId = i > 0 ? scenes[i - 1].id : null;
  const prevCut = prevId ? cutAt(p, prevId, scenes[i - 1].len - 0.01, beat) : cur;
  const nextId = i < scenes.length - 1 ? scenes[i + 1].id : null;
  const nextCut = nextId ? cutAt(p, nextId, 0, beat) : cur;
  let a = cur;
  let b = cur;
  let mix = 1;
  if (local < pad && prevCut !== cur) {
    a = prevCut;
    mix = 0.5 + local / TD;
  } else if (s.len - local < pad && nextCut !== cur) {
    b = nextCut;
    a = cur;
    mix = 0.5 - (s.len - local) / TD;
    [a, b] = [cur, nextCut];
  }
  // scents: a quick crossfade and a small lift on every swap
  let lift = 0;
  if (s.id === "scents") {
    const j = Math.floor(local / (3 * beat));
    const u = local - j * 3 * beat;
    if (j > 0 && u < 0.18) {
      a = p.scents.items[j - 1].cut;
      b = cur;
      mix = u / 0.18;
    }
    lift = j > 0 ? -18 * Math.exp(-u * 9) * Math.sin(Math.min(Math.PI, u * 14)) : 0;
  }
  // the hook's drop: a small bounce as the air clears
  let scale = 1;
  const drop = p.dropBeat * beat;
  if (s.id === "hook") scale = local < drop ? 0.9 + 0.1 * Easing.in(Easing.quad)(local / drop) : 1 + 0.045 * Math.exp(-(local - drop) * 7) * Math.cos((local - drop) * 18); // slow push-in builds to the drop
  // the in-car photo takes over from the cut-out on a matched frame
  let op = 1;
  if (s.id === "place") op = 1 - iv(local, [0.2, 0.5], [0, 1]);
  if (s.id === "place" && s.len - local < 0.6) op = iv(s.len - local, [0.15, 0.6], [1, 0]);
  if (prevId === "place" && local < pad) op = 1;
  const float = Math.sin(t * 1.6) * 5;
  const sameCut = a === b;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {sameCut ? (
        <ProductImg p={p} cut={a} pose={ps} opacity={op} dy={float + lift} scale={scale} />
      ) : (
        <>
          <ProductImg p={p} cut={a} pose={ps} opacity={op * (1 - mix)} dy={float + lift} scale={scale} shadow={mix < 0.5} />
          <ProductImg p={p} cut={b} pose={ps} opacity={op * Math.min(1, mix * 1.4)} dy={float + lift} scale={scale} shadow={mix >= 0.5} />
        </>
      )}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- scenes (background + words; the product is drawn by Stage)
const Wave: React.FC<{ color: string }> = ({ color }) => (
  <svg viewBox="0 0 40 40" width={40} height={40} fill="none" stroke={color} strokeWidth={3.2} strokeLinecap="round">
    {[0, 1, 2].map((j) => (
      <path key={j} d={`M${10 + j * 10} 34 q-5 -6 0 -12 q5 -6 0 -12`} />
    ))}
  </svg>
);

const Hook: React.FC<{ p: ContourProps; lead: number; beat: number; st: number }> = ({ p, lead, beat, st }) => {
  const t = useT(lead);
  const g = t + st;
  const drop = p.dropBeat * beat;
  const e = Easing.out(Easing.cubic)(Math.min(1, Math.max(0, (t - drop + 0.04) / 0.55)));
  const R = 60 + e * 1800;
  const clear = t >= drop - 0.04;
  // smell chips float around the product, then get blown outwards from the cap on the drop
  const spots: [number, number][] = [
    [96, 524],
    [580, 584],
    [120, 1336],
    [560, 1336],
  ];
  const blow = iv(t, [drop - 0.04, drop + 0.4], [0, 1], Easing.in(Easing.quad));
  return (
    <AbsoluteFill>
      <Field tone="murk" t={g} beat={beat} period={2} strength={0.6} speed={60} />
      {clear ? (
        <AbsoluteFill style={{ clipPath: opening(R, t), WebkitClipPath: opening(R, t) }}>
          <Field tone={p.cuts[p.hook.cut].tone} t={g} beat={beat} />
        </AbsoluteFill>
      ) : null}
      {clear && e < 1 ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((j) => (
            <path key={j} d={ringPath(W / 2, CAP_Y, Math.max(10, R - j * 50), 2.1, t)} fill="none" stroke={`rgba(255,250,235,${(0.9 - j * 0.25) * (1 - e)})`} strokeWidth={5 - j * 1.2} />
          ))}
        </svg>
      ) : null}
      {p.hook.smells.map((s, k) => {
        const [x, y] = spots[k % spots.length];
        const cx = x + 175;
        const dx = cx - W / 2;
        const dy = y + 46 - CAP_Y;
        const d = Math.hypot(dx, dy) || 1;
        const bob = Math.sin(t * 2.2 + k * 1.7) * 6;
        if (blow >= 1) return null;
        return (
          <div
            key={s}
            style={{
              position: "absolute",
              left: x,
              top: y + bob,
              height: 92,
              padding: "0 30px 0 22px",
              borderRadius: 46,
              background: "rgba(70,66,52,.72)",
              border: "1.5px solid rgba(200,190,150,.35)",
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontFamily: sans,
              fontWeight: 800,
              fontSize: 36,
              color: "rgba(236,228,206,.95)",
              opacity: 1 - blow,
              transform: `translate(${(dx / d) * 520 * blow}px, ${(dy / d) * 520 * blow}px) scale(${1 - 0.3 * blow}) rotate(${k % 2 ? 3 : -3}deg)`,
              filter: blow > 0 ? `blur(${blow * 10}px)` : undefined,
            }}
          >
            <Wave color="rgba(214,204,170,.9)" />
            {s}
          </div>
        );
      })}
      {/* the question is on screen from frame 0 (cover frame); the answer drifts in on the drop */}
      {t < drop ? (
        <Drift text={p.hook.q} t={t} y={340} size={140} instant />
      ) : (
        <>
          <Drift text={p.hook.answer} t={t - drop} y={336} size={112} />
          <Drift text={p.hook.sub} t={t - drop - beat} y={1372} size={40} font={sans} weight={800} color={MUTED} gap={0.04} />
        </>
      )}
    </AbsoluteFill>
  );
};

const Hero: React.FC<{ p: ContourProps; lead: number; beat: number; st: number }> = ({ p, lead, beat, st }) => {
  const t = useT(lead);
  const g = t + st;
  const widths = [180, 300, 270];
  const total = widths.reduce((a, b) => a + b, 0) + 2 * 20;
  let x = W / 2 - total / 2;
  return (
    <AbsoluteFill>
      <Field tone={p.cuts[p.hero.cut].tone} t={g} beat={beat} />
      <Drift text={p.hero.kicker} t={t} y={334} size={40} font={sans} weight={800} color={MUTED} style={{ letterSpacing: "0.5em" }} />
      <Drift text={p.hero.title} t={t - 0.08} y={392} size={100} />
      {p.hero.chips.map((c, k) => {
        const el = (
          <Chip key={c} x={x} y={1356} w={widths[k]} t={t} at={beat * (1 + k * 0.5)}>
            {c}
          </Chip>
        );
        x += widths[k] + 20;
        return el;
      })}
    </AbsoluteFill>
  );
};

const Scents: React.FC<{ p: ContourProps; lead: number; beat: number; st: number }> = ({ p, lead, beat, st }) => {
  const t = useT(lead);
  const g = t + st;
  const items = p.scents.items;
  const j = Math.min(items.length - 1, Math.max(0, Math.floor(t / (3 * beat))));
  const u = t - j * 3 * beat;
  const tone = p.cuts[items[j].cut].tone;
  const prevTone = j > 0 ? p.cuts[items[j - 1].cut].tone : tone;
  const k = j > 0 ? iv(u, [0, 0.25], [0, 1]) : 1;
  return (
    <AbsoluteFill>
      <Field tone={prevTone} t={g} beat={beat} />
      {j > 0 ? (
        <AbsoluteFill style={{ clipPath: opening(60 + k * 1800, t), WebkitClipPath: opening(60 + k * 1800, t) }}>
          <Field tone={tone} t={g} beat={beat} />
        </AbsoluteFill>
      ) : null}
      <Drift text={p.scents.title} t={t} y={332} size={104} />
      <div key={j} style={{ position: "absolute", inset: 0 }}>
        <Drift text={items[j].name} t={j > 0 ? u : t - 0.25} y={468} size={76} italic color={TONES[tone].accent} />
      </div>
      {items.map((it, m) => {
        const on = m === j;
        const x = W / 2 - 390 + m * 270;
        return (
          <Chip key={it.label} x={x} y={1356} w={240} t={t} at={0.15 + m * 0.08} style={{ gap: 14, background: on ? "rgba(255,255,255,.22)" : "rgba(255,255,255,.07)", border: on ? `3px solid ${TEXT}` : "1.5px solid rgba(255,255,255,.3)", fontWeight: on ? 800 : 400 }}>
            <span style={{ width: 30, height: 30, borderRadius: 15, background: TONES[p.cuts[it.cut].tone].a, border: "2px solid rgba(255,255,255,.7)" }} />
            {it.label}
          </Chip>
        );
      })}
    </AbsoluteFill>
  );
};

// Twist arrows around the cap: anticlockwise = stronger scent (dense, fast rings), clockwise = softer.
const Rotate: React.FC<{ p: ContourProps; lead: number; beat: number; st: number }> = ({ p, lead, beat, st }) => {
  const t = useT(lead);
  const g = t + st;
  const half = 3 * beat;
  const strong = t < half;
  const u = strong ? t : t - half;
  const tone = p.cuts[p.rotate.cut].tone;
  const capY = 1050 - 360 + 70;
  const spin = iv(u, [0.1, 0.9], [0, 1], Easing.inOut(Easing.cubic));
  const dir = strong ? -1 : 1;
  const rx = 330;
  const ry = 84;
  const a0 = Math.PI * 0.15;
  const a1 = a0 + dir * Math.PI * 1.3 * spin;
  const arc = (from: number, to: number) => {
    const pts: string[] = [];
    const n = 40;
    for (let q = 0; q <= n; q++) {
      const a = from + ((to - from) * q) / n;
      pts.push(`${(W / 2 + rx * Math.cos(a)).toFixed(1)} ${(capY + ry * Math.sin(a)).toFixed(1)}`);
    }
    return `M${pts.join(" L")}`;
  };
  const ah = a1;
  const tx = -Math.sin(ah) * rx * dir;
  const ty = Math.cos(ah) * ry * dir;
  const tl = Math.hypot(tx, ty) || 1;
  const hx = W / 2 + rx * Math.cos(ah);
  const hy = capY + ry * Math.sin(ah);
  const ux = tx / tl;
  const uy = ty / tl;
  return (
    <AbsoluteFill>
      <Field tone={tone} t={g} beat={beat} period={strong ? 0.5 : 2} strength={strong ? 1.25 : 0.55} speed={strong ? 230 : 110} />
      <Drift text={p.rotate.title} t={t} y={332} size={96} />
      <div key={strong ? "a" : "b"} style={{ position: "absolute", inset: 0 }}>
        <Chip x={W / 2 - 360} y={572} w={720} h={92} t={u} at={0.05} style={{ fontSize: 38, gap: 16 }}>
          <span style={{ fontSize: 46, lineHeight: 1 }}>{strong ? "↺" : "↻"}</span>
          {strong ? p.rotate.more : p.rotate.less}
        </Chip>
      </div>
      {spin > 0 ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, zIndex: 5 }}>
          <path d={arc(a0, a1)} fill="none" stroke={TONES[tone].accent} strokeWidth={7} strokeLinecap="round" opacity={0.95} />
          <path d={`M${hx + ux * 26} ${hy + uy * 26} L${hx - uy * 18 - ux * 8} ${hy + ux * 18 - uy * 8} L${hx + uy * 18 - ux * 8} ${hy - ux * 18 - uy * 8} Z`} fill={TONES[tone].accent} />
        </svg>
      ) : null}
    </AbsoluteFill>
  );
};

const Days: React.FC<{ p: ContourProps; lead: number; beat: number; st: number }> = ({ p, lead, beat, st }) => {
  const t = useT(lead);
  const g = t + st;
  const [a, b] = p.days.big.split("–");
  const tone = p.cuts[p.days.cut].tone;
  const s2 = sp(t - beat, 11, 0.7);
  return (
    <AbsoluteFill>
      <Field tone={tone} t={g} beat={beat} strength={0.9} />
      <div style={{ position: "absolute", top: 306, left: 0, right: 0, textAlign: "center", fontFamily: serif, fontWeight: 400, fontSize: 250, lineHeight: 1, color: TEXT, textShadow: "0 6px 30px rgba(0,0,0,.5)", whiteSpace: "nowrap" }}>
        <span style={{ display: "inline-block", opacity: iv(t, [0, 0.3], [0, 1]), transform: `translateY(${iv(t, [0, 0.5], [30, 0], Easing.out(Easing.cubic))}px)` }}>{a}</span>
        <span style={{ display: "inline-block", opacity: Math.min(1, s2 * 2), transform: `translateX(${(1 - s2) * 60}px)`, color: TONES[tone].accent }}>–{b}</span>
      </div>
      <Drift text={p.days.unit} t={t - 0.3} y={574} size={50} font={sans} weight={800} />
      <Drift text={p.days.note} t={t - beat * 2} y={1380} size={34} font={sans} weight={400} color={MUTED} />
    </AbsoluteFill>
  );
};

// Soft mist wisps rising from the cap.
const Gentle: React.FC<{ p: ContourProps; lead: number; beat: number; st: number }> = ({ p, lead, beat, st }) => {
  const t = useT(lead);
  const g = t + st;
  const tone = p.cuts[p.gentle.cut].tone;
  return (
    <AbsoluteFill>
      <Field tone={tone} t={g} beat={beat} period={2} strength={0.8} speed={120} />
      {Array.from({ length: 9 }, (_, i) => {
        const u = (t * 0.5 + i / 9) % 1;
        const x = W / 2 + Math.sin(u * 5 + i) * (40 + u * 160);
        const y = CAP_Y - 20 - u * 380;
        return <div key={i} style={{ position: "absolute", left: x - 70 - u * 60, top: y - 70, width: 140 + u * 120, height: 140 + u * 120, borderRadius: "50%", background: `rgba(${TONES[tone].line},${(0.16 * Math.sin(u * Math.PI)).toFixed(3)})`, filter: "blur(28px)" }} />;
      })}
      <Drift text={p.gentle.title} t={t} y={332} size={96} />
      <Drift text={p.gentle.sub} t={t - beat * 1.5} y={1372} size={40} font={sans} weight={800} color={MUTED} gap={0.04} />
    </AbsoluteFill>
  );
};

// The cut-out lands on the real in-car photo (matched size), then the photo holds.
const Place: React.FC<{ p: ContourProps; lead: number; beat: number; st: number }> = ({ p, lead, beat, st }) => {
  const t = useT(lead);
  const g = t + st;
  const [cx, cy, size] = p.place.match.card;
  const tone = p.cuts[p.place.cut].tone;
  const k = iv(t, [0.15, 0.5], [0, 1]);
  const z = 1 + 0.04 * Math.max(0, t) / 2.5;
  return (
    <AbsoluteFill>
      <Field tone={tone} t={g} beat={beat} />
      <div style={{ position: "absolute", left: cx, top: cy, width: size, height: size, borderRadius: 48, overflow: "hidden", opacity: k, boxShadow: "0 40px 90px rgba(0,0,0,.5)", border: "2px solid rgba(255,255,255,.25)" }}>
        <Img src={staticFile(`${p.dir}/${p.place.photo}`)} style={{ width: size, height: size, transform: `scale(${z})`, transformOrigin: "50% 20%" }} />
      </div>
      <Drift text={p.place.title} t={t - 0.25} y={330} size={84} />
      <Drift text={p.place.sub} t={t - 0.65} y={530} size={36} font={sans} weight={800} color={MUTED} gap={0.04} />
    </AbsoluteFill>
  );
};

const Offer: React.FC<{ p: ContourProps; lead: number; beat: number; st: number }> = ({ p, lead, beat, st }) => {
  const t = useT(lead);
  const g = t + st;
  const tone = p.cuts[p.offer.cut].tone;
  const at = beat;
  const s = sp(t - at, 10, 0.8);
  const gs = sp(t - 4 * beat, 11, 0.7);
  return (
    <AbsoluteFill>
      <Field tone={tone} t={g} beat={beat} />
      <Drift text={p.offer.label} t={t} y={334} size={38} font={sans} weight={800} color={MUTED} style={{ letterSpacing: "0.2em" }} />
      {t >= at ? (
        <div style={{ position: "absolute", top: 386, left: 0, right: 0, textAlign: "center", fontFamily: serif, fontWeight: 400, fontSize: 168, lineHeight: 1, color: TONES[tone].accent, whiteSpace: "nowrap", textShadow: "0 6px 30px rgba(0,0,0,.5)", opacity: Math.min(1, s * 2), transform: `scale(${0.8 + 0.2 * s})` }}>
          {vnd(p.price)}
        </div>
      ) : null}
      {p.offer.perks.map((c, k) => (
        <Chip key={c} x={k === 0 ? 140 : 560} y={1124} w={380} h={84} t={t} at={2 * beat + k * 0.5 * beat} style={{ fontSize: 32 }}>
          {c}
        </Chip>
      ))}
      {t >= 4 * beat ? (
        <div style={{ position: "absolute", left: 140, top: 1236, width: 800, height: 180, borderRadius: 40, background: TEXT, boxShadow: "0 24px 60px rgba(0,0,0,.45)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, opacity: Math.min(1, gs * 2.5), transform: `translateY(${(1 - gs) * 40}px) scale(${0.9 + 0.1 * gs})` }}>
          <div style={{ fontFamily: serif, fontWeight: 400, fontSize: 70, lineHeight: 1, color: TONES[tone].b }}>{p.offer.gift}</div>
          <div style={{ fontFamily: sans, fontWeight: 800, fontSize: 31, color: "rgba(20,12,8,.72)" }}>{p.offer.giftNote}</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Outro: React.FC<{ p: ContourProps; lead: number; beat: number; st: number }> = ({ p, lead, beat, st }) => {
  const t = useT(lead);
  const g = t + st;
  const tone = p.cuts[p.outro.cut].tone;
  const s = sp(t - 0.15, 14, 0.8);
  const burst = t - 2 * beat;
  return (
    <AbsoluteFill>
      <Field tone={tone} t={g} beat={beat} />
      {burst > 0 && burst < 0.9 ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((j) => (
            <path key={j} d={ringPath(W / 2, CAP_Y, 80 + burst * 1500 - j * 60, 1.3, t)} fill="none" stroke={`rgba(255,250,235,${(0.8 - j * 0.22) * (1 - burst / 0.9)})`} strokeWidth={4 - j} />
          ))}
        </svg>
      ) : null}
      {p.outro.flanks.map((cut, k) => {
        const side = k === 0 ? -1 : 1;
        const c = p.cuts[cut];
        const h = 420;
        const w = h * c.aspect;
        const x = W / 2 + side * 250 * s - w / 2;
        return <Img key={cut} src={staticFile(`${p.dir}/${c.file}`)} style={{ position: "absolute", left: x, top: 1060 - h / 2, width: w, height: h, opacity: Math.min(1, s * 1.5), filter: "drop-shadow(0 26px 30px rgba(0,0,0,.5))" }} />;
      })}
      <Drift text={p.outro.title} t={t} y={332} size={104} />
      {burst >= 0 ? (
        <div style={{ position: "absolute", top: 1330, left: 140, right: 140, textAlign: "center", fontFamily: sans, fontWeight: 800, fontSize: 72, lineHeight: 1, color: TEXT, letterSpacing: "0.01em", opacity: iv(burst, [0, 0.2], [0, 1]), transform: `scale(${1 + 0.12 * Math.exp(-burst * 8)})`, textShadow: "0 6px 30px rgba(0,0,0,.5)" }}>
          Mua tại {p.site}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sound: one sample per role, peaks on the event
const SFX = (p: ContourProps, scenes: Scene[], start: Record<string, number>, beat: number): Hit[] => {
  const k = p.sfxKit;
  const h = (role: keyof ContourProps["sfxKit"], at: number, extra: Partial<Hit> = {}): Hit => ({ ...k[role], at, ...extra });
  const out: Hit[] = [h("clear", p.dropBeat * beat)];
  scenes.forEach((s, i) => {
    if (i < scenes.length - 1 && s.tr === "scent") out.push(h("sweep", start[s.id] + s.len));
  });
  p.hero.chips.forEach((_, i) => out.push(h("pop", start.hero + beat * (1 + i * 0.5))));
  p.scents.items.forEach((_, i) => i > 0 && out.push(h("sparkle", start.scents + i * 3 * beat, { dur: 0.9 })));
  out.push(h("twist", start.rotate + 0.1 + 0.8 * 0.4), h("twist", start.rotate + 3 * beat + 0.1 + 0.8 * 0.4));
  out.push(h("pop", start.days + beat));
  out.push(h("ding", start.price + beat, { dur: 1.6 }));
  p.offer.perks.forEach((_, i) => out.push(h("pop", start.price + 2 * beat + i * 0.5 * beat)));
  out.push(h("pop", start.price + 4 * beat), h("sparkle", start.outro + 2 * beat));
  return out;
};

export const Contour: React.FC<ContourProps> = (p) => {
  const { scenes, start, beat } = timeline(p);
  return (
    <AbsoluteFill style={{ background: TONES.moss.b }}>
      <Scenes
        bg={TONES.moss.b}
        scenes={scenes}
        render={(id, lead) => {
          if (id === "hook") return <Hook p={p} lead={lead} beat={beat} st={start[id]} />;
          if (id === "hero") return <Hero p={p} lead={lead} beat={beat} st={start[id]} />;
          if (id === "scents") return <Scents p={p} lead={lead} beat={beat} st={start[id]} />;
          if (id === "rotate") return <Rotate p={p} lead={lead} beat={beat} st={start[id]} />;
          if (id === "days") return <Days p={p} lead={lead} beat={beat} st={start[id]} />;
          if (id === "gentle") return <Gentle p={p} lead={lead} beat={beat} st={start[id]} />;
          if (id === "place") return <Place p={p} lead={lead} beat={beat} st={start[id]} />;
          if (id === "price") return <Offer p={p} lead={lead} beat={beat} st={start[id]} />;
          return <Outro p={p} lead={lead} beat={beat} st={start[id]} />;
        }}
      />
      <Stage p={p} scenes={scenes} start={start} beat={beat} />
      <Shell p={{ ...p, duck: [p.dropBeat * beat, start.price + beat] }} sfx={SFX(p, scenes, start, beat)} />
    </AbsoluteFill>
  );
};
