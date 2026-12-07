import React from "react";
import { AbsoluteFill, Easing, Img, spring, staticFile, useVideoConfig } from "remotion";
import { Graded, iv } from "../stylelab/fx";
import { loadGFont } from "../stylelab/gfonts";
import { Editorial, type EditorialProps } from "./Editorial";
import { Kinetic, type KineticProps } from "./Kinetic";
import { Field, type FieldProps } from "./Field";
import { CabinPromo, type CabinProps } from "./Cabin";
import { Showroom, type ShowroomProps } from "./Showroom";
import { Cinema, type CinemaProps } from "./Cinema";
import { Impact, type ImpactProps } from "./Impact";
import { Galaxy, type GalaxyProps } from "./Galaxy";
import { Bento, type BentoProps } from "./Bento";
import { Contour, type ContourProps } from "./Contour";
import { BgVideo, Fx, Line, PROMO_SECONDS, Product, Scenes, Shell, useT, vnd, type BaseProps, type CSS, type Hit, type Scene } from "./kit";
export { PROMO_FPS, PROMO_SECONDS } from "./kit";

// A ~30 s product promo built from the style library (style.html): text effects, transitions and grades
// come from stylelab; cuts sit on the music's bars. Product data lives in a JSON file per product.
type Feature = { big: string; label: string; sub: string; img: string; chips?: string[] };
// Background clip per scene (hook, title, feat0.., price, cta), from the product JSON so each video can get its own.
type BgSpec = { src: string; grade: string; dim: number; from?: number; rate?: number; zoom?: number };
export type PromoProps = BaseProps & {
  bg: Record<string, BgSpec>;
  overlay?: { src: string; opacity: number; loop: number };
  brand: string;
  name: string;
  hook: string;
  tagline: string;
  colorName: string;
  swatches: string[];
  voucher: { code: string; off: number; note: string };
  features: Feature[];
  lifestyle: { img: string; line: string; focusX: number };
  perks: string[];
  site: string;
};

const GOLD = "#d6b77a";
const GOLD_GRAD = "linear-gradient(115deg,#a67c2e 0%,#f7e3a1 28%,#c99a3d 46%,#fff2c4 52%,#c99a3d 60%,#e6c46a 82%,#a67c2e 100%)";

const serif = loadGFont("cormorant_garamond").family;
const sans = loadGFont("be_vietnam_pro").family;
const mono = loadGFont("jetbrains_mono").family;

// ---------------------------------------------------------------- timeline
export const timeline = (p: PromoProps) => {
  const bar = (4 * 60) / p.music.bpm;
  const feats = p.features.map((_, i) => ({
    id: `feat${i}`,
    len: bar,
    tr: i === p.features.length - 1 ? "bloom_dissolve" : ["light_sweep", "glitch_soft", "blur_slide_up", "light_sweep"][i % 4],
  }));
  const s: Scene[] = [
    { id: "hook", len: bar, tr: "lens_flare" },
    { id: "title", len: 2 * bar, tr: "zoom_through" },
    ...feats,
    { id: "life", len: 1.5 * bar, tr: "cross_zoom" },
    { id: "price", len: 3 * bar, tr: "dissolve" },
  ];
  const used = s.reduce((a, x) => a + x.len, 0);
  s.push({ id: "cta", len: PROMO_SECONDS - used, tr: "cut" });
  const start: Record<string, number> = {};
  s.reduce((a, x) => ((start[x.id] = a), a + x.len), 0);
  return { scenes: s, start, bar, beat: bar / 4 };
};

// ---------------------------------------------------------------- building blocks
const Mono: React.FC<{ children: React.ReactNode; style?: CSS }> = ({ children, style }) => (
  <div style={{ fontFamily: mono, fontWeight: 400, fontSize: 28, letterSpacing: "0.32em", color: GOLD, textTransform: "uppercase", ...style }}>
    {children}
  </div>
);

// Gold HUD corners that draw in around a box.
const Brackets: React.FC<{ t: number; x: number; y: number; w: number; h: number }> = ({ t, x, y, w, h }) => {
  const k = iv(t, [0.1, 0.6], [0, 1], Easing.out(Easing.cubic));
  const L = 70 * k;
  const c = (l: number, tp: number, r: CSS) => (
    <div style={{ position: "absolute", left: l, top: tp, width: L, height: L, borderColor: GOLD, borderStyle: "solid", borderWidth: 0, ...r }} />
  );
  return (
    <AbsoluteFill style={{ opacity: 0.85 * k }}>
      {c(x, y, { borderTopWidth: 3, borderLeftWidth: 3 })}
      {c(x + w - L, y, { borderTopWidth: 3, borderRightWidth: 3 })}
      {c(x, y + h - L, { borderBottomWidth: 3, borderLeftWidth: 3 })}
      {c(x + w - L, y + h - L, { borderBottomWidth: 3, borderRightWidth: 3 })}
      <div
        style={{
          position: "absolute",
          left: x,
          width: w,
          top: y + h * iv(t, [0.3, 1.6], [0, 1], Easing.inOut(Easing.quad)),
          height: 2,
          background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`,
          boxShadow: `0 0 18px ${GOLD}`,
          opacity: Math.min(iv(t, [0.3, 0.5], [0, 1]), iv(t, [1.4, 1.6], [1, 0])),
        }}
      />
    </AbsoluteFill>
  );
};

// Big spec figure: the number counts up, the unit settles in, gold gradient.
const SpecNumber: React.FC<{ text: string; t: number; y: number }> = ({ text, t, y }) => {
  const m = text.match(/^(\d+(?:,\d+)?)(.*)$/);
  const k = iv(t, [0.05, 0.9], [0, 1], Easing.out(Easing.cubic));
  let shown = text;
  if (m) {
    const dec = m[1].includes(",") ? m[1].split(",")[1].length : 0;
    const v = Number(m[1].replace(",", ".")) * k;
    shown = v.toFixed(dec).replace(".", ",") + m[2];
  }
  return (
    <div
      style={{
        position: "absolute",
        top: y * 1920,
        left: 0,
        right: 0,
        textAlign: "center",
        fontFamily: serif,
        fontWeight: 700,
        fontSize: 260,
        lineHeight: 1,
        letterSpacing: `${iv(t, [0, 0.9], [0.18, -0.02])}em`,
        background: GOLD_GRAD,
        backgroundSize: "250% 100%",
        backgroundPosition: `${iv(t, [0.2, 2], [100, 0])}% 0`,
        WebkitBackgroundClip: "text",
        backgroundClip: "text",
        color: "transparent",
        filter: `drop-shadow(0 6px 24px rgba(0,0,0,.6)) blur(${iv(t, [0, 0.4], [10, 0])}px)`,
        opacity: iv(t, [0, 0.3], [0, 1]),
      }}
    >
      {shown}
    </div>
  );
};

// Image aspect (w/h) of the cut-outs, so they sit at the right size without measuring at render time.
const ASPECT: Record<string, number> = { "bag_front.png": 500 / 888, "bag_34.png": 644 / 885, "bag_model.png": 386 / 846 };

const Bg: React.FC<{ p: PromoProps; k: string; t: number }> = ({ p, k, t }) => {
  const b = p.bg[k];
  return (
    <AbsoluteFill>
      <BgVideo src={`${p.dir}/${b.src}`} grade={b.grade} dim={b.dim} from={b.from} rate={b.rate} zoom={b.zoom} t={t} />
      {/* scrim top and bottom: keeps the logo and text readable over busy footage */}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,.5) 0%, transparent 24%, transparent 72%, rgba(0,0,0,.45) 100%)" }} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- scenes
const Hook: React.FC<{ p: PromoProps; lead: number }> = ({ p, lead }) => {
  const t = useT(lead);
  return (
    <AbsoluteFill>
      <Bg p={p} k="hook" t={t} />
      <Product src={`${p.dir}/bag_34.png`} aspect={ASPECT["bag_34.png"]} t={t - 0.15} h={0.42} cy={0.46} enter="fly" sweepAt={0.9} push={0.1} />
      <Fx id="tracking_in" text={p.hook} at={0.1} hold={2.3} lead={lead} y={0.13} scale={0.62} font={sans} />
    </AbsoluteFill>
  );
};

const Title: React.FC<{ p: PromoProps; lead: number; len: number }> = ({ p, lead, len }) => {
  const t = useT(lead);
  return (
    <AbsoluteFill>
      <Bg p={p} k="title" t={t} />
      <Product src={`${p.dir}/bag_front.png`} aspect={ASPECT["bag_front.png"]} t={t} h={0.42} cy={0.45} sweepAt={1.1} />
      <Fx id="tracking_in" text={p.brand} at={0} hold={len} lead={lead} y={0.115} scale={0.7} font={sans} />
      <Fx id="gold_luxury" text={p.name} at={0.25} hold={len} lead={lead} y={0.165} scale={1.45} />
      <Fx id="shine_sweep" text={p.tagline} at={0.9} hold={len - 0.9} lead={lead} y={0.69} scale={0.42} font={sans} />
    </AbsoluteFill>
  );
};

// Product frame dead centre; the headline (big figure or title) above it, the label or chips below it.
const FeatureScene: React.FC<{ p: PromoProps; i: number; lead: number; len: number }> = ({ p, i, lead, len }) => {
  const t = useT(lead);
  const { fps } = useVideoConfig();
  const f = p.features[i];
  const beat = len / 4;
  const chips = f.chips ?? [];
  const imgH = 0.38;
  const cy = 0.44;
  return (
    <AbsoluteFill>
      <Bg p={p} k={`feat${i}`} t={t} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 35% at 50% 50%, rgba(214,183,122,.12), transparent 70%)" }} />
      {f.big ? <SpecNumber text={f.big} t={t} y={0.11} /> : <Line text={f.label} t={t} y={0.13} size={88} weight={700} font={serif} />}
      {f.big ? <Line text={f.label} t={t - 0.15} y={0.632} size={50} weight={700} /> : null}
      {f.sub ? <Line text={f.sub} t={t - 0.3} y={f.big ? 0.705 : 0.66} size={34} weight={400} color="rgba(255,255,255,.75)" /> : null}
      <div style={{ position: "absolute", top: 1920 * 0.645, left: 140, right: 140, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 }}>
        {chips.map((c, k) => {
          const s = spring({ frame: Math.max(0, (t - k * beat) * fps), fps, config: { damping: 14, mass: 0.6 } });
          return (
            <div
              key={c}
              style={{
                transform: `translateY(${(1 - s) * 60}px)`,
                opacity: Math.min(1, s * 1.4),
                padding: "16px 22px",
                border: `1.5px solid rgba(214,183,122,.7)`,
                borderRadius: 999,
                background: "rgba(12,12,14,.55)",
                backdropFilter: "blur(8px)",
                fontFamily: sans,
                fontWeight: 600,
                fontSize: 32,
                color: "#fff",
                whiteSpace: "nowrap",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 14,
              }}
            >
              <span style={{ color: GOLD, fontFamily: mono, fontSize: 26 }}>0{k + 1}</span>
              {c}
            </div>
          );
        })}
      </div>
      <Product src={`${p.dir}/${f.img}`} aspect={ASPECT[f.img]} t={t} h={imgH} cy={cy} sweepAt={0.7} reflect={false} />
      <Brackets t={t} x={190} y={1920 * (cy - imgH / 2) - 30} w={700} h={1920 * imgH + 60} />
    </AbsoluteFill>
  );
};

const Lifestyle: React.FC<{ p: PromoProps; lead: number; len: number }> = ({ p, lead, len }) => {
  const t = useT(lead);
  const bars = 150 * iv(t, [0, 0.6], [0, 1], Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Graded id="golden_hour">
        <Img
          src={staticFile(`${p.dir}/${p.lifestyle.img}`)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: `${p.lifestyle.focusX * 100}% 50%`,
            scale: String(1.05 + 0.08 * (Math.max(0, t) / len)),
            transformOrigin: `${p.lifestyle.focusX * 100}% 45%`,
          }}
        />
      </Graded>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, transparent 55%, rgba(0,0,0,.75) 85%)" }} />
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: bars, background: "#000" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: bars, background: "#000" }} />
      <Fx id="blur_in" text={p.lifestyle.line} at={0.2} hold={len} lead={lead} y={0.62} scale={0.68} font={serif} look="gold" />
      <div style={{ position: "absolute", top: 1920 * 0.705, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: iv(t, [0.6, 1], [0, 1]) }}>
        <Mono style={{ color: "rgba(255,255,255,.8)" }}>Màu {p.colorName}</Mono>
      </div>
    </AbsoluteFill>
  );
};

const PriceVoucher: React.FC<{ p: PromoProps; lead: number; len: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const { fps } = useVideoConfig();
  const vAt = 3 * beat; // voucher lands on the 4th beat
  const dAt = 6 * beat; // the new price lands half a bar later
  const vs = spring({ frame: Math.max(0, (t - vAt) * fps), fps, config: { damping: 15, mass: 0.8 } });
  const ns = spring({ frame: Math.max(0, (t - dAt) * fps), fps, config: { damping: 11, mass: 0.7 } });
  const strike = iv(t, [dAt - 0.35, dAt], [0, 1], Easing.out(Easing.cubic));
  const final = p.price - p.voucher.off;
  const shine = iv(t, [vAt + 0.3, vAt + 1.4], [-30, 130]);
  return (
    <AbsoluteFill>
      <Bg p={p} k="price" t={t} />
      <Product src={`${p.dir}/bag_34.png`} aspect={ASPECT["bag_34.png"]} t={t} h={0.26} cy={0.2} sweepAt={0.4} reflect={false} />
      {/* listed price: strikes through and steps back when the voucher price arrives */}
      <div
        style={{
          position: "absolute",
          top: 1920 * iv(t, [dAt - 0.2, dAt + 0.3], [0.36, 0.345]),
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: iv(t, [0, 0.4], [0, 1]) * iv(t, [dAt - 0.2, dAt + 0.3], [1, 0.6]),
          transform: `scale(${iv(t, [dAt - 0.2, dAt + 0.3], [1, 0.62])})`,
        }}
      >
        <Mono style={{ marginBottom: 12 }}>Giá chỉ</Mono>
        <span style={{ position: "relative", fontFamily: sans, fontWeight: 800, fontSize: 132, color: "#fff", letterSpacing: "-0.02em", textShadow: "0 6px 24px rgba(0,0,0,.6)" }}>
          {vnd(p.price)}
          <span
            style={{
              position: "absolute",
              left: -10,
              top: "52%",
              height: 9,
              width: `${strike * 104}%`,
              background: "#e2463a",
              borderRadius: 6,
              transform: "rotate(-4deg)",
              boxShadow: "0 2px 10px rgba(0,0,0,.5)",
            }}
          />
        </span>
      </div>
      {/* voucher ticket */}
      <div
        style={{
          position: "absolute",
          top: 1920 * 0.575,
          left: 150,
          right: 150,
          height: 260,
          transform: `translateY(${(1 - vs) * 420}px) rotate(${(1 - vs) * -6}deg)`,
          opacity: Math.min(1, vs * 1.5),
          display: "flex",
          borderRadius: 26,
          background: "linear-gradient(135deg,#1a1712,#0c0b09)",
          border: `2px solid ${GOLD}`,
          boxShadow: `0 20px 60px rgba(0,0,0,.6), 0 0 40px rgba(214,183,122,${0.25 * vs})`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            width: 190,
            background: GOLD_GRAD,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRight: "4px dashed #0c0b09",
          }}
        >
          <div style={{ transform: "rotate(-90deg)", fontFamily: mono, fontWeight: 800, fontSize: 40, letterSpacing: "0.2em", color: "#16130d" }}>VOUCHER</div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 8 }}>
          <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 34, color: "rgba(255,255,255,.8)" }}>Giảm ngay</div>
          <div style={{ fontFamily: serif, fontWeight: 700, fontSize: 92, lineHeight: 1, background: GOLD_GRAD, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
            {p.voucher.off.toLocaleString("de-DE")}đ
          </div>
          <div style={{ fontFamily: mono, fontWeight: 800, fontSize: 40, letterSpacing: "0.12em", color: "#fff", padding: "6px 20px", border: "1.5px dashed rgba(255,255,255,.55)", borderRadius: 10 }}>
            {p.voucher.code}
          </div>
        </div>
        <AbsoluteFill style={{ background: `linear-gradient(110deg, transparent ${shine - 12}%, rgba(255,240,200,.35) ${shine}%, transparent ${shine + 12}%)`, pointerEvents: "none" }} />
      </div>
      {/* the price after the voucher */}
      <div
        style={{
          position: "absolute",
          top: 1920 * 0.455,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: Math.min(1, ns * 1.5),
          transform: `scale(${0.6 + 0.4 * ns})`,
        }}
      >
        <div style={{ fontFamily: sans, fontWeight: 600, fontSize: 40, color: "#fff", marginBottom: 6 }}>Chỉ còn</div>
        <div
          style={{
            fontFamily: sans,
            fontWeight: 800,
            fontSize: 150,
            lineHeight: 1,
            letterSpacing: "-0.02em",
            background: GOLD_GRAD,
            backgroundSize: "220% 100%",
            backgroundPosition: `${iv(t, [dAt, dAt + 1.6], [100, 0])}% 0`,
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
            filter: "drop-shadow(0 8px 30px rgba(0,0,0,.7))",
          }}
        >
          {vnd(final)}
        </div>
      </div>
      <div style={{ position: "absolute", top: 1920 * 0.728, left: 0, right: 0, textAlign: "center", opacity: iv(t, [vAt + 0.4, vAt + 0.8], [0, 1]) }}>
        <Mono style={{ color: "rgba(255,255,255,.75)", letterSpacing: "0.18em", fontSize: 26 }}>{p.voucher.note}</Mono>
      </div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ p: PromoProps; lead: number; len: number }> = ({ p, lead, len }) => {
  const t = useT(lead);
  const out = iv(t, [len - 0.5, len], [1, 0]);
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <Bg p={p} k="cta" t={t} />
      <Product src={`${p.dir}/bag_front.png`} aspect={ASPECT["bag_front.png"]} t={t} h={0.34} cy={0.36} sweepAt={0.3} enter="fade" />
      <div style={{ position: "absolute", top: 1920 * 0.555, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 18, opacity: iv(t, [0.2, 0.6], [0, 1]) }}>
        {p.swatches.map((c) => (
          <div key={c} style={{ width: 46, height: 46, borderRadius: 23, background: c, border: "2px solid rgba(255,255,255,.8)", boxShadow: "0 4px 14px rgba(0,0,0,.5)" }} />
        ))}
      </div>
      <Line text={`${p.colorName} · Sẵn hàng`} t={t - 0.25} y={0.59} size={44} weight={700} />
      <Fx id="gold_luxury" text={p.shop} at={0.4} hold={len} lead={lead} y={0.625} scale={1.1} />
      <Line text={p.site} t={t - 0.7} y={0.69} size={38} weight={400} font={mono} color={GOLD} style={{ letterSpacing: "0.25em" }} />
      <Line text={p.perks.join("  ·  ")} t={t - 0.9} y={0.722} size={24} weight={500} color="rgba(255,255,255,.75)" />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sound
const SFX = (p: PromoProps, start: Record<string, number>, beat: number): Hit[] => {
  const h: Hit[] = [
    { at: 0, file: "mk_1486", peak: 0, vol: 0.55 }, // tunnel woosh under the fly-in
    { at: start.title, file: "mk_2902", peak: 1.3, vol: 0.7 }, // title impact
    { at: start.life, file: "mk_1471", peak: 0.38, vol: 0.5 },
    { at: start.price, file: "mk_790", peak: 2.52, vol: 0.55 }, // riser into the price
    { at: start.price + 3 * beat, file: "mk_2353", peak: 0.88, vol: 0.5 }, // voucher glitter
    { at: start.price + 3 * beat, file: "mk_600", peak: 0.16, vol: 0.45 },
    { at: start.price + 6 * beat, file: "mk_1143", peak: 0.54, vol: 0.6 }, // new price
    { at: start.cta, file: "mk_2638", peak: 1.3, vol: 0.4 },
  ];
  p.features.forEach((f, i) => {
    h.push({ at: start[`feat${i}`], file: "mk_3120", peak: 0.12, vol: 0.45 });
    (f.chips ?? []).forEach((_, k) => h.push({ at: start[`feat${i}`] + k * beat, file: "mk_2568", peak: 0, vol: 0.35 }));
  });
  return h;
};

// ---------------------------------------------------------------- composition
const LuxPromo: React.FC<PromoProps> = (p) => {
  const { scenes, start, beat } = timeline(p);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Scenes
        scenes={scenes}
        render={(id, lead, len) => {
          if (id === "hook") return <Hook p={p} lead={lead} />;
          if (id === "title") return <Title p={p} lead={lead} len={len} />;
          if (id.startsWith("feat")) return <FeatureScene p={p} i={Number(id.slice(4))} lead={lead} len={len} />;
          if (id === "life") return <Lifestyle p={p} lead={lead} len={len} />;
          if (id === "price") return <PriceVoucher p={p} lead={lead} len={len} beat={beat} />;
          return <Cta p={p} lead={lead} len={len} />;
        }}
      />
      <Shell p={p} overlay={p.overlay ? { ...p.overlay, src: `${p.dir}/${p.overlay.src}` } : undefined} sfx={SFX(p, start, beat)} />
    </AbsoluteFill>
  );
};

// One composition for every product; the JSON's "style" picks the edit (default: gold luxury).
export const ProductPromo: React.FC<PromoProps | EditorialProps | KineticProps | FieldProps | CabinProps | ShowroomProps | CinemaProps | ImpactProps | GalaxyProps | BentoProps | ContourProps> = (p) =>
  p.style === "editorial" ? (
    <Editorial {...(p as EditorialProps)} />
  ) : p.style === "kinetic" ? (
    <Kinetic {...(p as KineticProps)} />
  ) : p.style === "field" ? (
    <Field {...(p as FieldProps)} />
  ) : p.style === "cabin" ? (
    <CabinPromo {...(p as CabinProps)} />
  ) : p.style === "showroom" ? (
    <Showroom {...(p as ShowroomProps)} />
  ) : p.style === "cinema" ? (
    <Cinema {...(p as CinemaProps)} />
  ) : p.style === "impact" ? (
    <Impact {...(p as ImpactProps)} />
  ) : p.style === "galaxy" ? (
    <Galaxy {...(p as GalaxyProps)} />
  ) : p.style === "bento" ? (
    <Bento {...(p as BentoProps)} />
  ) : p.style === "contour" ? (
    <Contour {...(p as ContourProps)} />
  ) : (
    <LuxPromo {...(p as PromoProps)} />
  );
