import React from "react";
import { AbsoluteFill, Easing, Img, spring, staticFile } from "remotion";
import { Graded, iv } from "../stylelab/fx";
import { loadGFont } from "../stylelab/gfonts";
import { BgVideo, Fx, PROMO_FPS, PROMO_SECONDS, Product, Scenes, Shell, useT, vnd, type BaseProps, type CSS, type Hit, type Scene } from "./kit";

// "Editorial colour-switch" promo: magazine layout (left-aligned type, big outlined index numbers),
// full-bleed photos of one colour alternating with studio shots of the other, accents that follow the colour on screen,
// and a checkout panel where the voucher is typed in. Cuts sit on the music's bars; the second drop lands on the price.
const head = loadGFont("unbounded").family;
const body = loadGFont("inter_tight").family;
const mono = loadGFont("space_mono").family;
const W = 1080;
const H = 1920;

type Color = { name: string; hex: string; accent: string; glow: string; cut: string; aspect: number };
type Feat = {
  kind: "photo" | "points" | "lens";
  color: number;
  title: string;
  sub: string;
  img?: string;
  focusX?: number;
  points?: [number, number, string][];
  lens?: [number, number, number]; // x, y on the cut-out (0..1) and zoom
};
export type EditorialProps = BaseProps & {
  brand: string;
  model: string;
  kicker: string;
  colors: Color[];
  features: Feat[];
  uses: string[];
  voucher: { code: string; off: number; note: string };
  perks: string[];
  site: string;
};

const timeline = (p: EditorialProps) => {
  const bar = (4 * 60) / p.music.bpm;
  const ftr = ["whip_right", "stripes_wipe", "split_diagonal", "push_right", "wipe_soft_up"];
  const s: Scene[] = [
    { id: "hook", len: 2 * bar, tr: "film_flash" },
    ...p.features.map((_, i) => ({ id: `feat${i}`, len: bar, tr: ftr[i % ftr.length] })),
    { id: "uses", len: bar, tr: "barn_door_h" },
    { id: "duo", len: 2 * bar, tr: "swipe_up_scale" },
    { id: "price", len: 3 * bar, tr: "dip_blur" },
  ];
  s.push({ id: "cta", len: PROMO_SECONDS - s.reduce((a, x) => a + x.len, 0), tr: "cut" });
  const start: Record<string, number> = {};
  s.reduce((a, x) => ((start[x.id] = a), a + x.len), 0);
  return { scenes: s, start, bar, beat: bar / 4 };
};

// ---------------------------------------------------------------- pieces
const rise = (t: number, d = 0.6) => ({
  opacity: iv(t, [0, d * 0.6], [0, 1]),
  transform: `translateY(${iv(t, [0, d], [30, 0], Easing.out(Easing.cubic))}px)`,
});

// Dark studio: a spotlight in the colour's accent, a floor glow, slow smoke.
const Studio: React.FC<{ p: EditorialProps; c: Color; t: number; from?: number }> = ({ p, c, t, from = 0 }) => (
  <AbsoluteFill style={{ background: "#09090b" }}>
    <AbsoluteFill style={{ opacity: 0.55, mixBlendMode: "screen" }}>
      <BgVideo src={`${p.dir}/bg_50956.mp4`} grade="carbon" t={t} from={from} zoom={0.04} />
    </AbsoluteFill>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 38% at 50% 44%, rgba(${c.glow},.30), transparent 70%)` }} />
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 12% at 50% 74%, rgba(${c.glow},.22), transparent 70%)` }} />
  </AbsoluteFill>
);

// Swatch + colour name, top-right: which colour is on screen.
const ColorTag: React.FC<{ c: Color; t: number }> = ({ c, t }) => (
  <div style={{ position: "absolute", top: 92, right: 160, display: "flex", alignItems: "center", gap: 16, ...rise(t) }}>
    <div style={{ width: 34, height: 34, borderRadius: 17, background: c.hex, border: "2px solid rgba(255,255,255,.85)" }} />
    <div style={{ fontFamily: mono, fontWeight: 700, fontSize: 28, letterSpacing: "0.22em", color: "#fff", textTransform: "uppercase" }}>{c.name}</div>
  </div>
);

// Editorial text block: outlined index number, accent rule, headline wiping in, sub line.
const Block: React.FC<{ t: number; idx?: string; title: string; sub?: string; c: Color; top: number }> = ({ t, idx, title, sub, c, top }) => (
  <div style={{ position: "absolute", top, left: 70, right: 150 }}>
    {idx ? (
      <div
        style={{
          fontFamily: head,
          fontWeight: 800,
          fontSize: 170,
          lineHeight: 0.9,
          color: "transparent",
          WebkitTextStroke: `2.5px ${c.accent}`,
          clipPath: `inset(0 ${iv(t, [0, 0.5], [100, 0], Easing.out(Easing.cubic))}% 0 0)`,
          marginBottom: 18,
        }}
      >
        {idx}
      </div>
    ) : null}
    <div style={{ width: 120 * iv(t, [0.1, 0.5], [0, 1], Easing.out(Easing.cubic)), height: 7, background: c.accent, marginBottom: 22 }} />
    <div
      style={{
        fontFamily: head,
        fontWeight: 800,
        fontSize: 60,
        lineHeight: 1.18,
        color: "#fff",
        clipPath: `inset(-20% ${iv(t, [0.15, 0.75], [100, 0], Easing.inOut(Easing.cubic))}% -20% 0)`,
        textShadow: "0 4px 22px rgba(0,0,0,.55)",
      }}
    >
      {title}
    </div>
    {sub ? (
      <div style={{ fontFamily: body, fontWeight: 400, fontSize: 38, color: "rgba(255,255,255,.8)", marginTop: 16, ...rise(t - 0.45) }}>{sub}</div>
    ) : null}
  </div>
);

const bagBox = (c: Color, h: number, cx: number, cy: number) => {
  const ph = h * H;
  const pw = ph * c.aspect;
  return { x: cx * W - pw / 2, y: cy * H - ph / 2, w: pw, h: ph };
};

// ---------------------------------------------------------------- scenes
const Hook: React.FC<{ p: EditorialProps; lead: number }> = ({ p, lead }) => {
  const t = useT(lead);
  const [a, b] = p.colors;
  const slide = (dir: number) => `translateX(${dir * (1 - spring({ frame: Math.max(0, t * PROMO_FPS), fps: PROMO_FPS, config: { damping: 18 } })) * 520}px)`;
  const split = iv(t, [0, 0.8], [50, 52], Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{ background: "#09090b" }}>
      <AbsoluteFill style={{ clipPath: `polygon(0 0, ${split + 6}% 0, ${split - 6}% 100%, 0 100%)` }}>
        <Studio p={p} c={a} t={t} />
      </AbsoluteFill>
      <AbsoluteFill style={{ clipPath: `polygon(${split + 6}% 0, 100% 0, 100% 100%, ${split - 6}% 100%)` }}>
        <Studio p={p} c={b} t={t} from={6} />
      </AbsoluteFill>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={(W * (split + 6)) / 100} y1={0} x2={(W * (split - 6)) / 100} y2={H} stroke="rgba(255,255,255,.55)" strokeWidth={2} />
      </svg>
      <AbsoluteFill style={{ transform: slide(-1) }}>
        <Product src={`${p.dir}/${a.cut}`} aspect={a.aspect} t={t} h={0.32} cx={0.29} cy={0.43} glow={a.glow} reflect={false} sweepAt={1.6} />
      </AbsoluteFill>
      <AbsoluteFill style={{ transform: slide(1) }}>
        <Product src={`${p.dir}/${b.cut}`} aspect={b.aspect} t={t} h={0.32} cx={0.71} cy={0.43} glow={b.glow} reflect={false} sweepAt={2.2} />
      </AbsoluteFill>
      <Fx id="scramble" text={p.brand} at={0.15} hold={4} lead={lead} y={0.098} scale={0.62} font={head} />
      <Fx id="outline_fill" text={p.model} at={0.6} hold={4} lead={lead} y={0.15} scale={1.45} font={head} />
      <Fx id="slide_up_words" text={p.kicker} at={1.3} hold={4} lead={lead} y={0.62} scale={0.62} font={body} />
      <div style={{ position: "absolute", top: H * 0.68, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 28, ...rise(t - 1.7) }}>
        {p.colors.map((c) => (
          <div key={c.name} style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: mono, fontWeight: 700, fontSize: 28, letterSpacing: "0.2em", color: "#fff" }}>
            <div style={{ width: 26, height: 26, borderRadius: 13, background: c.hex, border: "2px solid #fff" }} />
            {c.name.toUpperCase()}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

const PhotoFeat: React.FC<{ p: EditorialProps; f: Feat; i: number; lead: number; len: number }> = ({ p, f, i, lead, len }) => {
  const t = useT(lead);
  const c = p.colors[f.color];
  return (
    <AbsoluteFill>
      <Graded id="clarity">
        <Img
          src={staticFile(`${p.dir}/${f.img}`)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: `${(f.focusX ?? 0.5) * 100}% 50%`,
            scale: String(1.14 - 0.1 * iv(t, [0, len], [0, 1], Easing.linear)),
          }}
        />
      </Graded>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,.35) 0%, transparent 22%, transparent 38%, rgba(0,0,0,.85) 70%)" }} />
      <Block t={t} idx={String(i + 1).padStart(2, "0")} title={f.title} sub={f.sub} c={c} top={H * 0.5} />
      <ColorTag c={c} t={t} />
    </AbsoluteFill>
  );
};

const PointsFeat: React.FC<{ p: EditorialProps; f: Feat; i: number; lead: number; beat: number }> = ({ p, f, i, lead, beat }) => {
  const t = useT(lead);
  const c = p.colors[f.color];
  const box = bagBox(c, 0.36, 0.5, 0.43);
  const pts = f.points ?? [];
  return (
    <AbsoluteFill>
      <Studio p={p} c={c} t={t} from={i * 1.5} />
      <Product src={`${p.dir}/${c.cut}`} aspect={c.aspect} t={t} h={0.36} cy={0.43} glow={c.glow} reflect={false} sweepAt={0.4} />
      {pts.map(([x, y], k) => {
        const s = spring({ frame: Math.max(0, (t - 0.3 - k * beat) * PROMO_FPS), fps: PROMO_FPS, config: { damping: 12, mass: 0.6 } });
        const ring = ((t - 0.3 - k * beat) % 1.2) / 1.2;
        return (
          <div key={k} style={{ position: "absolute", left: box.x + x * box.w - 30, top: box.y + y * box.h - 30, width: 60, height: 60, transform: `scale(${s})` }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 30, border: `3px solid ${c.accent}`, transform: `scale(${1 + Math.max(0, ring) * 0.9})`, opacity: 1 - Math.max(0, ring) }} />
            <div
              style={{
                position: "absolute",
                inset: 6,
                borderRadius: 24,
                background: c.accent,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: head,
                fontWeight: 800,
                fontSize: 24,
                color: "#0b0b0d",
              }}
            >
              {k + 1}
            </div>
          </div>
        );
      })}
      <Block t={t} title={f.title} sub={f.sub} c={c} top={H * 0.115} />
      <div style={{ position: "absolute", top: H * 0.625, left: 140, right: 140, display: "flex", flexDirection: "column", gap: 18 }}>
        {pts.map(([, , label], k) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: body, fontWeight: 600, fontSize: 40, color: "#fff", ...rise(t - 0.3 - k * beat, 0.4) }}>
            <span style={{ fontFamily: head, fontWeight: 800, fontSize: 30, color: c.accent, width: 40 }}>{String(k + 1).padStart(2, "0")}</span>
            {label}
          </div>
        ))}
      </div>
      <ColorTag c={c} t={t} />
    </AbsoluteFill>
  );
};

// The bag centred, a magnifier on one detail.
const LensFeat: React.FC<{ p: EditorialProps; f: Feat; i: number; lead: number }> = ({ p, f, i, lead }) => {
  const t = useT(lead);
  const c = p.colors[f.color];
  const box = bagBox(c, 0.36, 0.5, 0.43);
  const [lx, ly, z] = f.lens ?? [0.5, 0.4, 2.5];
  const R = 190;
  const cx = W * 0.68;
  const cy = H * 0.6;
  const s = spring({ frame: Math.max(0, (t - 0.45) * PROMO_FPS), fps: PROMO_FPS, config: { damping: 14 } });
  const zz = z * (1 + 0.06 * iv(t, [0.5, 2], [0, 1]));
  const px = box.x + lx * box.w;
  const py = box.y + ly * box.h;
  return (
    <AbsoluteFill>
      <Studio p={p} c={c} t={t} from={i * 1.5} />
      <Product src={`${p.dir}/${c.cut}`} aspect={c.aspect} t={t} h={0.36} cy={0.43} glow={c.glow} reflect={false} sweepAt={1.2} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: s }}>
        <line x1={px} y1={py} x2={cx - R * 0.7} y2={cy - R * 0.7} stroke={c.accent} strokeWidth={3} />
        <circle cx={px} cy={py} r={10} fill={c.accent} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: cx - R,
          top: cy - R,
          width: 2 * R,
          height: 2 * R,
          borderRadius: R,
          overflow: "hidden",
          border: `4px solid ${c.accent}`,
          background: "#111",
          boxShadow: "0 20px 60px rgba(0,0,0,.6)",
          transform: `scale(${s})`,
        }}
      >
        <Img
          src={staticFile(`${p.dir}/${c.cut}`)}
          style={{ position: "absolute", width: box.w * zz, height: box.h * zz, left: R - lx * box.w * zz, top: R - ly * box.h * zz }}
        />
      </div>
      <Block t={t} title={f.title} sub={f.sub} c={c} top={H * 0.115} />
      <ColorTag c={c} t={t} />
    </AbsoluteFill>
  );
};

const Uses: React.FC<{ p: EditorialProps; lead: number; beat: number; len: number }> = ({ p, lead, beat, len }) => {
  const t = useT(lead);
  const c = p.colors[1];
  return (
    <AbsoluteFill>
      <Studio p={p} c={c} t={t} from={9} />
      <Product src={`${p.dir}/${c.cut}`} aspect={c.aspect} t={t} h={0.38} cy={0.46} glow={c.glow} reflect={false} sweepAt={0.8} enter="fade" />
      {p.uses.map((u, k) => (
        <Fx
          key={u}
          id="letter_drop"
          text={u}
          at={k * beat}
          hold={k === p.uses.length - 1 ? len - k * beat : beat}
          lead={lead}
          y={0.14}
          scale={1.2}
          font={head}
          accent={c.accent}
        />
      ))}
      <div style={{ position: "absolute", top: H * 0.7, left: 0, right: 0, textAlign: "center", fontFamily: mono, fontSize: 28, letterSpacing: "0.3em", color: "rgba(255,255,255,.8)", ...rise(t - 0.3) }}>
        {p.uses.join(" · ").toUpperCase()}
      </div>
      <ColorTag c={c} t={t} />
    </AbsoluteFill>
  );
};

const Duo: React.FC<{ p: EditorialProps; lead: number; len: number }> = ({ p, lead, len }) => {
  const t = useT(lead);
  return (
    <AbsoluteFill>
      <BgVideo src={`${p.dir}/bg_45355.mp4`} grade="carbon" dim={0.55} t={t} from={2} />
      {p.colors.map((c, k) => {
        const cx = k === 0 ? 0.29 : 0.71;
        return (
          <React.Fragment key={c.name}>
            <Product src={`${p.dir}/${c.cut}`} aspect={c.aspect} t={t - k * 0.25} h={0.3} cx={cx} cy={0.4} glow={c.glow} reflect={false} sweepAt={1 + k * 0.4} />
            <div style={{ position: "absolute", top: H * 0.57, left: W * cx - 200, width: 400, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, ...rise(t - 0.5 - k * 0.25) }}>
              <div style={{ width: 54, height: 54, borderRadius: 27, background: c.hex, border: "3px solid #fff", boxShadow: `0 0 24px rgba(${c.glow},.6)` }} />
              <div style={{ fontFamily: head, fontWeight: 800, fontSize: 46, color: "#fff" }}>{c.name}</div>
            </div>
          </React.Fragment>
        );
      })}
      <Fx id="mask_reveal" text={`Còn đủ ${p.colors.length} màu`} at={0.1} hold={len} lead={lead} y={0.13} scale={0.85} font={head} />
      <div style={{ position: "absolute", top: H * 0.7, left: 0, right: 0, textAlign: "center", fontFamily: mono, fontWeight: 700, fontSize: 28, letterSpacing: "0.3em", color: "rgba(255,255,255,.85)", ...rise(t - 1) }}>
        SẴN HÀNG TẠI {p.shop}
      </div>
    </AbsoluteFill>
  );
};

// Digits roll into place one after another.
const Roll: React.FC<{ text: string; t: number; style: CSS }> = ({ text, t, style }) => (
  <div style={{ display: "flex", ...style }}>
    {Array.from(text).map((ch, k) => {
      if (!/\d/.test(ch)) return <span key={k}>{ch}</span>;
      const d = Number(ch);
      const y = iv(t, [k * 0.05, k * 0.05 + 0.7], [d + 10, d], Easing.out(Easing.cubic));
      return (
        <span key={k} style={{ display: "inline-block", height: "1.1em", lineHeight: "1.1em", overflow: "hidden", position: "relative" }}>
          {/* the final digit, invisible, sizes the column to this font's glyph width */}
          <span style={{ visibility: "hidden" }}>{ch}</span>
          <span style={{ position: "absolute", left: 0, right: 0, top: 0, transform: `translateY(${-y * 1.1}em)`, display: "flex", flexDirection: "column", alignItems: "center" }}>
            {Array.from({ length: 21 }, (_, n) => (
              <span key={n} style={{ height: "1.1em", lineHeight: "1.1em" }}>
                {n % 10}
              </span>
            ))}
          </span>
        </span>
      );
    })}
  </div>
);

// Checkout panel: price, the code typed in, applied, then the total rolls in.
const Checkout: React.FC<{ p: EditorialProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const [a, b] = p.colors;
  const tType = 2 * beat;
  const tApply = 4 * beat;
  const tTotal = 8 * beat;
  const typed = p.voucher.code.slice(0, Math.max(0, Math.floor(iv(t, [tType, tType + 0.8], [0, p.voucher.code.length + 0.99], Easing.linear))));
  const applied = t >= tApply;
  const ok = spring({ frame: Math.max(0, (t - tApply) * PROMO_FPS), fps: PROMO_FPS, config: { damping: 12 } });
  const tot = spring({ frame: Math.max(0, (t - tTotal) * PROMO_FPS), fps: PROMO_FPS, config: { damping: 14 } });
  const row: CSS = { display: "flex", justifyContent: "space-between", alignItems: "center" };
  const label: CSS = { fontFamily: body, fontWeight: 500, fontSize: 38, color: "rgba(255,255,255,.75)" };
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "#09090b" }} />
      <AbsoluteFill style={{ opacity: 0.5, mixBlendMode: "screen" }}>
        <BgVideo src={`${p.dir}/bg_50956.mp4`} grade="carbon" t={t} from={4} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 25% at 32% 22%, rgba(${a.glow},.3), transparent 70%), radial-gradient(ellipse 45% 25% at 68% 22%, rgba(${b.glow},.3), transparent 70%)` }} />
      <Product src={`${p.dir}/${b.cut}`} aspect={b.aspect} t={t} h={0.25} cx={0.6} cy={0.235} glow={b.glow} reflect={false} sweepAt={0.5} />
      <Product src={`${p.dir}/${a.cut}`} aspect={a.aspect} t={t - 0.15} h={0.27} cx={0.41} cy={0.245} glow={a.glow} reflect={false} sweepAt={0.8} />
      <div
        style={{
          position: "absolute",
          top: H * 0.41,
          left: 140,
          right: 140,
          padding: "46px 48px",
          borderRadius: 34,
          background: "rgba(18,18,22,.72)",
          border: "1.5px solid rgba(255,255,255,.18)",
          backdropFilter: "blur(14px)",
          boxShadow: "0 30px 80px rgba(0,0,0,.55)",
          display: "flex",
          flexDirection: "column",
          gap: 30,
          ...rise(t, 0.5),
        }}
      >
        <div style={row}>
          <span style={label}>Giá</span>
          <span style={{ fontFamily: head, fontWeight: 800, fontSize: 50, color: "#fff" }}>{vnd(p.price)}</span>
        </div>
        <div style={{ ...row, gap: 18, ...rise(t - tType + 0.3, 0.4) }}>
          <div
            style={{
              flex: 1,
              height: 92,
              borderRadius: 18,
              border: `2px dashed ${applied ? a.accent : "rgba(255,255,255,.45)"}`,
              display: "flex",
              alignItems: "center",
              padding: "0 26px",
              fontFamily: mono,
              fontWeight: 700,
              fontSize: 42,
              letterSpacing: "0.12em",
              color: "#fff",
            }}
          >
            {typed || <span style={{ color: "rgba(255,255,255,.35)", fontSize: 32, letterSpacing: "0.05em" }}>Mã giảm giá</span>}
            {!applied && Math.floor(t * 2.4) % 2 === 0 ? <span style={{ width: 4, height: 46, background: "#fff", marginLeft: 6 }} /> : null}
          </div>
          <div
            style={{
              height: 92,
              padding: "0 30px",
              borderRadius: 18,
              display: "flex",
              alignItems: "center",
              fontFamily: body,
              fontWeight: 800,
              fontSize: 32,
              color: applied ? "#0b0b0d" : "#fff",
              background: applied ? `linear-gradient(110deg, ${a.accent}, ${b.accent})` : "rgba(255,255,255,.12)",
              transform: `scale(${applied ? 0.9 + 0.1 * ok : 1})`,
            }}
          >
            {applied ? "✓ ĐÃ ÁP DỤNG" : "ÁP DỤNG"}
          </div>
        </div>
        <div style={{ ...row, opacity: ok, transform: `translateY(${(1 - ok) * 20}px)` }}>
          <span style={label}>Voucher {p.voucher.code}</span>
          <span style={{ fontFamily: head, fontWeight: 800, fontSize: 46, color: a.accent }}>−{vnd(p.voucher.off)}</span>
        </div>
        <div style={{ height: 1.5, background: "rgba(255,255,255,.2)", opacity: ok }} />
        <div style={{ ...row, opacity: Math.min(1, tot * 1.5) }}>
          <span style={{ ...label, color: "#fff", fontWeight: 700 }}>Chỉ còn</span>
          <Roll
            text={vnd(p.price - p.voucher.off)}
            t={t - tTotal}
            style={{
              fontFamily: head,
              fontWeight: 800,
              fontSize: 76,
              lineHeight: 1.1,
              color: "#fff",
              filter: `drop-shadow(-6px 0 18px rgba(${a.glow},.6)) drop-shadow(6px 0 18px rgba(${b.glow},.6))`, // on the whole number: a text-shadow gets boxed by each digit's clip
              transform: `scale(${0.85 + 0.15 * tot})`,
              transformOrigin: "100% 50%",
            }}
          />
        </div>
      </div>
      <div style={{ position: "absolute", top: H * 0.715, left: 0, right: 0, textAlign: "center", fontFamily: mono, fontSize: 26, letterSpacing: "0.22em", color: "rgba(255,255,255,.75)", ...rise(t - tApply) }}>
        {p.voucher.note.toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ p: EditorialProps; lead: number; len: number }> = ({ p, lead, len }) => {
  const t = useT(lead);
  const [a, b] = p.colors;
  return (
    <AbsoluteFill style={{ opacity: iv(t, [len - 0.5, len], [1, 0]) }}>
      <AbsoluteFill style={{ background: "#09090b" }} />
      <BgVideo src={`${p.dir}/bg_45355.mp4`} grade="carbon" dim={0.6} t={t} from={6} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 40% 22% at 40% 40%, rgba(${a.glow},.28), transparent 70%), radial-gradient(ellipse 40% 22% at 60% 40%, rgba(${b.glow},.28), transparent 70%)` }} />
      <Product src={`${p.dir}/${b.cut}`} aspect={b.aspect} t={t} h={0.3} cx={0.6} cy={0.35} glow={b.glow} reflect={false} enter="fade" sweepAt={0.4} />
      <Product src={`${p.dir}/${a.cut}`} aspect={a.aspect} t={t - 0.1} h={0.32} cx={0.41} cy={0.36} glow={a.glow} reflect={false} enter="fade" sweepAt={0.7} />
      <Fx id="split_line" text={`${p.brand} ${p.model}`} at={0.2} hold={len} lead={lead} y={0.54} scale={0.62} font={head} accent={a.accent} />
      <div style={{ position: "absolute", top: H * 0.638, left: 0, right: 0, textAlign: "center", fontFamily: body, fontWeight: 700, fontSize: 40, color: "#fff", ...rise(t - 0.5) }}>
        {p.colors.map((c) => c.name).join(" · ")} · Sẵn hàng
      </div>
      <div style={{ position: "absolute", top: H * 0.68, left: 0, right: 0, textAlign: "center", fontFamily: mono, fontWeight: 700, fontSize: 36, letterSpacing: "0.3em", color: a.accent, ...rise(t - 0.8) }}>
        {p.site}
      </div>
      <div style={{ position: "absolute", top: H * 0.716, left: 140, right: 140, textAlign: "center", fontFamily: body, fontWeight: 500, fontSize: 26, color: "rgba(255,255,255,.75)", ...rise(t - 1.1) }}>
        {p.perks.join("  ·  ")}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sound
const SFX = (p: EditorialProps, start: Record<string, number>, beat: number): Hit[] => {
  const h: Hit[] = [
    { at: 0.2, file: "mk_2595", peak: 0.3, vol: 0.35 }, // scramble glitch
    { at: start.feat0, file: "mk_1144", peak: 3.5, vol: 0.45 }, // riser into the first drop
    { at: start.feat0, file: "mk_2909", peak: 2.04, vol: 0.3 }, // stacks with riser, shutter and the drop
    { at: start.uses, file: "mk_166", peak: 0.28, vol: 0.4 },
    { at: start.duo, file: "mk_1490", peak: 0.72, vol: 0.4 },
    { at: start.price, file: "mk_2909", peak: 2.04, vol: 0.42 }, // second drop
    { at: start.price + 2 * beat, file: "mk_1376", peak: 0, vol: 0.45 }, // typing the code
    { at: start.price + 4 * beat, file: "mk_2870", peak: 0.02, vol: 0.5 }, // applied
    { at: start.price + 8 * beat, file: "mk_933", peak: 0.2, vol: 0.45 }, // total
    { at: start.cta, file: "mk_2350", peak: 0.82, vol: 0.4 },
  ];
  p.features.forEach((f, i) => {
    const at = start[`feat${i}`];
    if (f.kind === "photo") h.push({ at, file: "mk_1430", peak: 0.14, vol: 0.5 }); // shutter on every photo
    else h.push({ at, file: "mk_1490", peak: 0.72, vol: 0.35 });
    (f.points ?? []).forEach((_, k) => h.push({ at: at + 0.3 + k * beat, file: "mk_2364", peak: 0, vol: 0.3 }));
  });
  p.uses.forEach((_, k) => h.push({ at: start.uses + k * beat, file: "mk_175", peak: 0.48, vol: 0.3 }));
  return h;
};

export const Editorial: React.FC<EditorialProps> = (p) => {
  const { scenes, start, beat } = timeline(p);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <Scenes
        scenes={scenes}
        render={(id, lead, len) => {
          if (id === "hook") return <Hook p={p} lead={lead} />;
          if (id.startsWith("feat")) {
            const i = Number(id.slice(4));
            const f = p.features[i];
            if (f.kind === "points") return <PointsFeat p={p} f={f} i={i} lead={lead} beat={beat} />;
            if (f.kind === "lens") return <LensFeat p={p} f={f} i={i} lead={lead} />;
            return <PhotoFeat p={p} f={f} i={i} lead={lead} len={len} />;
          }
          if (id === "uses") return <Uses p={p} lead={lead} beat={beat} len={len} />;
          if (id === "duo") return <Duo p={p} lead={lead} len={len} />;
          if (id === "price") return <Checkout p={p} lead={lead} beat={beat} />;
          return <Cta p={p} lead={lead} len={len} />;
        }}
      />
      <Shell p={p} overlay={{ src: `${p.dir}/bg_48495.mp4`, opacity: 0.35, loop: 7 }} sfx={SFX(p, start, beat)} />
    </AbsoluteFill>
  );
};
