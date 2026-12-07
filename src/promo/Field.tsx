import React from "react";
import { AbsoluteFill, Easing, Img, random, spring, staticFile } from "remotion";
import { Graded, TRANSITIONS, iv } from "../stylelab/fx";
import { loadGFont } from "../stylelab/gfonts";
import { BgVideo, PROMO_FPS, PROMO_SECONDS, Scenes, Shell, useT, vnd, type BaseProps, type CSS, type Hit, type Scene } from "./kit";

// "Field / slash" promo: every frame is split by a diagonal slash at the angle of the bag's own front pocket
// line: real footage or photos above, a solid sand / forest / charcoal panel below, the product dead centre
// standing across the cut. Feature names sit on orange luggage tags; the signature transition slices the frame
// open along the slash. Colours alternate scene by scene; the price is a split-flap departure board.
const head = loadGFont("big_shoulders").family;
const body = loadGFont("archivo").family;
const W = 1080;
const H = 1920;
const ORANGE = "#ff6a1f";
const CREAM = "#f6f0e2";
const PANEL = { sand: "#e7dbbd", forest: "#22453a", char: "#1b1d1c" } as const;
type Panel = keyof typeof PANEL;
const DY = (W / 2) * Math.tan((10 * Math.PI) / 180); // the slash rises 10° left → right
const slashAt = (x: number, y0: number) => y0 * H + DY * (1 - (2 * x) / W);

type Cut = { file: string; aspect: number };
type Color = { name: string; hex: string; price: number; cut: string; side: string; dark?: boolean };
// x, y on the cut-out (0..1); the label sits at the left or right edge at height ly (0..1 of the frame)
type Callout = { x: number; y: number; label: string; side: "left" | "right"; ly: number };
type Media = { video?: string; photo?: string; grade?: string; from?: number; focusY?: number };
type Feat = {
  media: Media;
  panel: Panel;
  cut?: string; // product cut-out; without it the scene shows `card` (a photo of the product) instead
  card?: string;
  title: string;
  sub: string;
  extra?: "pocket" | "slash" | "weight" | "rain";
  weight?: string; // text on the hanging tag (extra "weight")
  point?: Callout; // call-out on the cut-out
  len: number; // beats
  tr: string;
};
export type FieldProps = BaseProps & {
  brand: string;
  model: string;
  size: string;
  cuts: Record<string, Cut>;
  colors: Color[];
  hook: { top: string; line: string; open: string; labels: Callout[] };
  features: Feat[];
  life: { img: string; label: string }[];
  voucher: { code: string; off: number; note: string };
  perks: string[];
  site: string;
};

const timeline = (p: FieldProps) => {
  const beat = 60 / p.music.bpm;
  const s: Scene[] = [
    { id: "hook", len: 6 * beat, tr: "slash" },
    { id: "title", len: 4 * beat, tr: "flip_x_short" },
    { id: "colors", len: 4 * beat, tr: "slash" },
    ...p.features.map((f, i) => ({ id: `feat${i}`, len: f.len * beat, tr: f.tr })),
    { id: "life", len: 4 * beat, tr: "fold_up" },
    { id: "price", len: 8 * beat, tr: "slash" },
  ];
  s.push({ id: "cta", len: (p.seconds ?? PROMO_SECONDS) - s.reduce((a, x) => a + x.len, 0), tr: "cut" });
  const start: Record<string, number> = {};
  s.reduce((a, x) => ((start[x.id] = a), a + x.len), 0);
  return { scenes: s, start, beat };
};

// ---------------------------------------------------------------- the slash transition
// The frame is cut along the slash: a bright line flashes, then the new scene opens out from it.
const Y0 = 0.42;
TRANSITIONS.slash = (p) => {
  const k = Easing.bezier(0.6, 0, 0.25, 1)(Math.min(1, Math.max(0, (p - 0.12) / 0.88)));
  const w = k * 1400;
  const yl = Y0 * H + DY;
  const yr = Y0 * H - DY;
  const clip = `polygon(0px ${yl - w}px, ${W}px ${yr - w}px, ${W}px ${yr + w}px, 0px ${yl + w}px)`;
  const flash = p < 0.12 ? p / 0.12 : Math.max(0, 1 - (p - 0.12) / 0.23);
  return {
    a: { transform: `translateX(${-k * 30}px)` },
    b: { clipPath: clip },
    over: (
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 50 }}>
        <line x1={0} y1={yl} x2={W} y2={yr} stroke="#fff" strokeWidth={10 * flash} opacity={flash} />
        {k > 0 && k < 1
          ? [-1, 1].map((d) => <line key={d} x1={0} y1={yl + d * w} x2={W} y2={yr + d * w} stroke={ORANGE} strokeWidth={10} />)
          : null}
      </svg>
    ),
  };
};

// ---------------------------------------------------------------- pieces
const rise = (t: number, d = 0.4): CSS => ({
  opacity: iv(t, [0, d * 0.6], [0, 1]),
  transform: `translateY(${iv(t, [0, d], [24, 0], Easing.out(Easing.cubic))}px)`,
});
const sp = (t: number, damping = 13, mass = 0.7) => spring({ frame: Math.max(0, t * PROMO_FPS), fps: PROMO_FPS, config: { damping, mass } });

const MediaFill: React.FC<{ p: FieldProps; m: Media; t: number }> = ({ p, m, t }) =>
  m.video ? (
    <BgVideo src={`${p.dir}/${m.video}`} grade={m.grade ?? "kodak_vision"} t={t} from={m.from ?? 0} zoom={0.1} />
  ) : (
    <Graded id={m.grade ?? "kodak_vision"}>
      <Img
        src={staticFile(`${p.dir}/${m.photo}`)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `50% ${(m.focusY ?? 0.5) * 100}%`, scale: String(1.08 + 0.05 * Math.max(0, t)) }}
      />
    </Graded>
  );

// Footage above the slash, a solid panel below, an orange line drawing along the cut.
const Stage: React.FC<{ p: FieldProps; m: Media; panel: Panel; t: number; y0?: number }> = ({ p, m, panel, t, y0 = Y0 }) => {
  const yl = slashAt(0, y0);
  const yr = slashAt(W, y0);
  const draw = iv(t, [0.05, 0.5], [0, 1], Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: PANEL[panel] }}>
      <AbsoluteFill style={{ clipPath: `polygon(0 0, ${W}px 0, ${W}px ${yr}px, 0 ${yl}px)` }}>
        <MediaFill p={p} m={m} t={t} />
        <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,.45), transparent 30%)" }} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={0} y1={yl} x2={W * draw} y2={yl + (yr - yl) * draw} stroke={ORANGE} strokeWidth={8} />
      </svg>
    </AbsoluteFill>
  );
};

// The product, horizontally dead centre: it slides in along the slash and settles; a soft floor shadow.
const Bag: React.FC<{ p: FieldProps; cut: string; t: number; h: number; cx?: number; cy?: number; dir?: number }> = ({ p, cut, t, h, cx = 0.5, cy = 0.46, dir = 1 }) => {
  const c = p.cuts[cut];
  const ph = h * H;
  const pw = ph * c.aspect;
  const s = sp(t, 14, 0.8);
  const dx = (1 - s) * -260 * dir;
  const dy = (1 - s) * 260 * Math.tan((10 * Math.PI) / 180) * dir; // along the slash
  const float = Math.sin(t * 2.2) * 6;
  return (
    <div style={{ position: "absolute", left: cx * W - pw / 2, top: cy * H - ph / 2, width: pw, height: ph, transform: `translate(${dx}px, ${dy + float}px)`, opacity: Math.min(1, s * 2) }}>
      <div style={{ position: "absolute", left: "6%", right: "6%", bottom: -ph * 0.03, height: ph * 0.06, borderRadius: "50%", background: "rgba(0,0,0,.35)", filter: "blur(16px)" }} />
      <Img src={staticFile(`${p.dir}/${c.file}`)} style={{ position: "absolute", inset: 0, width: pw, height: ph, filter: "drop-shadow(0 22px 28px rgba(0,0,0,.35))" }} />
    </div>
  );
};
const box = (p: FieldProps, cut: string, h: number, cx = 0.5, cy = 0.46) => {
  const ph = h * H;
  const pw = ph * p.cuts[cut].aspect;
  return { x: cx * W - pw / 2, y: cy * H - ph / 2, w: pw, h: ph };
};

// Orange luggage tag with a punched hole: the feature name.
const Tag: React.FC<{ text: string; t: number; y: number; size?: number; color?: string; ink?: string }> = ({ text, t, y, size = 66, color = ORANGE, ink = "#161616" }) => {
  const s = sp(t, 11, 0.6);
  return (
    <div style={{ position: "absolute", top: y * H, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          background: color,
          color: ink,
          fontFamily: head,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1,
          textTransform: "uppercase",
          padding: "18px 40px 16px 26px",
          clipPath: "polygon(0 0, calc(100% - 26px) 0, 100% 50%, calc(100% - 26px) 100%, 0 100%)",
          transform: `rotate(${(1 - s) * -14 - 2}deg) scale(${0.6 + 0.4 * s})`,
          transformOrigin: "0% 50%",
          opacity: Math.min(1, s * 2.5),
        }}
      >
        <div style={{ width: size * 0.32, height: size * 0.32, borderRadius: "50%", background: "rgba(0,0,0,.28)", flexShrink: 0 }} />
        {text}
      </div>
    </div>
  );
};

const Line: React.FC<{ text: string; t: number; y: number; size?: number; color?: string; weight?: number; font?: string; spacing?: string }> = ({
  text,
  t,
  y,
  size = 38,
  color = CREAM,
  weight = 400,
  font = body,
  spacing,
}) => (
  <div style={{ position: "absolute", top: y * H, left: 140, right: 140, textAlign: "center", fontFamily: font, fontWeight: weight, fontSize: size, lineHeight: 1.2, color, letterSpacing: spacing, ...rise(t) }}>
    {text}
  </div>
);

// A call-out: ring on the product, a leader line and a label.
const Pin: React.FC<{ x: number; y: number; side: "left" | "right"; ly: number; text: string; t: number; dark?: boolean }> = ({ x, y, side, ly: lyf, text, t, dark }) => {
  const s = sp(t, 12, 0.6);
  const left = side === "left";
  const lx = left ? W * 0.3 : W * 0.7; // the line ends under the label box
  const ly = lyf * H;
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: Math.min(1, s * 2) }}>
        <circle cx={x} cy={y} r={20 * s} fill={ORANGE} stroke="#fff" strokeWidth={5} />
        <line x1={x} y1={y} x2={x + (lx - x) * s} y2={y + (ly - y) * s} stroke={ORANGE} strokeWidth={5} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: ly - 34,
          ...(left ? { left: 60 } : { right: 150 }), // right: clear of the phone UI buttons
          background: dark ? "#161616" : CREAM,
          color: dark ? CREAM : "#161616",
          border: `4px solid ${ORANGE}`,
          borderRadius: 14,
          padding: "10px 20px",
          fontFamily: body,
          fontWeight: 800,
          fontSize: 34,
          whiteSpace: "nowrap",
          transform: `scale(${s})`,
          transformOrigin: left ? "0% 50%" : "100% 50%",
        }}
      >
        {text}
      </div>
    </>
  );
};

// A photo of the product in a frame cut on the slash angle.
const SlashCard: React.FC<{ p: FieldProps; img: string; t: number; cy: number; w?: number; h?: number; grade?: string }> = ({ p, img, t, cy, w = 860, h = 860, grade = "kodak_vision" }) => {
  const s = sp(t, 13, 0.7);
  const d = w * Math.tan((10 * Math.PI) / 180);
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2 - w / 2,
        top: cy * H - h / 2,
        width: w,
        height: h,
        clipPath: `polygon(0 ${d}px, ${w}px 0, ${w}px ${h - d}px, 0 ${h}px)`,
        transform: `translateX(${(1 - s) * -300}px) translateY(${(1 - s) * 53}px)`,
        opacity: Math.min(1, s * 2),
      }}
    >
      <Graded id={grade}>
        <Img src={staticFile(`${p.dir}/${img}`)} style={{ width: w, height: h, objectFit: "cover" }} />
      </Graded>
    </div>
  );
};

// ---------------------------------------------------------------- scenes
const Hook: React.FC<{ p: FieldProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const tFlip = 2 * beat; // on the band's first kick
  const sq = t < tFlip ? 1 : t < tFlip + 0.1 ? 1 - (t - tFlip) / 0.1 : Math.min(1, (t - tFlip - 0.1) / 0.12);
  const open = t >= tFlip + 0.1;
  const cut = open ? p.hook.open : p.colors[0].cut;
  const h = open ? 0.46 : 0.42;
  const b = box(p, cut, h, 0.5, 0.47);
  return (
    <AbsoluteFill>
      <Stage p={p} m={{ video: "bg_51791.mp4", grade: "kodak_vision", from: 1 }} panel="sand" t={t} y0={0.5} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, transform: `scaleX(${Math.max(0.02, sq)})` }}>
        <Bag p={p} cut={cut} t={open ? 1 : t} h={h} cy={0.47} />
      </div>
      <div style={{ position: "absolute", top: H * 0.115, left: 0, right: 0, textAlign: "center", fontFamily: head, fontWeight: 800, fontSize: 150, lineHeight: 1, color: CREAM, ...rise(t, 0.3) }}>
        {p.hook.top}
      </div>
      <Line text={p.hook.line} t={t - 0.15} y={0.198} size={58} weight={800} />
      {open
        ? p.hook.labels.map((c, k) => (
            <Pin key={c.label} x={b.x + c.x * b.w} y={b.y + c.y * b.h} side={c.side} ly={c.ly} text={c.label} t={t - tFlip - 0.25 - k * beat * 0.75} />
          ))
        : null}
    </AbsoluteFill>
  );
};

const Title: React.FC<{ p: FieldProps; lead: number }> = ({ p, lead }) => {
  const t = useT(lead);
  const c = p.colors[0];
  return (
    <AbsoluteFill>
      <Stage p={p} m={{ video: "bg_100174.mp4", grade: "kodak_vision", from: 6 }} panel="forest" t={t} />
      <Bag p={p} cut={c.side} t={t} h={0.38} cy={0.37} />
      <Line text={p.brand} t={t - 0.1} y={0.565} size={44} weight={800} spacing="0.35em" />
      <div style={{ position: "absolute", top: H * 0.592, left: 0, right: 0, textAlign: "center", fontFamily: head, fontWeight: 800, fontSize: 170, lineHeight: 1, color: CREAM, ...rise(t - 0.15, 0.35) }}>
        {p.model}
      </div>
      <Tag text={p.size} t={t - 0.45} y={0.69} size={56} />
    </AbsoluteFill>
  );
};

// Both colours, swapping on every beat.
const Colors: React.FC<{ p: FieldProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const i = Math.max(0, Math.floor(t / beat)) % p.colors.length;
  const c = p.colors[i];
  const k = (Math.max(0, t) % beat) / beat;
  const punch = 1 + 0.05 * Math.max(0, 1 - k * 5);
  const dark = !!c.dark; // dark colour → charcoal stage
  return (
    <AbsoluteFill>
      <Stage p={p} m={{ photo: i === 0 ? "photo_green_room.png" : "photo_black_wear.png", grade: "kodak_vision", focusY: 0.4 }} panel={dark ? "char" : "sand"} t={t} y0={0.36} />
      <div style={{ position: "absolute", inset: 0, transform: `scale(${punch})`, transformOrigin: "50% 45%" }}>
        <Bag p={p} cut={c.cut} t={1} h={0.38} cy={0.45} />
      </div>
      <Line text={`${p.colors.length} MÀU`} t={t} y={0.11} size={140} weight={800} font={head} />
      <Line text="Bạn chọn màu nào?" t={t - 0.15} y={0.195} size={56} weight={800} />
      <div style={{ position: "absolute", top: H * 0.665, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 34 }}>
        {p.colors.map((x, j) => (
          <div key={x.name} style={{ display: "flex", alignItems: "center", gap: 14, opacity: j === i ? 1 : 0.4, transform: `scale(${j === i ? 1.08 : 0.92})` }}>
            <div style={{ width: 44, height: 44, borderRadius: 22, background: x.hex, border: `4px solid ${j === i ? ORANGE : "#fff"}` }} />
            <div style={{ fontFamily: head, fontWeight: 800, fontSize: 54, color: dark ? CREAM : "#161616", textTransform: "uppercase" }}>{x.name}</div>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const Feature: React.FC<{ p: FieldProps; f: Feat; lead: number; beat: number }> = ({ p, f, lead, beat }) => {
  const t = useT(lead);
  const ink = f.panel === "sand" ? "#161616" : CREAM;
  const h = 0.36;
  const cy = 0.38;
  const b = f.cut ? box(p, f.cut, h, 0.5, cy) : null;
  const slash = iv(t, [0.35, 0.8], [0, 1], Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Stage p={p} m={f.media} panel={f.panel} t={t} />
      {f.cut ? <Bag p={p} cut={f.cut} t={t} h={h} cy={cy} /> : <SlashCard p={p} img={f.card!} t={t} cy={cy} w={760} h={700} />}
      {f.extra === "rain" ? <Rain t={t} /> : null}
      {f.extra === "weight" && b ? <WeightTag x={b.x + 0.55 * b.w} y={b.y + 0.03 * b.h} t={t - 0.25} text={f.weight ?? ""} /> : null}
      {f.extra === "slash" && b ? (
        // trace the bag's own diagonal pocket line
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <line x1={b.x + 0.02 * b.w} y1={b.y + 0.635 * b.h} x2={b.x + (0.02 + 0.96 * slash) * b.w} y2={b.y + (0.635 - 0.15 * slash) * b.h} stroke={ORANGE} strokeWidth={12} strokeLinecap="round" />
        </svg>
      ) : null}
      {f.point && b ? (
        <Pin
          x={b.x + f.point.x * b.w}
          y={b.y + f.point.y * b.h}
          side={f.point.side}
          ly={f.point.ly}
          text={f.point.label}
          t={t - beat}
          dark={f.panel !== "sand"}
        />
      ) : null}
      <Tag text={f.title} t={t - 0.05} y={0.6} />
      <Line text={f.sub} t={t - 0.3} y={0.675} color={ink} size={40} />
    </AbsoluteFill>
  );
};

// A luggage tag hanging from the handle on a cord, swinging and settling.
const WeightTag: React.FC<{ x: number; y: number; t: number; text: string }> = ({ x, y, t, text }) => {
  if (t < 0) return null;
  const ang = 14 + 32 * Math.exp(-2.6 * t) * Math.cos(t * 9); // degrees, damped swing
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, transform: `rotate(${-ang}deg)`, opacity: Math.min(1, t * 6) }}>
      <div style={{ position: "absolute", left: -3, top: 0, width: 6, height: 150, background: "#161616", borderRadius: 3 }} />
      <div
        style={{
          position: "absolute",
          left: -150,
          top: 140,
          width: 300,
          height: 170,
          background: ORANGE,
          borderRadius: 22,
          boxShadow: "0 18px 30px rgba(0,0,0,.35)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: head,
          fontWeight: 800,
          color: "#161616",
        }}
      >
        <div style={{ position: "absolute", top: 14, width: 26, height: 26, borderRadius: 13, background: "rgba(0,0,0,.3)" }} />
        <div style={{ fontSize: 110, lineHeight: 1, marginTop: 22 }}>{text}</div>
      </div>
    </div>
  );
};

const Rain: React.FC<{ t: number }> = ({ t }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.45 }}>
    {Array.from({ length: 60 }, (_, k) => {
      const x = (k * 181.7) % W;
      const v = 1700 + ((k * 53) % 600);
      const y = (((k * 313) % H) + t * v) % (H + 200) - 100;
      return <line key={k} x1={x} y1={y} x2={x - 12} y2={y + 64} stroke="#dff3ff" strokeWidth={2.5} strokeLinecap="round" />;
    })}
  </svg>
);

const Life: React.FC<{ p: FieldProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const k = Math.min(p.life.length - 1, Math.max(0, Math.floor(t / beat)));
  const l = p.life[k];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: PANEL.forest }} />
      <SlashCard key={l.img} p={p} img={l.img} t={t - k * beat} cy={0.42} w={860} h={900} />
      <Line text="Hợp với" t={t} y={0.115} size={54} weight={800} />
      <Tag key={l.label} text={l.label} t={t - k * beat} y={0.67} size={72} />
    </AbsoluteFill>
  );
};

// One split-flap row: characters shuffle, then settle left → right.
const Flap: React.FC<{ text: string; t: number; size: number; color?: string }> = ({ text, t, size, color = CREAM }) => {
  const ABC = "0123456789ABCDEGHKLMNORT";
  return (
    <span style={{ display: "inline-flex", gap: 4 }}>
      {Array.from(text).map((c, i) => {
        const done = t > 0.12 + i * 0.035;
        const g = c === " " || c === "." ? c : done ? c : ABC[Math.floor(random(`f${text}${i}${Math.floor(t * 24)}`) * ABC.length)];
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              minWidth: c === " " || c === "." ? size * 0.22 : size * 0.52,
              textAlign: "center",
              background: c === " " || c === "." ? "transparent" : "rgba(255,255,255,.08)",
              borderRadius: 6,
              fontFamily: head,
              fontWeight: 800,
              fontSize: size,
              lineHeight: 1.1,
              color: t < 0 ? "transparent" : color,
              boxShadow: c === " " || c === "." ? "none" : "inset 0 -2px 0 rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.08)",
            }}
          >
            {g}
          </span>
        );
      })}
    </span>
  );
};

// Departure board: each colour with its price; the code stamps on; prices flip to the discounted ones.
const Price: React.FC<{ p: FieldProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const tStamp = 4 * beat;
  const tNew = 5 * beat;
  const i = Math.max(0, Math.floor(t / (2 * beat))) % p.colors.length;
  const st = iv(t, [tStamp, tStamp + 0.15], [0, 1], Easing.in(Easing.cubic));
  const shk = t > tStamp + 0.15 && t < tStamp + 0.4 ? Math.sin(t * 90) * 6 : 0;
  const low = Math.min(...p.colors.map((c) => c.price)) - p.voucher.off;
  return (
    <AbsoluteFill style={{ transform: `translate(${shk}px, ${shk}px)` }}>
      <Stage p={p} m={{ video: "bg_100174.mp4", grade: "kodak_vision", from: 3 }} panel="char" t={t} y0={0.3} />
      <Bag key={i} p={p} cut={p.colors[i].cut} t={i === 0 ? t : t - 2 * beat} h={0.24} cy={0.255} />
      <div style={{ position: "absolute", top: H * 0.4, left: 140, right: 140, display: "flex", flexDirection: "column", gap: 26 }}>
        {p.colors.map((c, k) => {
          const tk = t - (1 + k) * beat * 0.5;
          const price = t >= tNew ? c.price - p.voucher.off : c.price;
          return (
            <div key={c.name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", background: "rgba(0,0,0,.35)", borderRadius: 14, borderLeft: `10px solid ${ORANGE}`, opacity: tk > 0 ? 1 : 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 36, height: 36, borderRadius: 18, background: c.hex, border: "3px solid #fff" }} />
                <span style={{ fontFamily: head, fontWeight: 800, fontSize: 50, color: CREAM, textTransform: "uppercase" }}>{c.name}</span>
              </div>
              <Flap key={price} text={vnd(price).replace("₫", "")} t={t >= tNew ? t - tNew : tk} size={64} color={t >= tNew ? ORANGE : CREAM} />
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", top: H * 0.535, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            border: `8px solid ${ORANGE}`,
            borderRadius: 18,
            padding: "10px 30px",
            fontFamily: head,
            fontWeight: 800,
            fontSize: 70,
            color: ORANGE,
            transform: `rotate(-7deg) scale(${2.2 - 1.2 * st})`,
            opacity: st,
            textTransform: "uppercase",
          }}
        >
          {p.voucher.code} · −{Math.round(p.voucher.off / 1000)}K
        </div>
      </div>
      <div style={{ position: "absolute", top: H * 0.605, left: 0, right: 0, textAlign: "center", opacity: t >= tNew ? 1 : 0 }}>
        <div style={{ fontFamily: body, fontWeight: 800, fontSize: 40, color: CREAM, letterSpacing: "0.2em", ...rise(t - tNew) }}>CHỈ TỪ</div>
        <div style={{ fontFamily: head, fontWeight: 800, fontSize: 150, lineHeight: 1.05, color: CREAM, ...rise(t - tNew - 0.1) }}>{vnd(low)}</div>
      </div>
      <Line text={p.voucher.note} t={t - tNew - 0.4} y={0.722} size={32} color="rgba(246,240,226,.8)" />
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ p: FieldProps; lead: number }> = ({ p, lead }) => {
  const t = useT(lead);
  const [a, b] = p.colors;
  return (
    <AbsoluteFill>
      <Stage p={p} m={{ video: "bg_51791.mp4", grade: "kodak_vision", from: 7 }} panel="sand" t={t} y0={0.45} />
      <Bag p={p} cut={b.side} t={t - 0.1} h={0.32} cx={0.32} cy={0.37} dir={-1} />
      <Bag p={p} cut={a.side} t={t} h={0.32} cx={0.68} cy={0.37} />
      <Line text={p.brand} t={t - 0.2} y={0.545} size={40} weight={800} color="#161616" spacing="0.35em" />
      <div style={{ position: "absolute", top: H * 0.57, left: 0, right: 0, textAlign: "center", fontFamily: head, fontWeight: 800, fontSize: 120, lineHeight: 1, color: "#161616", ...rise(t - 0.3) }}>
        {p.model} {p.size}
      </div>
      <Tag text={`Còn đủ ${p.colors.length} màu · Sẵn hàng tại ${p.shop}`} t={t - 0.55} y={0.645} size={44} />
      <Line text={p.site} t={t - 0.8} y={0.69} size={56} weight={800} font={head} color="#161616" spacing="0.12em" />
      <Line text={p.perks.join("  ·  ")} t={t - 1} y={0.728} size={26} color="rgba(22,22,22,.75)" />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sound
const SWISH = ["mk_1476", "mk_1506", "mk_2792"];
const PEAK: Record<string, number> = { mk_1476: 0.43, mk_1506: 0.47, mk_2792: 0.03 };
const SFX = (p: FieldProps, scenes: Scene[], start: Record<string, number>, beat: number): Hit[] => {
  const h: Hit[] = [
    { at: 2 * beat, file: "mk_1105", peak: 0.32, vol: 0.6 }, // the flap flips open
    { at: 2 * beat, file: "mk_2161", peak: 0.09, vol: 0.45 },
    { at: start.title + 0.45 * 2, file: "mk_1131", peak: 0.1, vol: 0.4, dur: 0.35 }, // size tag
    { at: start.price + 0.5 * beat, file: "mk_1102", peak: 0.2, vol: 0.4, dur: 0.8 }, // board flaps
    { at: start.price + 4 * beat + 0.15, file: "mk_2182", peak: 0.07, vol: 0.7 }, // stamp
    { at: start.price + 5 * beat, file: "mk_1102", peak: 0.2, vol: 0.35, dur: 0.6 },
    { at: start.price + 5 * beat + 0.3, file: "mk_1989", peak: 0.11, vol: 0.5 }, // new price
  ];
  p.hook.labels.forEach((_, k) => h.push({ at: 2 * beat + 0.25 + k * beat * 0.75, file: "mk_2354", peak: 0.05, vol: 0.3 }));
  [1, 2, 3].forEach((k) => h.push({ at: start.colors + k * beat, file: "mk_1131", peak: 0.1, vol: 0.35, dur: 0.3 })); // colour swaps
  [1, 2].forEach((k) => h.push({ at: start.life + k * beat, file: "mk_1105", peak: 0.32, vol: 0.4 }));
  let n = 0;
  scenes.forEach((s, i) => {
    if (i === scenes.length - 1) return;
    const at = start[s.id] + s.len;
    if (s.tr === "slash") {
      const f = SWISH[n++ % SWISH.length];
      h.push({ at, file: f, peak: PEAK[f], vol: 0.4 });
    }
    if (s.tr === "flip_x_short" || s.tr === "fold_up" || s.tr === "tear_wipe_right") h.push({ at, file: "mk_1105", peak: 0.32, vol: 0.45 });
  });
  p.features.forEach((f, i) => {
    const at = start[`feat${i}`];
    h.push({ at: at + 0.05, file: "mk_1131", peak: 0.1, vol: 0.3, dur: 0.3 }); // tag
    if (f.extra === "rain") h.push({ at: at - 0.05, file: "mk_2474", peak: 0.36, vol: 0.45, dur: 1.1 });
    if (f.point) h.push({ at: at + beat, file: "mk_2354", peak: 0.05, vol: 0.3 });
  });
  return h;
};

export const Field: React.FC<FieldProps> = (p) => {
  const { scenes, start, beat } = timeline(p);
  return (
    <AbsoluteFill style={{ background: PANEL.char }}>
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
