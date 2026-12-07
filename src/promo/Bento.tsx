import React from "react";
import { AbsoluteFill, cancelRender, Easing, Img, spring, staticFile } from "remotion";
import { TRANSITIONS, iv } from "../stylelab/fx";
import { loadGFont } from "../stylelab/gfonts";
import { Scenes, Shell, useT, vnd, type BaseProps, type CSS, type Hit, type Scene } from "./kit";

// "Bento" promo (style 10): Apple-style rounded glass tiles on a pastel field that takes the colour of the bag on
// screen. Tiles pop in on the beat and hold the specs; the product is always dead centre. Signature cut: a grid of
// tiles flips over the frame and opens on the next scene. Fonts: Plus Jakarta Sans (words) + Space Grotesk (numbers).
const jak = loadGFont("plus_jakarta_sans").family;
const grot = loadGFont("space_grotesk").family;
const W = 1080;
const H = 1920;
const INK = "#1b2430";
type Tone = "yellow" | "blue" | "cream";
const TONES: Record<Tone, { a: string; b: string; tile: string; accent: string }> = {
  yellow: { a: "#fbf4df", b: "#f0dca6", tile: "rgba(255,252,243,.82)", accent: "#e0ad4c" },
  blue: { a: "#f0f5f7", b: "#c9dbe3", tile: "rgba(250,253,255,.82)", accent: "#6f9bb0" },
  cream: { a: "#f7f4ee", b: "#e6e0d4", tile: "rgba(255,255,255,.85)", accent: "#c9a25a" },
};

type Cut = { file: string; aspect: number; tone: Tone; shift?: number }; // shift: x offset (fraction of width) so the bag body, not the strap, is centred
type Callout = { label: string; at: [number, number]; box: [number, number] }; // anchor on the cut (0..1); label tile top-left (px)
type Feat =
  | { kind: "weight"; cut: string; title: string; sub: string; big: number; unit: string; dims: string; dimsLabel: string }
  | { kind: "open"; cut: string; title: string; sub: string; callouts: Callout[] }
  | { kind: "magnet"; cut: string; title: string; sub: string; flapY: number }
  | { kind: "fabric"; cut: string; title: string; sub: string; chips: string[] };
export type BentoProps = BaseProps & {
  brand: string;
  model: string;
  size: string;
  cuts: Record<string, Cut>;
  colors: { label: string; hex: string; cut: string }[];
  beats: Record<string, number>; // scene lengths in beats
  hook: { top: string; big: string; line: string; items: { icon: string; label: string }[]; cut: string };
  hero: { cut: string; chips: { big: string; small: string }[] };
  features: Feat[];
  life: { title: string; sub: string; modes: { cut: string; label: string; icon: "cross" | "waist" }[] };
  voucher: { code: string; off: number; note: string };
  perks: string[];
  site: string;
  sfxKit: Record<"pop" | "sweep" | "drop" | "snap" | "click" | "ding" | "logo", { file: string; peak: number; vol: number }>;
  debugGlyphs?: boolean;
};

// ---------------------------------------------------------------- timeline (every scene is whole beats)
const timeline = (p: BentoProps) => {
  const beat = 60 / p.music.bpm;
  const b = p.beats;
  const s: Scene[] = [
    { id: "hook", len: b.hook * beat, tr: "bento" },
    { id: "hero", len: b.hero * beat, tr: "apple_slide" },
    { id: "colors", len: b.colors * beat, tr: "bento" },
    ...p.features.map((_, i) => ({ id: `feat${i}`, len: b.feature * beat, tr: ["push_up", "slide_scale_up", "card_stack", "iris_rect"][i % 4] })),
    { id: "life", len: b.life * beat, tr: "bento" },
    { id: "price", len: b.price * beat, tr: "swipe_up_scale" },
    { id: "cta", len: b.cta * beat, tr: "cut" },
  ];
  const total = s.reduce((a, x) => a + x.len, 0);
  if (Math.abs(total - (p.seconds ?? 30)) > 0.02) cancelRender(new Error(`bento: seconds ${p.seconds} != beats ${total.toFixed(3)}`));
  const start: Record<string, number> = {};
  s.reduce((a, x) => ((start[x.id] = a), a + x.len), 0);
  return { scenes: s, start, beat };
};

// ---------------------------------------------------------------- signature transition: tiles flip over the frame
const COLS = 3;
const ROWS = 6;
TRANSITIONS.bento = (p) => {
  const tw = W / COLS;
  const th = H / ROWS;
  return {
    b: { opacity: p < 0.5 ? 0 : 1 },
    over: (
      <AbsoluteFill style={{ pointerEvents: "none", zIndex: 60 }}>
        {Array.from({ length: COLS * ROWS }, (_, k) => {
          const c = k % COLS;
          const r = Math.floor(k / COLS);
          const d = (c + r) * 0.035; // diagonal wave, top-left first
          const up = Easing.out(Easing.cubic)(Math.min(1, Math.max(0, (p - d) / 0.32)));
          const down = Easing.in(Easing.cubic)(Math.min(1, Math.max(0, (p - 0.5 - d * 0.6) / 0.3)));
          const s = up * (1 - down);
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: c * tw + 6,
                top: r * th + 6,
                width: tw - 12,
                height: th - 12,
                borderRadius: 44,
                background: (c + r) % 2 ? "#ffffff" : "#f3efe6",
                boxShadow: "0 18px 40px rgba(27,36,48,.12)",
                transform: `scale(${1.04 * s}) rotateY(${(1 - up) * 70}deg)`,
                opacity: Math.min(1, s * 3),
              }}
            />
          );
        })}
      </AbsoluteFill>
    ),
  };
};

// ---------------------------------------------------------------- pieces
const sp = (t: number, damping = 14, mass = 0.7) => spring({ frame: Math.max(0, t * 30), fps: 30, config: { damping, mass } });
const rise = (t: number, d = 0.45): CSS => ({
  opacity: iv(t, [0, d * 0.6], [0, 1]),
  transform: `translateY(${iv(t, [0, d], [30, 0], Easing.out(Easing.cubic))}px)`,
});

// Pastel field in the bag's tone, with soft light blobs drifting.
const Field: React.FC<{ tone: Tone; t: number; to?: Tone; k?: number }> = ({ tone, t, to, k = 0 }) => {
  const A = TONES[tone];
  const B = to ? TONES[to] : A;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `linear-gradient(170deg, ${A.a} 0%, ${A.b} 100%)` }} />
      {to ? <AbsoluteFill style={{ background: `linear-gradient(170deg, ${B.a} 0%, ${B.b} 100%)`, opacity: k }} /> : null}
      <div style={{ position: "absolute", left: -260 + 40 * Math.sin(t * 0.7), top: 260, width: 760, height: 760, borderRadius: "50%", background: "rgba(255,255,255,.55)", filter: "blur(90px)" }} />
      <div style={{ position: "absolute", right: -300, top: 1080 + 50 * Math.cos(t * 0.6), width: 820, height: 820, borderRadius: "50%", background: "rgba(255,255,255,.4)", filter: "blur(110px)" }} />
    </AbsoluteFill>
  );
};

// A rounded glass tile that springs in at `at` seconds.
const Tile: React.FC<{ x: number; y: number; w: number; h: number; t: number; at?: number; tone?: Tone; fill?: string; children?: React.ReactNode; style?: CSS }> = ({
  x,
  y,
  w,
  h,
  t,
  at = 0,
  tone = "cream",
  fill,
  children,
  style,
}) => {
  const s = sp(t - at, 13, 0.6);
  if (t < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: 40,
        background: fill ?? TONES[tone].tile,
        border: "2px solid rgba(255,255,255,.9)",
        boxShadow: "0 24px 60px rgba(27,36,48,.10), 0 2px 6px rgba(27,36,48,.06)",
        opacity: Math.min(1, s * 2.5),
        transform: `translateY(${(1 - s) * 50}px) scale(${0.86 + 0.14 * s})`,
        overflow: "hidden",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// The product, dead centre: drops in with a spring, then floats a little. No grading: its colour stays true.
const Bag: React.FC<{ p: BentoProps; cut: string; t: number; h: number; cy: number; maxW?: number; at?: number; squash?: number }> = ({ p, cut, t, h, cy, maxW = 860, at = 0, squash = 0 }) => {
  const c = p.cuts[cut];
  let ph = h;
  let pw = ph * c.aspect;
  if (pw > maxW) {
    pw = maxW;
    ph = pw / c.aspect;
  }
  const s = sp(t - at, 12, 0.65);
  if (t < at) return null;
  const float = Math.sin((t - at) * 2.2) * 6;
  return (
    <div style={{ position: "absolute", left: W / 2 - pw / 2 + (c.shift ?? 0) * pw, top: cy - ph / 2, width: pw, height: ph, opacity: Math.min(1, s * 2) }}>
      <div style={{ position: "absolute", left: "12%", right: "12%", bottom: -ph * 0.06, height: ph * 0.1, borderRadius: "50%", background: "rgba(27,36,48,.22)", filter: "blur(22px)", transform: `scaleX(${0.9 + 0.1 * s})` }} />
      <Img
        src={staticFile(`${p.dir}/${c.file}`)}
        style={{
          position: "absolute",
          inset: 0,
          width: pw,
          height: ph,
          transform: `translateY(${(1 - s) * -90 + float}px) scale(${(1.08 - 0.08 * s) * (1 + squash * 0.03)}, ${(1.08 - 0.08 * s) * (1 - squash * 0.05)})`,
          transformOrigin: "50% 90%",
          filter: "drop-shadow(0 30px 34px rgba(27,36,48,.18))",
        }}
      />
    </div>
  );
};
const bagRect = (p: BentoProps, cut: string, h: number, cy: number, maxW = 860) => {
  const c = p.cuts[cut];
  let ph = h;
  let pw = ph * c.aspect;
  if (pw > maxW) {
    pw = maxW;
    ph = pw / c.aspect;
  }
  return { x: W / 2 - pw / 2 + (c.shift ?? 0) * pw, y: cy - ph / 2, w: pw, h: ph };
};

// Title block: words in Jakarta, inside the safe band (x 140..940).
const Head: React.FC<{ title: string; sub?: string; t: number; y?: number; size?: number }> = ({ title, sub, t, y = 360, size: size0 = 74 }) => {
  // ~0.56 em per character in Jakarta 800; shrink up to 14 % to keep one line, else wrap to two
  const est = title.length * 0.56 * size0;
  const size = est > 800 && est * 0.86 <= 800 ? 800 / (title.length * 0.56) : size0;
  const lines = title.length * 0.56 * size > 800 ? 2 : 1;
  return (
  <>
    <div style={{ position: "absolute", top: y, left: 140, right: 140, textAlign: "center", fontFamily: jak, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: INK, letterSpacing: "-0.01em", ...rise(t) }}>
      {title}
    </div>
    {sub ? (
      <div style={{ position: "absolute", top: y + size * 1.12 * lines + 18, left: 140, right: 140, textAlign: "center", fontFamily: jak, fontWeight: 400, fontSize: 38, lineHeight: 1.25, color: "rgba(27,36,48,.72)", ...rise(t - 0.12) }}>
        {sub}
      </div>
    ) : null}
  </>
  );
};

// Line icons for the hook tiles (viewBox 0 0 120 120, ink strokes).
const ICONS: Record<string, React.ReactNode> = {
  phone: (
    <>
      <rect x="38" y="14" width="44" height="92" rx="10" />
      <line x1="54" y1="94" x2="66" y2="94" />
    </>
  ),
  wallet: (
    <>
      <rect x="14" y="32" width="92" height="62" rx="12" />
      <path d="M78 52 h28 v22 h-28 a11 11 0 0 1 0 -22 z" />
      <circle cx="80" cy="63" r="3" fill={INK} />
    </>
  ),
  key: (
    <>
      <circle cx="38" cy="60" r="20" />
      <line x1="58" y1="60" x2="104" y2="60" />
      <line x1="88" y1="60" x2="88" y2="76" />
      <line x1="100" y1="60" x2="100" y2="72" />
    </>
  ),
  earbuds: (
    <>
      <circle cx="40" cy="44" r="16" />
      <line x1="44" y1="58" x2="48" y2="98" />
      <circle cx="80" cy="44" r="16" />
      <line x1="76" y1="58" x2="72" y2="98" />
    </>
  ),
  card: (
    <>
      <rect x="14" y="30" width="92" height="60" rx="10" />
      <line x1="14" y1="48" x2="106" y2="48" />
      <line x1="26" y1="74" x2="56" y2="74" />
    </>
  ),
  passport: (
    <>
      <rect x="28" y="12" width="64" height="96" rx="8" />
      <circle cx="60" cy="52" r="16" />
      <line x1="44" y1="88" x2="76" y2="88" />
    </>
  ),
};
const Icon: React.FC<{ id: string; size: number }> = ({ id, size }) => (
  <svg viewBox="0 0 120 120" width={size} height={size} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
    {ICONS[id]}
  </svg>
);

// ---------------------------------------------------------------- scenes
// Hook: six "what fits" tiles pop in on the half-beats; on the drop the bag lands dead centre and the tiles fly into it.
const Hook: React.FC<{ p: BentoProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const drop = 3 * beat;
  const cy = 1010;
  const bag = bagRect(p, p.hook.cut, 330, cy, 700);
  const fly = iv(t, [drop - 0.14, drop + 0.12], [0, 1], Easing.in(Easing.cubic)); // gone before the bag covers the labels
  const gw = 250;
  const gh = 220;
  const cols = [140, 415, 690];
  const rows = [690, 935];
  return (
    <AbsoluteFill>
      <Field tone={p.cuts[p.hook.cut].tone} t={t} />
      <div style={{ position: "absolute", top: 350, left: 0, right: 0, textAlign: "center", fontFamily: grot, fontWeight: 700, fontSize: 150, lineHeight: 1, color: INK }}>
        {p.hook.top}
      </div>
      <div style={{ position: "absolute", top: 510, left: 140, right: 140, textAlign: "center", fontFamily: jak, fontWeight: 800, fontSize: 76, color: INK }}>{p.hook.big}</div>
      {p.hook.items.map((it, k) => {
        const x = cols[k % 3];
        const y = rows[Math.floor(k / 3)];
        const dx = W / 2 - (x + gw / 2);
        const dy = cy - (y + gh / 2);
        return (
          <div key={it.icon} style={{ position: "absolute", inset: 0, transform: `translate(${dx * fly}px, ${dy * fly}px) scale(${1 - 0.8 * fly})`, transformOrigin: `${x + gw / 2}px ${y + gh / 2}px`, opacity: 1 - fly }}>
            <Tile x={x} y={y} w={gw} h={gh} t={t} at={(k * beat) / 2} tone={p.cuts[p.hook.cut].tone}>
              <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
                <Icon id={it.icon} size={104} />
                <div style={{ fontFamily: jak, fontWeight: 600, fontSize: 32, color: INK }}>{it.label}</div>
              </div>
            </Tile>
          </div>
        );
      })}
      {t >= drop ? (
        <Tile x={bag.x - 70} y={bag.y - 70} w={bag.w + 140} h={bag.h + 140} t={t} at={drop} tone={p.cuts[p.hook.cut].tone} style={{ borderRadius: 60 }} />
      ) : null}
      <Bag p={p} cut={p.hook.cut} t={t} h={330} cy={cy} maxW={700} at={drop} />
      <div style={{ position: "absolute", top: 1290, left: 140, right: 140, textAlign: "center", fontFamily: jak, fontWeight: 600, fontSize: 40, color: INK, ...rise(t - drop - 2 * beat) }}>{p.hook.line}</div>
    </AbsoluteFill>
  );
};

const Hero: React.FC<{ p: BentoProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const tone = p.cuts[p.hero.cut].tone;
  return (
    <AbsoluteFill>
      <Field tone={tone} t={t} />
      <div style={{ position: "absolute", top: 360, left: 0, right: 0, textAlign: "center", fontFamily: grot, fontWeight: 700, fontSize: 40, letterSpacing: "0.45em", color: "rgba(27,36,48,.7)", ...rise(t) }}>{p.brand}</div>
      <div style={{ position: "absolute", top: 420, left: 140, right: 140, textAlign: "center", fontFamily: jak, fontWeight: 800, fontSize: 78, lineHeight: 1.05, color: INK, ...rise(t - 0.1) }}>{p.model}</div>
      <Tile x={90} y={640} w={900} h={520} t={t} at={0.05} tone={tone} style={{ borderRadius: 56 }} />
      <Bag p={p} cut={p.hero.cut} t={t} h={400} cy={905} maxW={760} at={0.1} />
      {p.hero.chips.map((c, k) => (
        <Tile key={c.big} x={140 + k * 280} y={1200} w={240} h={170} t={t} at={beat * (1 + k * 0.5)} tone={tone}>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: grot, fontWeight: 700, fontSize: 66, color: INK, lineHeight: 1 }}>{c.big}</div>
            <div style={{ fontFamily: jak, fontWeight: 400, fontSize: 30, color: "rgba(27,36,48,.7)", marginTop: 10 }}>{c.small}</div>
          </div>
        </Tile>
      ))}
    </AbsoluteFill>
  );
};

// Colours: the bag and the field swap every beat; the active swatch tile is outlined.
const Colors: React.FC<{ p: BentoProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const n = p.colors.length;
  const i = Math.max(0, Math.floor(t / beat)) % n;
  const prev = (i + n - 1) % n;
  const local = t - Math.floor(Math.max(0, t) / beat) * beat;
  const k = t < beat ? 1 : iv(local, [0, 0.12], [0, 1]);
  const c = p.colors[i];
  return (
    <AbsoluteFill>
      <Field tone={p.cuts[p.colors[prev].cut].tone} to={p.cuts[c.cut].tone} k={k} t={t} />
      <Head title={`${n} màu`} sub="Bạn chọn màu nào?" t={t} y={370} size={96} />
      <div key={i} style={{ position: "absolute", inset: 0 }}>
        <Bag p={p} cut={c.cut} t={local + (t < beat ? 0 : 0.2)} h={430} cy={900} maxW={780} />
      </div>
      {p.colors.map((col, j) => {
        const on = j === i;
        const x = j === 0 ? 160 : 560;
        return (
          <Tile key={col.label} x={x} y={1230} w={360} h={130} t={t} at={0.1 + j * 0.1} fill={on ? "#ffffff" : "rgba(255,255,255,.55)"} style={{ border: on ? `4px solid ${INK}` : "2px solid rgba(255,255,255,.9)" }}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 20 }}>
              <div style={{ width: 54, height: 54, borderRadius: 27, background: col.hex, boxShadow: "inset 0 0 0 2px rgba(27,36,48,.15)" }} />
              <div style={{ fontFamily: jak, fontWeight: on ? 800 : 600, fontSize: 40, color: INK }}>{col.label}</div>
            </div>
          </Tile>
        );
      })}
    </AbsoluteFill>
  );
};

const Feature: React.FC<{ p: BentoProps; f: Feat; lead: number; beat: number }> = ({ p, f, lead, beat }) => {
  const t = useT(lead);
  const tone = p.cuts[f.cut].tone;
  let body: React.ReactNode = null;
  let bagH = 400;
  let bagCy = 900;
  let squash = 0;
  if (f.kind === "weight") {
    const n = Math.round(iv(t, [0.25, 1.0], [0, f.big], Easing.out(Easing.cubic)));
    body = (
      <>
        <Tile x={140} y={1180} w={380} h={240} t={t} at={0.2} tone={tone}>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "baseline", justifyContent: "center", paddingTop: 50 }}>
            <span style={{ fontFamily: grot, fontWeight: 700, fontSize: 150, lineHeight: 1, color: INK }}>{n}</span>
            <span style={{ fontFamily: grot, fontWeight: 700, fontSize: 64, color: INK, marginLeft: 10 }}>{f.unit}</span>
          </div>
        </Tile>
        <Tile x={560} y={1180} w={380} h={240} t={t} at={0.2 + beat / 2} tone={tone}>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
            <div style={{ fontFamily: jak, fontWeight: 400, fontSize: 32, color: "rgba(27,36,48,.7)" }}>{f.dimsLabel}</div>
            <div style={{ fontFamily: grot, fontWeight: 700, fontSize: 46, color: INK, textAlign: "center", lineHeight: 1.15, whiteSpace: "pre-line" }}>{f.dims}</div>
          </div>
        </Tile>
      </>
    );
  } else if (f.kind === "open") {
    bagH = 560;
    bagCy = 930;
    const r = bagRect(p, f.cut, bagH, bagCy);
    body = (
      <>
        {f.callouts.map((c, k) => {
          const at = 0.2 + k * (beat / 2) + 0.15;
          const ax = r.x + c.at[0] * r.w;
          const ay = r.y + c.at[1] * r.h;
          const bw = 330;
          const bh = 96;
          const bx = c.box[0];
          const by = c.box[1];
          const ex = ax < bx ? bx : ax > bx + bw ? bx + bw : ax;
          const ey = by + bh / 2;
          const d = iv(t, [at, at + 0.25], [0, 1]);
          return (
            <React.Fragment key={c.label}>
              <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: t >= at ? 1 : 0 }}>
                <line x1={ex} y1={ey} x2={ex + (ax - ex) * d} y2={ey + (ay - ey) * d} stroke={INK} strokeWidth={4} strokeLinecap="round" />
                <circle cx={ax} cy={ay} r={14 * d} fill="#fff" stroke={INK} strokeWidth={5} />
              </svg>
              <Tile x={bx} y={by} w={bw} h={bh} t={t} at={at} fill="#ffffff" style={{ borderRadius: 30 }}>
                <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: jak, fontWeight: 700, fontSize: 34, color: INK }}>{c.label}</div>
              </Tile>
            </React.Fragment>
          );
        })}
      </>
    );
  } else if (f.kind === "magnet") {
    const snap = beat;
    const r = bagRect(p, f.cut, bagH, bagCy);
    const fy = r.y + f.flapY * r.h;
    const u = (t - snap) / 0.5;
    squash = t > snap && t < snap + 0.3 ? Math.sin(((t - snap) / 0.3) * Math.PI) : 0;
    const m = iv(t, [snap - 0.35, snap], [0, 1], Easing.in(Easing.cubic));
    body = (
      <>
        {u > 0 && u < 1 ? <div style={{ position: "absolute", left: W / 2 - 160, top: fy - 160, width: 320, height: 320, borderRadius: "50%", border: `6px solid ${TONES[tone].accent}`, transform: `scale(${0.4 + u})`, opacity: 1 - u }} /> : null}
        <Tile x={W / 2 - 100} y={1210} w={200} h={200} t={t} at={0.25} tone={tone}>
          <svg viewBox="0 0 120 120" width={200} height={200} style={{ position: "absolute", inset: 0 }}>
            {/* horseshoe magnet, poles up, lifting toward the flap on the snap */}
            <g transform={`translate(0 ${10 * (1 - m)})`}>
              <path d="M36 30 v30 a24 24 0 0 0 48 0 v-30" fill="none" stroke={INK} strokeWidth={16} />
              <rect x="28" y="22" width="16" height="16" fill={TONES[tone].accent} />
              <rect x="76" y="22" width="16" height="16" fill={TONES[tone].accent} />
            </g>
            {m >= 1 && u < 0.7
              ? [0, 1].map((j) => <path key={j} d={`M${30 - j * 8} ${16 - j * 8} Q60 ${-6 - j * 14} ${90 + j * 8} ${16 - j * 8}`} fill="none" stroke={TONES[tone].accent} strokeWidth={4} opacity={(1 - u / 0.7) * (1 - j * 0.3)} />)
              : null}
          </svg>
        </Tile>
      </>
    );
  } else if (f.kind === "fabric") {
    const r = bagRect(p, f.cut, bagH, bagCy);
    body = (
      <>
        {/* droplets fall, bead on the top edge and roll off the sides: the fabric sheds water */}
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: 12 }, (_, k) => {
            const x0 = r.x + r.w * (0.32 + 0.36 * ((k * 0.37) % 1));
            const t0 = 0.05 + k * 0.09;
            const u = t - t0;
            if (u < 0) return null;
            const land = r.y + r.h * 0.3; // the flap top, below the strap
            const top = r.y - 90; // start just under the title block, never over the words
            const yFall = top + u * 1400;
            const y = Math.min(yFall, land);
            const roll = Math.max(0, u - (land - top) / 1400);
            const side = x0 < W / 2 ? -1 : 1;
            const x = x0 + side * roll * 380;
            const yy = y + roll * roll * 900;
            const op = Math.min(iv(u, [0, 0.08], [0, 1]), iv(roll, [0.3, 0.6], [1, 0]));
            return (
              <g key={k} opacity={op}>
                <ellipse cx={x + 3} cy={yy + 6} rx={15} ry={20} fill="rgba(27,36,48,.14)" />
                <ellipse cx={x} cy={yy} rx={15} ry={20} fill="rgba(255,255,255,.22)" stroke="rgba(255,255,255,.95)" strokeWidth={2.5} />
                <ellipse cx={x - 4} cy={yy - 7} rx={4} ry={6} fill="#fff" />
                <path d={`M${x - 9} ${yy + 8} q9 8 18 0`} fill="none" stroke="rgba(255,255,255,.8)" strokeWidth={2} />
              </g>
            );
          })}
        </svg>
        {f.chips.map((c, k) => (
          <Tile key={c} x={140 + k * 280} y={1230} w={240} h={120} t={t} at={0.3 + k * (beat / 2)} tone={tone}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: jak, fontWeight: 700, fontSize: 36, color: INK }}>{c}</div>
          </Tile>
        ))}
      </>
    );
  }
  return (
    <AbsoluteFill>
      <Field tone={tone} t={t} />
      <Head title={f.title} sub={f.sub} t={t} />
      <Bag p={p} cut={f.cut} t={t} h={bagH} cy={bagCy} squash={squash} />
      {body}
    </AbsoluteFill>
  );
};

// Wear modes: the real bag dead centre (no model photos), swapping colour half-way; the active mode tile lights up.
const Figure: React.FC<{ mode: "cross" | "waist"; on: boolean }> = ({ mode, on }) => (
  <svg viewBox="0 0 120 160" width={96} height={128} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={on ? 1 : 0.55}>
    <circle cx="60" cy="24" r="14" />
    <path d="M36 56 q24 -16 48 0 v54 h-48 z" />
    <line x1="44" y1="110" x2="44" y2="150" />
    <line x1="76" y1="110" x2="76" y2="150" />
    {mode === "cross" ? <line x1="80" y1="50" x2="42" y2="100" stroke={on ? "#e0ad4c" : INK} strokeWidth={8} /> : <line x1="32" y1="98" x2="88" y2="98" stroke={on ? "#6f9bb0" : INK} strokeWidth={8} />}
    {mode === "cross" ? <rect x="34" y="92" width="22" height="14" rx="4" fill={on ? "#e0ad4c" : INK} stroke="none" /> : <rect x="49" y="91" width="22" height="14" rx="4" fill={on ? "#6f9bb0" : INK} stroke="none" />}
  </svg>
);
const Life: React.FC<{ p: BentoProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const half = 3 * beat;
  const i = t < half ? 0 : 1;
  const m = p.life.modes[i];
  const local = t - i * half;
  return (
    <AbsoluteFill>
      <Field tone={p.cuts[p.life.modes[0].cut].tone} to={p.cuts[p.life.modes[1].cut].tone} k={i ? iv(local, [0, 0.15], [0, 1]) : 0} t={t} />
      <Head title={p.life.title} sub={p.life.sub} t={t} />
      <div key={i} style={{ position: "absolute", inset: 0 }}>
        <Bag p={p} cut={m.cut} t={local + (i ? 0.2 : 0)} h={400} cy={880} maxW={760} />
      </div>
      {p.life.modes.map((md, j) => {
        const on = j === i;
        return (
          <Tile key={md.label} x={j === 0 ? 140 : 560} y={1160} w={380} h={230} t={t} at={0.15 + j * 0.15} fill={on ? "#ffffff" : "rgba(255,255,255,.55)"} style={{ border: on ? `4px solid ${INK}` : "2px solid rgba(255,255,255,.9)" }}>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 18 }}>
              <Figure mode={md.icon} on={on} />
              <div style={{ fontFamily: jak, fontWeight: on ? 800 : 600, fontSize: 40, color: INK }}>{md.label}</div>
            </div>
          </Tile>
        );
      })}
    </AbsoluteFill>
  );
};

const Price: React.FC<{ p: BentoProps; lead: number; beat: number; cut: string }> = ({ p, lead, beat, cut }) => {
  const t = useT(lead);
  const tone = p.cuts[cut].tone;
  const tStrike = 2.5 * beat;
  const tCode = 3 * beat;
  const tNew = 4 * beat;
  const strike = iv(t, [tStrike, tStrike + 0.3], [0, 1], Easing.out(Easing.cubic));
  const nw = sp(t - tNew, 11, 0.7);
  return (
    <AbsoluteFill>
      <Field tone={tone} t={t} />
      <Bag p={p} cut={cut} t={t} h={290} cy={620} maxW={560} />
      <Tile x={140} y={840} w={800} h={170} t={t} at={0.1} tone={tone}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px" }}>
          <span style={{ fontFamily: jak, fontWeight: 600, fontSize: 36, color: "rgba(27,36,48,.7)" }}>Giá</span>
          <span style={{ position: "relative", fontFamily: jak, fontWeight: 800, fontSize: 88, color: strike > 0.5 ? "rgba(27,36,48,.45)" : INK }}>
            {vnd(p.price)}
            <span style={{ position: "absolute", left: -8, right: -8, top: "64%", height: 6, background: "rgba(27,36,48,.65)", transform: `scaleX(${strike})`, transformOrigin: "0 50%", borderRadius: 5 }} />
          </span>
        </div>
      </Tile>
      <Tile x={140} y={1035} w={800} h={130} t={t} at={tCode} fill="#ffffff" style={{ border: `4px dashed ${INK}` }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
          <span style={{ fontFamily: jak, fontWeight: 600, fontSize: 34, color: "rgba(27,36,48,.75)" }}>Mã</span>
          <span style={{ fontFamily: grot, fontWeight: 700, fontSize: 64, color: INK, letterSpacing: "0.03em" }}>{p.voucher.code}</span>
          <span style={{ fontFamily: grot, fontWeight: 700, fontSize: 52, color: TONES[tone].accent }}>−{Math.round(p.voucher.off / 1000)}K</span>
        </div>
      </Tile>
      <Tile x={140} y={1180} w={800} h={190} t={t} at={tNew} fill={INK} style={{ transform: `scale(${0.9 + 0.1 * nw})` }}>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 44px" }}>
          <span style={{ fontFamily: jak, fontWeight: 700, fontSize: 36, color: "rgba(255,255,255,.8)", whiteSpace: "nowrap" }}>Chỉ còn</span>
          <span style={{ fontFamily: grot, fontWeight: 700, fontSize: 104, color: "#fff", whiteSpace: "nowrap" }}>{vnd(p.price - p.voucher.off)}</span>
        </div>
      </Tile>
      <div style={{ position: "absolute", top: 1384, left: 140, right: 140, textAlign: "center", fontFamily: jak, fontWeight: 400, fontSize: 31, color: "rgba(27,36,48,.75)", ...rise(t - tNew - 0.2) }}>{p.voucher.note}</div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ p: BentoProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const n = p.colors.length;
  const i = Math.min(n - 1, Math.floor(Math.max(0, t) / (3 * beat))); // first colour, then the second for the hold
  const c = p.colors[i];
  const local = t - i * 3 * beat;
  return (
    <AbsoluteFill>
      <Field tone={p.cuts[p.colors[0].cut].tone} to={p.cuts[c.cut].tone} k={i > 0 ? iv(local, [0, 0.2], [0, 1]) : 0} t={t} />
      <div style={{ position: "absolute", top: 360, left: 0, right: 0, textAlign: "center", fontFamily: grot, fontWeight: 700, fontSize: 40, letterSpacing: "0.45em", color: "rgba(27,36,48,.7)", ...rise(t) }}>{p.brand} · {p.size}</div>
      <div style={{ position: "absolute", top: 420, left: 140, right: 140, textAlign: "center", fontFamily: jak, fontWeight: 800, fontSize: 78, lineHeight: 1.08, color: INK, ...rise(t - 0.1) }}>
        {p.model}
      </div>
      <div key={i} style={{ position: "absolute", inset: 0 }}>
        <Bag p={p} cut={c.cut} t={local + (i > 0 ? 0.2 : 0)} h={360} cy={850} maxW={720} />
      </div>
      <Tile x={140} y={1090} w={800} h={120} t={t} at={0.3} fill="#ffffff">
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: jak, fontWeight: 700, fontSize: 38, color: INK }}>
          {vnd(p.price - p.voucher.off)} với mã {p.voucher.code}
        </div>
      </Tile>
      <div style={{ position: "absolute", top: 1236, left: 140, right: 140, textAlign: "center", fontFamily: jak, fontWeight: 400, fontSize: 30, lineHeight: 1.35, color: "rgba(27,36,48,.75)", whiteSpace: "pre-line", ...rise(t - 0.5) }}>{`${p.perks.slice(0, 2).join(" · ")}\n${p.perks.slice(2).join(" · ")}`}</div>
      <div style={{ position: "absolute", top: 1318, left: 140, right: 140, textAlign: "center", fontFamily: grot, fontWeight: 700, fontSize: 96, lineHeight: 1, color: INK, ...rise(t - beat) }}>{p.site}</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sound: one sample per role, peaks on the event
const SFX = (p: BentoProps, scenes: Scene[], start: Record<string, number>, beat: number): Hit[] => {
  const k = p.sfxKit;
  const h = (role: keyof BentoProps["sfxKit"], at: number, extra: Partial<Hit> = {}): Hit => ({ ...k[role], at, ...extra });
  const out: Hit[] = [];
  p.hook.items.forEach((_, i) => out.push(h("pop", (i * beat) / 2)));
  out.push(h("drop", 3 * beat));
  scenes.forEach((s, i) => {
    if (i < scenes.length - 1 && s.tr === "bento") out.push(h("sweep", start[s.id] + s.len));
  });
  p.hero.chips.forEach((_, i) => out.push(h("pop", start.hero + beat * (1 + i * 0.5))));
  p.features.forEach((f, i) => {
    const st = start[`feat${i}`];
    if (f.kind === "open") f.callouts.forEach((_, j) => out.push(h("click", st + 0.35 + j * (beat / 2))));
    if (f.kind === "magnet") out.push(h("snap", st + beat));
  });
  p.life.modes.forEach((_, i) => out.push(h("pop", start.life + i * 3 * beat)));
  out.push(h("click", start.price + 2.5 * beat), h("pop", start.price + 3 * beat), h("ding", start.price + 4 * beat), h("logo", start.cta + beat));
  return out;
};

export const Bento: React.FC<BentoProps> = (p) => {
  const { scenes, start, beat } = timeline(p);
  const priceCut = p.features.find((f) => f.kind === "weight")?.cut ?? p.colors[0].cut;
  return (
    <AbsoluteFill style={{ background: TONES.cream.a }}>
      <Scenes
        bg={TONES.cream.b}
        scenes={scenes}
        render={(id, lead) => {
          if (id === "hook") return <Hook p={p} lead={lead} beat={beat} />;
          if (id === "hero") return <Hero p={p} lead={lead} beat={beat} />;
          if (id === "colors") return <Colors p={p} lead={lead} beat={beat} />;
          if (id.startsWith("feat")) return <Feature p={p} f={p.features[Number(id.slice(4))]} lead={lead} beat={beat} />;
          if (id === "life") return <Life p={p} lead={lead} beat={beat} />;
          if (id === "price") return <Price p={p} lead={lead} beat={beat} cut={priceCut} />;
          return <Cta p={p} lead={lead} beat={beat} />;
        }}
      />
      <Shell p={{ ...p, duck: [3 * beat, start.price + 4 * beat] }} sfx={SFX(p, scenes, start, beat)} />
    </AbsoluteFill>
  );
};
