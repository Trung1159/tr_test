import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, spring, staticFile } from "remotion";
import { Graded, TRANSITIONS, iv } from "../stylelab/fx";
import { loadGFont } from "../stylelab/gfonts";
import { PROMO_FPS, PROMO_SECONDS, Scenes, Shell, useT, vnd, type BaseProps, type CSS, type Hit, type Scene } from "./kit";

// "Cabin" promo: everything is seen through an aeroplane window. A light cabin wall, a big porthole with
// real footage, the product dead centre in front of it. Feature names are yellow airport wayfinding signs with
// a pictogram; the window shade snaps open on the drop. Feature scenes borrow the trip: an x-ray scanner for
// the laptop compartment, carry-on dimension lines, a check-in scale, a baggage belt for the colours and an
// LED readout for the price.
const head = loadGFont("barlow_condensed").family;
const body = loadGFont("public_sans").family;
const W = 1080;
const H = 1920;
const YEL = "#ffd21f";
const INK = "#17191c";
const WALL = "#e8eaed";
const GRADE = "fuji_400h";
// the porthole
const PW = 720;
const PH = 830; // ends at y 1070: text below it stays inside the phone safe zone (y 210..1440)
const PX = (W - PW) / 2;
const PY = 240;

type Cut = { file: string; aspect: number };
type Media = { video?: string; photo?: string; from?: number; focusY?: number; focusX?: number; grade?: string };
type Feat = {
  kind: "screen" | "open" | "xray" | "dims" | "ripstop" | "scale";
  cut?: string;
  photo?: string;
  window?: Media;
  dims?: string[];
  weight?: number;
  icon: Icon;
  title: string;
  sub: string;
  len: number; // beats
  tr: string;
};
export type CabinProps = BaseProps & {
  brand: string;
  model: string;
  size: string;
  cuts: Record<string, Cut>;
  colors: { name: string; hex: string; cut: string }[];
  hook: { big: string; sign: string; cut: string };
  features: Feat[];
  life: { img: string; label: string; focusY?: number; focusX?: number }[];
  voucher: { code: string; off: number; note: string };
  perks: string[];
  site: string;
};

const timeline = (p: CabinProps) => {
  const beat = 60 / p.music.bpm;
  const s: Scene[] = [
    { id: "hook", len: 6 * beat, tr: "shade" },
    { id: "title", len: 4 * beat, tr: "iris_rounded" },
    { id: "colors", len: 6 * beat, tr: "clamshell" },
    ...p.features.map((f, i) => ({ id: `feat${i}`, len: f.len * beat, tr: f.tr })),
    { id: "life", len: 6 * beat, tr: "clamshell" },
    { id: "price", len: 8 * beat, tr: "shade" },
  ];
  s.push({ id: "cta", len: (p.seconds ?? PROMO_SECONDS) - s.reduce((a, x) => a + x.len, 0), tr: "cut" });
  const start: Record<string, number> = {};
  s.reduce((a, x) => ((start[x.id] = a), a + x.len), 0);
  return { scenes: s, start, beat };
};

const ease = Easing.bezier(0.65, 0, 0.3, 1);
const sp = (t: number, damping = 13, mass = 0.7) => spring({ frame: Math.max(0, t * PROMO_FPS), fps: PROMO_FPS, config: { damping, mass } });
const rise = (t: number, d = 0.35): CSS => ({
  opacity: iv(t, [0, d * 0.6], [0, 1]),
  transform: `translateY(${iv(t, [0, d], [22, 0], Easing.out(Easing.cubic))}px)`,
});

// ---------------------------------------------------------------- transitions
// A window shade: a ribbed cabin-plastic panel slides down over the frame, then up off the next scene.
const ShadePanel: React.FC<{ y: number; h?: number }> = ({ y, h = H }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: y - h, height: h, background: "linear-gradient(180deg,#f4f5f7,#dfe2e6)", boxShadow: "0 14px 30px rgba(0,0,0,.25)" }}>
    {Array.from({ length: 14 }, (_, k) => (
      <div key={k} style={{ position: "absolute", left: 0, right: 0, bottom: 60 + k * 120, height: 2, background: "rgba(0,0,0,.06)" }} />
    ))}
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 46, background: "linear-gradient(180deg,#cfd3d8,#b9bec5)" }} />
    <div style={{ position: "absolute", left: "50%", bottom: 12, width: 180, height: 16, marginLeft: -90, borderRadius: 8, background: "#9aa0a8" }} />
  </div>
);
TRANSITIONS.shade = (p) => {
  const down = ease(Math.min(1, p * 2));
  const up = ease(Math.max(0, p * 2 - 1));
  const y = p < 0.5 ? down * H : (1 - up) * H;
  return { b: { opacity: p < 0.5 ? 0 : 1 }, over: <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none", zIndex: 50 }}><ShadePanel y={y} /></div> };
};
// Clamshell: the next scene opens toward the viewer like the bag's lid, hinged at the bottom.
TRANSITIONS.clamshell = (p) => {
  const k = ease(p);
  return {
    a: { filter: `brightness(${1 - 0.5 * k})` },
    b: { transform: `perspective(1600px) rotateX(${(1 - k) * 100}deg)`, transformOrigin: "50% 100%" },
  };
};

// ---------------------------------------------------------------- pieces
type Icon = "bag" | "open" | "laptop" | "plane" | "drop" | "strap" | "weight" | "tag";
const Pict: React.FC<{ icon: Icon; s: number }> = ({ icon, s }) => {
  const c = { fill: "none", stroke: "#fff", strokeWidth: 7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const shapes: Record<Icon, React.ReactNode> = {
    bag: (
      <>
        <rect x={26} y={28} width={48} height={58} rx={10} {...c} />
        <path d="M38 28 v-8 h24 v8 M36 52 h28" {...c} />
      </>
    ),
    open: <path d="M20 78 h60 M50 78 V30 M50 78 A28 28 0 0 0 22 50 M50 78 A28 28 0 0 1 78 50" {...c} />,
    laptop: <path d="M26 30 h48 v34 h-48 z M16 72 h68" {...c} />,
    plane: <path d="M50 14 v72 M50 40 l-34 18 M50 40 l34 18 M50 78 l-14 8 M50 78 l14 8" {...c} />,
    drop: <path d="M50 16 C 36 38 28 50 28 62 a22 22 0 0 0 44 0 C 72 50 64 38 50 16 z" {...c} />,
    strap: <path d="M32 18 C 24 50 30 72 38 86 M68 18 C 76 50 70 72 62 86 M34 46 h32" {...c} />,
    weight: <path d="M30 40 h40 l8 44 h-56 z M42 40 a8 8 0 0 1 16 0" {...c} />,
    tag: <path d="M22 26 h34 l24 24 l-30 30 l-28 -28 z M38 40 a3 3 0 1 0 0.1 0" {...c} />,
  };
  return (
    <svg width={s} height={s} viewBox="0 0 100 100">
      {shapes[icon]}
    </svg>
  );
};

// Yellow wayfinding sign: a black pictogram tile and the label; it flips down from its top edge.
const Sign: React.FC<{ icon: Icon; text: string; t: number; y: number; size?: number }> = ({ icon, text, t, y, size = 72 }) => {
  const s = sp(t, 12, 0.6);
  return (
    <div style={{ position: "absolute", top: y * H, left: 0, right: 0, display: "flex", justifyContent: "center", perspective: 1000 }}>
      <div
        style={{
          display: "flex",
          alignItems: "stretch",
          background: YEL,
          borderRadius: 14,
          overflow: "hidden",
          boxShadow: "0 12px 26px rgba(0,0,0,.22)",
          transform: `rotateX(${(1 - s) * -95}deg)`,
          transformOrigin: "50% 0%",
          opacity: t < 0 ? 0 : 1,
          maxWidth: W - 280,
        }}
      >
        <div style={{ background: INK, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 10px" }}>
          <Pict icon={icon} s={size * 1.15} />
        </div>
        <div style={{ fontFamily: head, fontWeight: 800, fontSize: size, lineHeight: 1, color: INK, padding: `${size * 0.22}px ${size * 0.42}px ${size * 0.18}px`, textTransform: "uppercase", whiteSpace: "nowrap" }}>
          {text}
        </div>
      </div>
    </div>
  );
};

const Line: React.FC<{ text: string; t: number; y: number; size?: number; color?: string; weight?: number; font?: string; spacing?: string }> = ({
  text,
  t,
  y,
  size = 40,
  color = INK,
  weight = 400,
  font = body,
  spacing,
}) => (
  <div style={{ position: "absolute", top: y * H, left: 140, right: 140, textAlign: "center", fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.2, color, letterSpacing: spacing, ...rise(t) }}>
    {text}
  </div>
);

const MediaFill: React.FC<{ p: CabinProps; m: Media; t: number }> = ({ p, m, t }) => (
  <Graded id={m.grade ?? GRADE}>
    {m.video ? (
      <OffthreadVideo
        src={staticFile(`${p.dir}/${m.video}`)}
        muted
        trimBefore={Math.round((m.from ?? 0) * PROMO_FPS)}
        style={{ width: "100%", height: "100%", objectFit: "cover", scale: String(1.04 + 0.02 * Math.max(0, t)) }}
      />
    ) : (
      <Img
        src={staticFile(`${p.dir}/${m.photo}`)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${(m.focusX ?? 0.5) * 100}% ${(m.focusY ?? 0.5) * 100}%`, scale: String(1.04 + 0.03 * Math.max(0, t)) }}
      />
    )}
  </Graded>
);

// Cabin wall with the porthole; `shade` 0 = open, 1 = closed.
const Cabin: React.FC<{ p: CabinProps; m?: Media; t: number; shade?: number; dim?: number; children?: React.ReactNode }> = ({ p, m, t, shade = 0, dim = 0, children }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, #f3f4f6, ${WALL} 55%, #d9dce0)` }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: PY + PH + 150, height: 3, background: "rgba(0,0,0,.06)" }} />
    {/* bezel */}
    <div
      style={{
        position: "absolute",
        left: PX - 38,
        top: PY - 38,
        width: PW + 76,
        height: PH + 76,
        borderRadius: (PW + 76) / 2,
        background: "linear-gradient(180deg,#fbfbfc,#d3d7dc)",
        boxShadow: "0 18px 40px rgba(0,0,0,.12), inset 0 4px 10px rgba(255,255,255,.9)",
      }}
    />
    <div style={{ position: "absolute", left: PX, top: PY, width: PW, height: PH, borderRadius: PW / 2, overflow: "hidden", background: "#9fb4c8", boxShadow: "inset 0 10px 30px rgba(0,0,0,.35)" }}>
      {m ? <MediaFill p={p} m={m} t={t} /> : null}
      {dim ? <AbsoluteFill style={{ background: `rgba(16,18,22,${dim})` }} /> : null}
      <AbsoluteFill style={{ background: "linear-gradient(120deg, rgba(255,255,255,.22), transparent 35%, transparent 70%, rgba(255,255,255,.08))" }} />
      {shade > 0 ? <ShadePanel y={shade * PH} h={PH} /> : null}
      <AbsoluteFill style={{ borderRadius: PW / 2, boxShadow: "inset 0 0 0 10px rgba(0,0,0,.08), inset 0 18px 40px rgba(0,0,0,.35)" }} />
    </div>
    {children}
  </AbsoluteFill>
);

const box = (p: CabinProps, cut: string, h: number, cx = 0.5, cy = 0.38) => {
  const ph = h * H;
  const pw = ph * p.cuts[cut].aspect;
  return { x: cx * W - pw / 2, y: cy * H - ph / 2, w: pw, h: ph };
};

// The product: dropped in from above, it lands with a small squash and settles; a floor shadow.
const Bag: React.FC<{ p: CabinProps; cut: string; t: number; h: number; cx?: number; cy?: number; drop?: boolean; style?: CSS; filter?: string }> = ({
  p,
  cut,
  t,
  h,
  cx = 0.5,
  cy = 0.38,
  drop = true,
  style,
  filter,
}) => {
  const b = box(p, cut, h, cx, cy);
  const s = drop ? sp(t, 11, 0.8) : 1;
  const land = drop ? Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - 0.18) / 0.22)) * Math.PI)) : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: b.x,
        top: b.y,
        width: b.w,
        height: b.h,
        transform: `translateY(${(1 - s) * -420}px) scale(${1 + 0.04 * land}, ${1 - 0.05 * land})`,
        transformOrigin: "50% 100%",
        opacity: t < 0 && drop ? 0 : 1,
        ...style,
      }}
    >
      <div style={{ position: "absolute", left: "8%", right: "8%", bottom: -b.h * 0.035, height: b.h * 0.07, borderRadius: "50%", background: "rgba(0,0,0,.32)", filter: "blur(16px)", opacity: s }} />
      <Img src={staticFile(`${p.dir}/${p.cuts[cut].file}`)} style={{ position: "absolute", inset: 0, width: b.w, height: b.h, filter: filter ?? "drop-shadow(0 20px 26px rgba(0,0,0,.28))" }} />
    </div>
  );
};

// In-flight screen: a photo inside a dark rounded bezel.
const Screen: React.FC<{ p: CabinProps; img: string; t: number; cy: number; w?: number; aspect: number }> = ({ p, img, t, cy, w = 820, aspect }) => {
  const s = sp(t, 14, 0.7);
  const h = w / aspect;
  return (
    <div
      style={{
        position: "absolute",
        left: (W - w) / 2 - 18,
        top: cy * H - h / 2 - 18,
        width: w + 36,
        height: h + 36,
        borderRadius: 30,
        background: "#111316",
        boxShadow: "0 30px 60px rgba(0,0,0,.35)",
        padding: 18,
        transform: `scale(${0.85 + 0.15 * s})`,
        opacity: Math.min(1, s * 2),
      }}
    >
      <div style={{ width: w, height: h, borderRadius: 14, overflow: "hidden", position: "relative" }}>
        <Graded id={GRADE}>
          <Img src={staticFile(`${p.dir}/${img}`)} style={{ width: w, height: h, objectFit: "cover", scale: String(1.02 + 0.03 * Math.max(0, t)) }} />
        </Graded>
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: 5, width: 8, height: 8, marginLeft: -4, borderRadius: 4, background: "#3ad06a" }} />
    </div>
  );
};

// 7-segment LED characters (digits, '.', '-', ' ').
const SEG: Record<string, string> = { "0": "abcdef", "1": "bc", "2": "abged", "3": "abgcd", "4": "fgbc", "5": "afgcd", "6": "afgedc", "7": "abc", "8": "abcdefg", "9": "abcdfg", "-": "g", " ": "" };
const Led: React.FC<{ text: string; h: number; color?: string }> = ({ text, h, color = "#ffb21a" }) => {
  const w = h * 0.52;
  const th = h * 0.12;
  const gap = h * 0.16;
  const seg = (k: string): [number, number, number, number] => {
    const m = (h - th) / 2;
    return ({ a: [th / 2, 0, w - th, th], g: [th / 2, m, w - th, th], d: [th / 2, h - th, w - th, th], f: [0, th / 2, th, m], b: [w - th, th / 2, th, m], e: [0, m + th / 2, th, m], c: [w - th, m + th / 2, th, m] } as Record<string, [number, number, number, number]>)[k];
  };
  let x = 0;
  const parts: React.ReactNode[] = [];
  Array.from(text).forEach((ch, i) => {
    if (ch === "." || ch === ",") {
      parts.push(<rect key={i} x={x - gap * 0.3} y={h - th} width={th} height={th} rx={th / 3} fill={color} />);
      x += th * 0.9;
      return;
    }
    const on = SEG[ch] ?? "";
    const one = ch === "1"; // a narrow cell, as on real displays, so "111" doesn't read as spaced out
    const ox = one ? -(w - th) : 0;
    "abcdefg".split("").forEach((k) => {
      const [sx, sy, sw, sh] = seg(k);
      if (one && !on.includes(k)) return;
      parts.push(<rect key={`${i}${k}`} x={x + ox + sx} y={sy} width={sw} height={sh} rx={th / 3} fill={color} opacity={on.includes(k) ? 1 : 0.07} />);
    });
    x += (one ? th : w) + gap;
  });
  return (
    <svg width={x} height={h} style={{ overflow: "visible", filter: `drop-shadow(0 0 ${h * 0.12}px ${color})` }}>
      {parts}
    </svg>
  );
};
const dots = (n: number) => n.toLocaleString("de-DE");

// ---------------------------------------------------------------- scenes
const Hook: React.FC<{ p: CabinProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const tUp = 2 * beat; // the drop
  const shade = 1 - ease(iv(t, [tUp, tUp + 0.22], [0, 1]));
  const kick = t > tUp && t < tUp + 0.3 ? Math.sin(((t - tUp) / 0.3) * Math.PI) * 8 : 0;
  return (
    <AbsoluteFill style={{ transform: `translateY(${kick}px)` }}>
      <Cabin p={p} m={{ video: "bg_27989.mp4", from: 2.6, grade: "sunrise_gold" }} t={t} shade={shade} />
      <Bag p={p} cut={p.hook.cut} t={t - tUp} h={0.3} cy={0.38} />
      <div style={{ position: "absolute", top: H * 0.575, left: 0, right: 0, textAlign: "center", fontFamily: head, fontWeight: 800, fontSize: 190, lineHeight: 1, color: INK, transform: `scale(${1 + 0.25 * Math.max(0, 1 - sp(t, 10, 0.5))})`, opacity: Math.min(1, t * 8) }}>
        {p.hook.big}
      </div>
      <Sign icon="tag" text={p.hook.sign} t={t - 0.3} y={0.68} size={74} />
    </AbsoluteFill>
  );
};

const Title: React.FC<{ p: CabinProps; lead: number }> = ({ p, lead }) => {
  const t = useT(lead);
  return (
    <Cabin p={p} m={{ video: "bg_21583.mp4", from: 1 }} t={t}>
      <Bag p={p} cut="black" t={t} h={0.3} cy={0.38} />
      <Line text={p.brand} t={t - 0.1} y={0.56} size={44} weight={800} spacing="0.4em" />
      <div style={{ position: "absolute", top: H * 0.588, left: 0, right: 0, textAlign: "center", fontFamily: head, fontWeight: 800, fontSize: 160, lineHeight: 1, color: INK, ...rise(t - 0.15) }}>
        {p.model}
      </div>
      <Sign icon="bag" text={`Balo du lịch ${p.size}`} t={t - 0.45} y={0.685} size={62} />
    </Cabin>
  );
};

// Baggage belt: each colour rides in, stops dead centre for two beats, rides out.
const Colors: React.FC<{ p: CabinProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const per = 2 * beat;
  const i = Math.min(p.colors.length - 1, Math.max(0, Math.floor(t / per)));
  const k = t - i * per;
  const inX = (1 - ease(Math.min(1, Math.max(0, k / 0.28)))) * 760;
  const outX = i < p.colors.length - 1 ? -ease(Math.min(1, Math.max(0, (k - per + 0.2) / 0.2))) * 760 : 0;
  const c = p.colors[i];
  const beltY = H * 0.52;
  const run = (t * 520) % 90;
  return (
    <Cabin p={p} m={{ video: "bg_21583.mp4", from: 5 }} t={t}>
      <div style={{ position: "absolute", left: 0, right: 0, top: beltY, height: 70, background: "#2a2d32", boxShadow: "0 -6px 0 #4a4f56, 0 18px 30px rgba(0,0,0,.25)", overflow: "hidden" }}>
        {Array.from({ length: 16 }, (_, j) => (
          <div key={j} style={{ position: "absolute", top: 0, bottom: 0, left: j * 90 - run, width: 4, background: "rgba(255,255,255,.12)" }} />
        ))}
      </div>
      <Bag p={p} cut={c.cut} t={1} h={0.3} cy={0.37} drop={false} style={{ transform: `translateX(${inX + outX}px)` }} />
      <div style={{ position: "absolute", top: H * 0.575, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30 }}>
        {p.colors.map((x, j) => (
          <div key={x.name} style={{ display: "flex", alignItems: "center", gap: 12, opacity: j === i ? 1 : 0.35, transform: `scale(${j === i ? 1.1 : 0.9})` }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, background: x.hex, border: `5px solid ${j === i ? YEL : "#fff"}`, boxShadow: "0 3px 8px rgba(0,0,0,.25)" }} />
            <div style={{ fontFamily: head, fontWeight: 800, fontSize: 58, color: INK, textTransform: "uppercase" }}>{x.name}</div>
          </div>
        ))}
      </div>
      <Sign icon="tag" text={`${p.colors.length} màu · team màu nào?`} t={t - 0.1} y={0.625} size={64} />
      <Line text="Comment màu bạn chọn nhé!" t={t - 0.4} y={0.7} size={40} />
    </Cabin>
  );
};

// ---------------------------------------------------------------- feature extras
const Protractor: React.FC<{ cx: number; cy: number; r: number; k: number }> = ({ cx, cy, r, k }) => {
  const a = Math.PI * k; // from the right (0°) round to the left (180°)
  const x = cx + r * Math.cos(Math.PI - a);
  const y = cy - r * Math.sin(Math.PI - a);
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${x} ${y}`} fill="none" stroke={YEL} strokeWidth={14} strokeLinecap="round" />
      {Array.from({ length: 19 }, (_, j) => {
        const q = (Math.PI * j) / 18;
        const on = j / 18 <= k;
        return (
          <line key={j} x1={cx - (r - 26) * Math.cos(q)} y1={cy - (r - 26) * Math.sin(q)} x2={cx - (r - (j % 9 === 0 ? 70 : 46)) * Math.cos(q)} y2={cy - (r - (j % 9 === 0 ? 70 : 46)) * Math.sin(q)} stroke="#fff" strokeWidth={5} opacity={on ? 0.95 : 0.25} />
        );
      })}
    </svg>
  );
};

// Airport x-ray: the bag rides into the tunnel; inside it the bag shows as an x-ray with the laptop visible.
const Xray: React.FC<{ p: CabinProps; f: Feat; t: number }> = ({ p, f, t }) => {
  const cut = f.cut!;
  const h = 0.3;
  const cy = 0.36;
  const b = box(p, cut, h, 0.5, cy);
  const dx = (1 - ease(Math.min(1, Math.max(0, t / 0.7)))) * -900;
  const L = 150;
  const R = W - 150;
  const top = H * 0.15;
  const bot = H * 0.555;
  const scan = top + ((t * 900) % (bot - top));
  const x0 = b.x + dx;
  const xrayF = "grayscale(1) invert(1) sepia(1) saturate(3.2) hue-rotate(175deg) brightness(1.05) contrast(1.15)";
  const clipIn = `polygon(${L}px ${top}px, ${R}px ${top}px, ${R}px ${bot}px, ${L}px ${bot}px)`;
  return (
    <AbsoluteFill style={{ background: "#0c1015" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #1b2a3a, #0c1015 70%)" }} />
      {/* conveyor */}
      <div style={{ position: "absolute", left: 0, right: 0, top: bot - 10, height: 46, background: "#22262c", borderTop: "4px solid #3b414a" }} />
      {/* outside the tunnel: the bag as it is */}
      <AbsoluteFill style={{ clipPath: `polygon(0 0, ${L}px 0, ${L}px ${H}px, 0 ${H}px)` }}>
        <Bag p={p} cut={cut} t={1} h={h} cy={cy} drop={false} style={{ left: x0 }} />
      </AbsoluteFill>
      {/* inside: x-ray */}
      <AbsoluteFill style={{ clipPath: clipIn }}>
        <AbsoluteFill style={{ background: "#e9f3ff" }} />
        <div style={{ position: "absolute", left: x0, top: b.y, width: b.w, height: b.h }}>
          <Img src={staticFile(`${p.dir}/${p.cuts[cut].file}`)} style={{ position: "absolute", inset: 0, width: b.w, height: b.h, filter: xrayF, opacity: 0.9 }} />
          {/* laptop: metal reads blue-green, clothes orange */}
          <div style={{ position: "absolute", left: b.w * 0.33, top: b.h * 0.16, width: b.w * 0.5, height: b.h * 0.6, borderRadius: 12, background: "rgba(20,110,150,.55)", border: "5px solid rgba(10,70,110,.8)", transform: "skewY(-6deg)" }} />
          <div style={{ position: "absolute", left: b.w * 0.36, top: b.h * 0.2, width: b.w * 0.44, height: b.h * 0.5, borderRadius: 8, border: "3px solid rgba(10,70,110,.55)", transform: "skewY(-6deg)" }} />
          <div style={{ position: "absolute", left: b.w * 0.12, top: b.h * 0.42, width: b.w * 0.18, height: b.h * 0.34, borderRadius: 40, background: "rgba(240,140,50,.45)" }} />
          <div style={{ position: "absolute", left: b.w * 0.42, top: b.h * 0.8, width: b.w * 0.3, height: b.h * 0.08, borderRadius: 20, background: "rgba(240,140,50,.4)" }} />
        </div>
        <div style={{ position: "absolute", left: L, right: W - R, top: scan, height: 6, background: "#6ff", boxShadow: "0 0 30px 10px rgba(110,255,255,.6)" }} />
      </AbsoluteFill>
      {/* tunnel frame and lead curtains */}
      <div style={{ position: "absolute", left: L - 40, width: R - L + 80, top: top - 60, height: bot - top + 70, border: "40px solid #c9ced6", borderBottom: "none", borderRadius: "40px 40px 0 0", boxShadow: "0 20px 50px rgba(0,0,0,.5)" }} />
      <div style={{ position: "absolute", left: L - 30, top: top - 52, fontFamily: head, fontWeight: 800, fontSize: 34, color: INK, letterSpacing: "0.3em" }}>X-RAY · SECURITY CHECK</div>
      <div style={{ position: "absolute", left: L, width: 34, top, height: bot - top - 10, display: "flex", gap: 3, opacity: t < 0.75 ? 1 : 0.0 }}>
        {[0, 1, 2].map((j) => (
          <div key={j} style={{ flex: 1, background: "rgba(40,44,50,.85)", transform: `skewX(${(1 - Math.min(1, t / 0.7)) * 18}deg)`, transformOrigin: "50% 0%" }} />
        ))}
      </div>
      <Sign icon={f.icon} text={f.title} t={t - 0.55} y={0.6} size={64} />
      <Line text={f.sub} t={t - 0.8} y={0.68} color="#eaf2fb" size={40} />
    </AbsoluteFill>
  );
};

const Feature: React.FC<{ p: CabinProps; f: Feat; lead: number; beat: number }> = ({ p, f, lead, beat }) => {
  const t = useT(lead);
  if (f.kind === "xray") return <Xray p={p} f={f} t={t} />;
  const h = f.kind === "open" ? 0.25 : f.kind === "scale" ? 0.26 : 0.3;
  const cy = f.kind === "open" ? 0.41 : f.kind === "scale" ? 0.32 : 0.38;
  const b = f.cut ? box(p, f.cut, h, 0.5, cy) : null;
  const signY = 0.6;
  let extra: React.ReactNode = null;
  if (f.kind === "open" && b) {
    const k = ease(iv(t, [0.25, 0.25 + 3 * beat * 0.55], [0, 1]));
    extra = (
      <>
        <Protractor cx={W / 2} cy={b.y + b.h * 0.92} r={500} k={k} />
        <div style={{ position: "absolute", top: PY + 40, left: 0, right: 0, textAlign: "center", fontFamily: head, fontWeight: 800, fontSize: 200, lineHeight: 1, color: YEL, textShadow: "0 6px 24px rgba(0,0,0,.45)" }}>
          {Math.round(180 * k)}°
        </div>
      </>
    );
  }
  if (f.kind === "dims" && b && f.dims) {
    const d = (j: number) => ease(iv(t, [0.25 + j * beat, 0.25 + j * beat + 0.3], [0, 1]));
    const lab = (txt: string, x: number, y: number, k: number) => (
      <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${k})`, background: INK, color: YEL, fontFamily: head, fontWeight: 800, fontSize: 52, padding: "6px 18px", borderRadius: 10, whiteSpace: "nowrap" }}>{txt}</div>
    );
    const xr = b.x + b.w + 40;
    const yb = b.y + b.h + 40;
    const seg = (x1: number, y1: number, x2: number, y2: number, k: number) => (
      <>
        <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={INK} strokeWidth={5} />
        <circle cx={x1} cy={y1} r={9 * Math.min(1, k * 5)} fill={INK} />
        <circle cx={x1 + (x2 - x1) * k} cy={y1 + (y2 - y1) * k} r={9 * Math.min(1, k * 5)} fill={INK} />
      </>
    );
    extra = (
      <>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {seg(xr, b.y + b.h * 0.02, xr, b.y + b.h * 0.97, d(0))}
          {seg(b.x + b.w * 0.36, yb, b.x + b.w * 0.98, yb - b.h * 0.02, d(1))}
          {seg(b.x - 30, b.y + b.h * 0.86, b.x + b.w * 0.3, yb + 4, d(2))}
        </svg>
        {lab(f.dims[0], xr, b.y + b.h / 2, d(0))}
        {lab(f.dims[1], b.x + b.w * 0.67, yb, d(1))}
        {lab(f.dims[2], b.x + b.w * 0.05, b.y + b.h * 0.98, d(2))}
      </>
    );
  }
  if (f.kind === "ripstop" && b) {
    // the ripstop weave sweeps across the bag, masked to its shape; droplets bead and roll off
    const url = staticFile(`${p.dir}/${p.cuts[f.cut!].file}`);
    const k = iv(t, [0.2, 0.2 + 2 * beat], [-20, 130]);
    extra = (
      <div style={{ position: "absolute", left: b.x, top: b.y, width: b.w, height: b.h, WebkitMaskImage: `url(${url})`, WebkitMaskSize: "100% 100%", maskImage: `url(${url})`, maskSize: "100% 100%" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `repeating-linear-gradient(0deg, rgba(255,210,31,.9) 0 3px, transparent 3px 54px), repeating-linear-gradient(90deg, rgba(255,210,31,.9) 0 3px, transparent 3px 54px), repeating-linear-gradient(0deg, rgba(255,255,255,.35) 0 1px, transparent 1px 9px), repeating-linear-gradient(90deg, rgba(255,255,255,.35) 0 1px, transparent 1px 9px)`,
            WebkitMaskImage: `linear-gradient(110deg, transparent ${k - 25}%, #000 ${k - 10}%, #000 ${k}%, transparent ${k + 8}%)`,
            maskImage: `linear-gradient(110deg, transparent ${k - 25}%, #000 ${k - 10}%, #000 ${k}%, transparent ${k + 8}%)`,
          }}
        />
        {Array.from({ length: 9 }, (_, j) => {
          const t0 = 0.15 + (j % 5) * 0.12;
          const tt = Math.max(0, t - t0);
          const x = ((j * 37) % 80) + 10;
          const y = ((j * 23) % 50) + 10 + tt * tt * 40;
          const r = 14 + (j % 3) * 6;
          return t > t0 ? (
            <div key={j} style={{ position: "absolute", left: `${x}%`, top: `${y}%`, width: r, height: r * 1.15, borderRadius: "50%", background: "radial-gradient(circle at 35% 30%, rgba(255,255,255,.95), rgba(190,225,255,.5) 40%, rgba(80,120,160,.35) 75%)", boxShadow: "0 3px 5px rgba(0,0,0,.25)" }} />
          ) : null;
        })}
      </div>
    );
  }
  if (f.kind === "scale" && b) {
    const tl = 0.42; // the bag has landed
    const v = Math.round((f.weight ?? 0) * ease(iv(t, [tl, tl + 0.8], [0, 1])));
    const done = t > tl + 0.8;
    extra = (
      <>
        <div style={{ position: "absolute", left: W / 2 - 330, width: 660, top: b.y + b.h - 6, height: 36, borderRadius: 10, background: "linear-gradient(180deg,#b9bfc7,#8d949d)", boxShadow: "0 16px 26px rgba(0,0,0,.3)" }} />
        <div style={{ position: "absolute", left: W / 2 - 300, width: 600, top: b.y + b.h + 50, height: 150, borderRadius: 20, background: "#0c0d0f", border: "6px solid #3a3f46", display: "flex", alignItems: "center", justifyContent: "center", gap: 22 }}>
          <Led text={String(v).padStart(4, " ")} h={100} color={done ? YEL : "#ff5a3c"} />
          <div style={{ fontFamily: head, fontWeight: 800, fontSize: 64, color: done ? YEL : "#ff5a3c" }}>g</div>
        </div>
      </>
    );
  }
  return (
    <Cabin p={p} m={f.window} t={t} dim={f.kind === "open" ? 0.35 : f.kind === "screen" ? 0.15 : 0}>
      {f.kind === "screen" ? (
        <Screen p={p} img={f.photo!} t={t} cy={0.36} aspect={f.photo === "photo_strap.jpg" ? 460 / 300 : 900 / 600} />
      ) : f.kind === "scale" ? (
        <Bag p={p} cut={f.cut!} t={t} h={h} cy={cy} />
      ) : (
        <Bag p={p} cut={f.cut!} t={f.kind === "ripstop" ? 1 : t} h={h} cy={cy} drop={f.kind !== "ripstop"} />
      )}
      {extra}
      <Sign icon={f.icon} text={f.title} t={t - 0.05} y={signY} size={f.title.length > 18 ? 58 : 66} />
      <Line text={f.sub} t={t - 0.3} y={signY + 0.08} size={40} />
    </Cabin>
  );
};

// Life: one porthole; the shade blinks down and up between the photos.
const Life: React.FC<{ p: CabinProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const per = 2 * beat;
  const i = Math.min(p.life.length - 1, Math.max(0, Math.floor(t / per)));
  const k = t - i * per;
  const blink = i > 0 && k < 0.2 ? 1 - k / 0.2 : 0;
  const l = p.life[i];
  return (
    <Cabin p={p} m={{ photo: l.img, focusX: l.focusX, focusY: l.focusY }} t={k} shade={blink}>
      <Line text="Hợp với" t={t} y={0.585} size={50} weight={800} />
      <Sign key={l.label} icon="plane" text={l.label} t={k - 0.05} y={0.635} size={78} />
    </Cabin>
  );
};

// Price: an LED readout. The voucher sign flips down, the readout counts to the discounted price.
const Price: React.FC<{ p: CabinProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const tCode = 3 * beat;
  const tNew = 4.5 * beat;
  const v = Math.round((p.price - p.voucher.off * ease(iv(t, [tNew, tNew + 0.5], [0, 1]))) / 1000) * 1000;
  const done = t >= tNew + 0.5;
  const i = Math.max(0, Math.floor(t / (2 * beat))) % p.colors.length;
  return (
    <Cabin p={p} m={{ video: "bg_21583.mp4", from: 8 }} t={t} dim={0.1}>
      <Bag key={i} p={p} cut={p.colors[i].cut} t={i === 0 ? t : t - i * 2 * beat} h={0.22} cy={0.255} />
      <div style={{ position: "absolute", left: 150, right: 150, top: H * 0.4, height: 230, borderRadius: 26, background: "#0c0d0f", border: "8px solid #3a3f46", boxShadow: "0 24px 50px rgba(0,0,0,.35)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, ...rise(t) }}>
        <div style={{ fontFamily: head, fontWeight: 800, fontSize: 36, letterSpacing: "0.4em", color: done ? YEL : "#cfd5dd" }}>{done ? "GIÁ SAU MÃ" : "GIÁ"}</div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 16 }}>
          <Led text={dots(v)} h={106} color={done ? YEL : "#ff5a3c"} />
          <div style={{ fontFamily: head, fontWeight: 800, fontSize: 70, color: done ? YEL : "#ff5a3c", lineHeight: 1 }}>₫</div>
        </div>
      </div>
      <Sign icon="tag" text={`Mã ${p.voucher.code} · −${Math.round(p.voucher.off / 1000)}K`} t={t - tCode} y={0.545} size={64} />
      <Line text={`Cả ${p.colors.length} màu cùng giá · ${p.voucher.note}`} t={t - tNew - 0.4} y={0.615} size={38} weight={800} />
      <Line text={`Giá gốc ${vnd(p.price)}`} t={t - tNew - 0.5} y={0.705} size={34} color="rgba(23,25,28,.6)" />
    </Cabin>
  );
};

const Cta: React.FC<{ p: CabinProps; lead: number }> = ({ p, lead }) => {
  const t = useT(lead);
  const [a, b, c] = p.colors;
  return (
    <Cabin p={p} m={{ video: "bg_21583.mp4", from: 9 }} t={t}>
      <Bag p={p} cut={a.cut} t={t - 0.12} h={0.23} cx={0.27} cy={0.37} />
      <Bag p={p} cut={c.cut} t={t - 0.24} h={0.23} cx={0.73} cy={0.37} />
      <Bag p={p} cut={b.cut} t={t} h={0.28} cy={0.36} />
      <Line text={p.brand} t={t - 0.2} y={0.515} size={40} weight={800} spacing="0.4em" />
      <div style={{ position: "absolute", top: H * 0.54, left: 0, right: 0, textAlign: "center", fontFamily: head, fontWeight: 800, fontSize: 120, lineHeight: 1, color: INK, ...rise(t - 0.3) }}>
        {p.model} {p.size}
      </div>
      <Sign icon="bag" text={`Còn đủ ${p.colors.length} màu · ${p.shop}`} t={t - 0.5} y={0.615} size={56} />
      <Line text={p.site} t={t - 0.75} y={0.67} size={60} weight={800} font={head} spacing="0.1em" />
      <Line text={p.perks.join("  ·  ")} t={t - 0.95} y={0.712} size={30} color="rgba(23,25,28,.7)" />
    </Cabin>
  );
};

// ---------------------------------------------------------------- sound
const SFX = (p: CabinProps, scenes: Scene[], start: Record<string, number>, beat: number): Hit[] => {
  const h: Hit[] = [
    { at: 0.05, file: "mk_1585", peak: 0.07, vol: 0.55 }, // seatbelt chime
    { at: 2 * beat, file: "mk_1524", peak: 0.55, vol: 0.9, dur: 0.6 }, // the shade snaps up
    { at: 2 * beat + 0.15, file: "mk_1489", peak: 0.71, vol: 0.35 },
    { at: start.title + 0.45, file: "mk_1120", peak: 0.1, vol: 0.6 },
    { at: start.price + 3 * beat, file: "mk_1120", peak: 0.1, vol: 0.6 },
    { at: start.price + 4.5 * beat + 0.5, file: "mk_1073", peak: 0.11, vol: 0.35, dur: 0.3 },
    { at: start.price + 4.5 * beat + 0.55, file: "mk_1569", peak: 1.29, vol: 0.45, dur: 2.2 }, // announcement ding
    { at: start.cta + 0.5, file: "mk_1120", peak: 0.1, vol: 0.5 },
  ];
  [1, 2].forEach((k) => h.push({ at: start.colors + k * 2 * beat, file: "mk_1490", peak: 0.72, vol: 0.45 })); // belt
  [1, 2].forEach((k) => h.push({ at: start.life + k * 2 * beat, file: "mk_1524", peak: 0.55, vol: 0.6, dur: 0.45 })); // shade blink
  p.features.forEach((f, i) => {
    const at = start[`feat${i}`];
    h.push({ at: at + (f.kind === "xray" ? 0.55 : 0.05), file: "mk_1120", peak: 0.1, vol: 0.5 }); // sign
    if (f.kind === "xray") {
      h.push({ at: at + 0.1, file: "mk_2847", peak: 0.52, vol: 0.4, dur: 1.4 });
      h.push({ at: at + 0.75, file: "mk_1073", peak: 0.11, vol: 0.3, dur: 0.3 });
    }
    if (f.kind === "scale") h.push({ at: at + 1.22, file: "mk_1076", peak: 0.05, vol: 0.35, dur: 0.5 });
  });
  scenes.forEach((s, i) => {
    if (i === scenes.length - 1) return;
    const at = start[s.id] + s.len;
    if (s.tr === "shade") h.push({ at, file: "mk_1524", peak: 0.55, vol: 0.7, dur: 0.6 });
    else if (s.tr !== "cut") h.push({ at, file: i % 2 ? "mk_1492" : "mk_1490", peak: i % 2 ? 1.07 : 0.72, vol: 0.4 });
  });
  return h;
};

export const CabinPromo: React.FC<CabinProps> = (p) => {
  const { scenes, start, beat } = timeline(p);
  return (
    <AbsoluteFill style={{ background: WALL }}>
      <Scenes
        scenes={scenes}
        render={(id, lead) => {
          if (id === "hook") return <Hook p={p} lead={lead} beat={beat} />;
          if (id === "title") return <Title p={p} lead={lead} />;
          if (id === "colors") return <Colors p={p} lead={lead} beat={beat} />;
          if (id.startsWith("feat")) return <Feature p={p} f={p.features[Number(id.slice(4))]} lead={lead} beat={beat} />;
          if (id === "life") return <Life p={p} lead={lead} beat={beat} />;
          if (id === "price") return <Price p={p} lead={lead} beat={beat} />;
          return <Cta p={p} lead={lead} />;
        }}
      />
      <Shell p={p} sfx={SFX(p, scenes, start, beat)} />
    </AbsoluteFill>
  );
};
