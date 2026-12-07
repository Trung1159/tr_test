import React from "react";
import { AbsoluteFill, Easing, Img, spring, staticFile } from "remotion";
import { Graded, LOOKS, TRANSITIONS, iv } from "../stylelab/fx";
import { loadGFont } from "../stylelab/gfonts";
import { BgVideo, Fx, PROMO_FPS, PROMO_SECONDS, Scenes, Shell, useT, vnd, type BaseProps, type CSS, type Hit, type Scene } from "./kit";

// "Kinetic paper" promo: bright paper / acid-lime stages that cut to real footage, giant condensed words behind a
// dead-centre product that bops on every beat, and a swallow that swoops across
// the frame as the signature transition (it is the brand's logo). The music's drop lands on the product name.
const head = loadGFont("anton").family;
const body = loadGFont("bricolage_grotesque").family;
const W = 1080;
const H = 1920;
const LIME = "#c6ff3d";
const INK = "#0f0f0f";
const PAPER = "#f3f1ea";
const CY = 0.45; // product centre (vertical) in feature scenes; horizontally always dead centre
const BH = 0.32; // product height in feature scenes
const GY = 0.255; // giant words sit on one line just behind the top of the product, so they stay readable
Object.assign(LOOKS, { ink_plain: { color: INK, shadow: "none" } });

type Cut = { file: string; aspect: number; logo?: [number, number] };
type Feat = {
  stage: "video" | "paper" | "lime" | "ink";
  bg?: string;
  grade?: string;
  from?: number;
  wash?: string; // a flat colour over the footage so the words read
  giant: string[];
  size: number; // font size of the giant words
  cut: string;
  fx: string;
  title: string;
  sub: string;
  extra?: "rain" | "rings" | "zip" | "waves";
  dark?: boolean; // dark background → white type
};
export type KineticProps = BaseProps & {
  brand: string;
  model: string;
  kicker: string;
  cuts: Record<string, Cut>;
  hook: { top: string; box: string; bottom: string };
  features: Feat[];
  life: { img: string; label: string }[];
  voucher: { code: string; off: number; note: string };
  perks: string[];
  site: string;
};

const timeline = (p: KineticProps) => {
  const bar = (4 * 60) / p.music.bpm;
  // fast cut: one feature every 2 beats, hard cuts / whips on the beat; the swallow only on bar-long scenes
  const ftr = ["cut", "whip_diag", "cut", "flash_quick", "cut", "shake_cut"];
  const s: Scene[] = [
    { id: "hook", len: bar, tr: "swallow" }, // the drop lands on the cut into the title
    { id: "title", len: bar, tr: "wave_wipe_right" },
    ...p.features.map((_, i) => ({ id: `feat${i}`, len: bar / 2, tr: ftr[i % ftr.length] })),
    { id: "life", len: bar, tr: "swallow" },
    { id: "price", len: 2 * bar, tr: "wave_wipe_down" },
  ];
  s.push({ id: "cta", len: (p.seconds ?? PROMO_SECONDS) - s.reduce((a, x) => a + x.len, 0), tr: "cut" });
  const start: Record<string, number> = {};
  s.reduce((a, x) => ((start[x.id] = a), a + x.len), 0);
  return { scenes: s, start, bar, beat: bar / 4 };
};

// ---------------------------------------------------------------- swallow
// Top-down swallow, facing right: swept wings, forked tail (viewBox 0 0 180 120).
const SWALLOW =
  "M178 60 Q165 50 140 54 Q110 30 55 2 Q95 40 105 56 L70 56 L18 30 L50 60 L18 90 L70 64 L105 64 Q95 80 55 118 Q110 90 140 66 Q165 70 178 60 Z";
const Bird: React.FC<{ x: number; y: number; size: number; angle: number; t: number; color?: string }> = ({ x, y, size, angle, t, color = INK }) => {
  const flap = 0.55 + 0.45 * Math.abs(Math.sin(t * Math.PI * 7));
  return (
    <svg
      viewBox="0 0 180 120"
      width={size}
      height={(size * 120) / 180}
      style={{ position: "absolute", left: x - size / 2, top: y - (size * 60) / 180, transform: `rotate(${angle}deg) scaleY(${flap})`, overflow: "visible" }}
    >
      <path d={SWALLOW} fill={color} />
    </svg>
  );
};

// The signature transition: a lime band with the swallow at its front sweeps from bottom-left to top-right,
// revealing the next scene behind it.
const L45 = (W + H) * Math.SQRT1_2; // length of the 45° gradient line
TRANSITIONS.swallow = (p) => {
  const k = Easing.bezier(0.5, 0, 0.3, 1)(Math.min(1, Math.max(0, p)));
  const pos = -12 + 124 * k; // % along the gradient line
  const m = `linear-gradient(45deg, #000 ${pos - 9}%, transparent ${pos - 8.9}%)`;
  const f = pos / 100 - 0.5;
  const bx = W / 2 + f * L45 * Math.SQRT1_2;
  const by = H / 2 - f * L45 * Math.SQRT1_2;
  return {
    b: { maskImage: m, WebkitMaskImage: m },
    over: (
      <AbsoluteFill style={{ pointerEvents: "none", zIndex: 50 }}>
        <AbsoluteFill style={{ background: `linear-gradient(45deg, transparent ${pos - 9}%, ${LIME} ${pos - 9}%, ${LIME} ${pos}%, transparent ${pos}%)` }} />
        <Bird x={bx} y={by} size={260} angle={-45} t={p * 0.45} />
      </AbsoluteFill>
    ),
  };
};

// ---------------------------------------------------------------- pieces
const rise = (t: number, d = 0.5): CSS => ({
  opacity: iv(t, [0, d * 0.6], [0, 1]),
  transform: `translateY(${iv(t, [0, d], [28, 0], Easing.out(Easing.cubic))}px)`,
});
const sp = (t: number, damping = 13, mass = 0.7) => spring({ frame: Math.max(0, t * PROMO_FPS), fps: PROMO_FPS, config: { damping, mass } });

const Stage: React.FC<{ kind: Feat["stage"]; p: KineticProps; f?: Feat; t: number }> = ({ kind, p, f, t }) => {
  if (kind === "video" && f?.bg)
    return (
      <AbsoluteFill>
        <BgVideo src={`${p.dir}/${f.bg}`} grade={f.grade ?? "clean_feed"} t={t} from={f.from ?? 0} zoom={0.08} />
        {f.wash ? <AbsoluteFill style={{ background: f.wash }} /> : null}
      </AbsoluteFill>
    );
  const bg = kind === "lime" ? LIME : kind === "ink" ? "#151515" : PAPER;
  return (
    <AbsoluteFill style={{ background: bg }}>
      {/* soft paper light: brighter in the middle */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 55% at 50% 45%, rgba(255,255,255,.35), transparent 70%)", mixBlendMode: "soft-light" }} />
    </AbsoluteFill>
  );
};

// Wavy lines like the bag's quilting, drawn in and drifting.
const Waves: React.FC<{ t: number; color: string; opacity: number; n?: number; amp?: number; width?: number }> = ({ t, color, opacity, n = 9, amp = 70, width = 7 }) => {
  const draw = iv(t, [0, 0.9], [0, 1], Easing.inOut(Easing.cubic));
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity }}>
      {Array.from({ length: n }, (_, j) => {
        const y0 = (H * (j + 0.5)) / n;
        const pts = Array.from({ length: 31 }, (_, s) => {
          const x = (s / 30) * (W + 200) - 100;
          return `${x.toFixed(1)},${(y0 + amp * Math.sin((x / W) * Math.PI * 2.2 + j * 0.9 + t * 1.1)).toFixed(1)}`;
        });
        return <polyline key={j} points={pts.join(" ")} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />;
      })}
    </svg>
  );
};

// Giant condensed words behind the product: letters slam in one after another, then drift.
const Giant: React.FC<{ lines: string[]; t: number; size: number; color: string; y?: number; stroke?: string; soft?: boolean }> = ({ lines, t, size, color, y = 0.47, stroke, soft }) => {
  let n = 0;
  return (
    <div
      style={{
        position: "absolute",
        left: -200,
        right: -200,
        top: y * H,
        transform: `translateY(-50%) translateX(${(t - 1) * -14}px)`,
        textAlign: "center",
        fontFamily: head,
        fontSize: size,
        lineHeight: 1.02,
        color: stroke ? "transparent" : color,
        WebkitTextStroke: stroke,
        whiteSpace: "nowrap",
      }}
    >
      {lines.map((ln, li) => (
        <div key={li}>
          {Array.from(ln.normalize("NFC")).map((c, i) => {
            const k = soft ? iv(t, [n * 0.04, n * 0.04 + 0.6], [0, 1]) : sp(t - n++ * 0.035, 12, 0.5);
            if (soft) n++;
            return (
              <span
                key={i}
                style={{
                  display: "inline-block",
                  opacity: Math.min(1, k * 1.6),
                  transform: soft ? undefined : `translateY(${(1 - k) * 0.35}em) scale(${1 + (1 - k) * 0.5})`,
                  filter: soft ? `blur(${(1 - k) * 18}px)` : undefined,
                }}
              >
                {c === " " ? " " : c}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

// The product, always dead centre: slams in, then bops on every beat.
const Bag: React.FC<{ p: KineticProps; cut: string; t: number; h: number; cy?: number; beat: number; rim?: string; shadow?: boolean }> = ({
  p,
  cut,
  t,
  h,
  cy = 0.48,
  beat,
  rim,
  shadow = true,
}) => {
  const c = p.cuts[cut];
  const ph = h * H;
  const pw = ph * c.aspect;
  const s = sp(t, 11, 0.6);
  const k = (Math.max(0, t - 0.3) % beat) / beat;
  const bop = t > 0.3 ? 1 + 0.022 * Math.max(0, 1 - k * 4) : 1;
  const url = staticFile(`${p.dir}/${c.file}`);
  const sweep = iv(t, [0.35, 1.2], [-40, 140], Easing.inOut(Easing.cubic));
  const mask: CSS = { WebkitMaskImage: `url(${url})`, WebkitMaskSize: "100% 100%", maskImage: `url(${url})`, maskSize: "100% 100%" };
  return (
    <div
      style={{
        position: "absolute",
        left: W / 2 - pw / 2,
        top: cy * H - ph / 2,
        width: pw,
        height: ph,
        opacity: Math.min(1, s * 2),
        transform: `scale(${(1.35 - 0.35 * s) * bop}) rotate(${(1 - s) * -8}deg)`,
      }}
    >
      {shadow ? (
        <div style={{ position: "absolute", left: "8%", right: "8%", bottom: -ph * 0.035, height: ph * 0.07, borderRadius: "50%", background: "rgba(0,0,0,.28)", filter: "blur(18px)" }} />
      ) : null}
      <Img
        src={url}
        style={{ position: "absolute", inset: 0, width: pw, height: ph, filter: rim ? `drop-shadow(0 0 3px ${rim}) drop-shadow(0 0 26px ${rim})` : "drop-shadow(0 24px 30px rgba(0,0,0,.28))" }}
      />
      <div style={{ position: "absolute", inset: 0, ...mask, background: `linear-gradient(105deg, transparent ${sweep - 16}%, rgba(255,255,255,.4) ${sweep}%, transparent ${sweep + 16}%)`, mixBlendMode: "screen" }} />
    </div>
  );
};
const bagBox = (p: KineticProps, cut: string, h: number, cy = 0.48) => {
  const ph = h * H;
  const pw = ph * p.cuts[cut].aspect;
  return { x: W / 2 - pw / 2, y: cy * H - ph / 2, w: pw, h: ph };
};

const Sub: React.FC<{ text: string; t: number; y: number; dark: boolean; size?: number }> = ({ text, t, y, dark, size = 40 }) => (
  <div
    style={{
      position: "absolute",
      top: y * H,
      left: 140,
      right: 140,
      textAlign: "center",
      fontFamily: body,
      fontWeight: 400,
      fontSize: size,
      lineHeight: 1.25,
      color: dark ? "rgba(255,255,255,.92)" : "rgba(15,15,15,.82)",
      textShadow: dark ? "0 2px 14px rgba(0,0,0,.55)" : "none",
      ...rise(t),
    }}
  >
    {text}
  </div>
);

// ---------------------------------------------------------------- scenes
const Hook: React.FC<{ p: KineticProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  // the swallow crosses the frame on a wave, leaving a lime trail
  const at = (u: number) => ({ x: -160 + (u / 0.95) * (W + 320), y: H * 0.33 + Math.sin((u / 0.95) * Math.PI * 2) * 120 });
  const trail = Array.from({ length: 24 }, (_, k) => at(Math.max(0, t - 0.32 + (k / 23) * 0.32)));
  const b = at(t);
  const nx = at(t + 0.02);
  const slam = sp(t - beat, 9, 0.6);
  return (
    <AbsoluteFill>
      <Stage kind="paper" p={p} t={t} />
      <Giant lines={["6"]} t={t} size={1500} color={LIME} y={0.5} />
      <Bag p={p} cut="c1" t={t - 0.08} h={0.36} cy={0.45} beat={beat} />
      {t < 1.1 ? (
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <polyline points={trail.map((q) => `${q.x},${q.y}`).join(" ")} fill="none" stroke={LIME} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />
        </svg>
      ) : null}
      {t < 1.1 ? <Bird x={b.x} y={b.y} size={190} angle={(Math.atan2(nx.y - b.y, nx.x - b.x) * 180) / Math.PI} t={t} /> : null}
      <div style={{ position: "absolute", top: H * 0.115, left: 0, right: 0, textAlign: "center", fontFamily: body, fontWeight: 800, fontSize: 64, color: INK, ...rise(t - 0.05, 0.35) }}>
        {p.hook.top}
      </div>
      <div style={{ position: "absolute", top: H * 0.165, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            background: INK,
            color: LIME,
            fontFamily: head,
            fontSize: 112,
            lineHeight: 1.05,
            padding: "10px 34px 6px",
            borderRadius: 18,
            transform: `scale(${2.2 - 1.2 * slam}) rotate(${-3 - 6 * (1 - slam)}deg)`,
            opacity: Math.min(1, slam * 3),
          }}
        >
          {p.hook.box}
        </div>
      </div>
      <Sub text={p.hook.bottom} t={t - 2 * beat} y={0.665} dark={false} size={38} />
    </AbsoluteFill>
  );
};

const Title: React.FC<{ p: KineticProps; lead: number; len: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const box = bagBox(p, "c3", 0.36, CY);
  const [lx, ly] = p.cuts.c3.logo ?? [0.83, 0.88];
  const px = box.x + lx * box.w;
  const py = box.y + ly * box.h;
  const shake = t < 0.25 ? Math.sin(t * 90) * 14 * (1 - t / 0.25) : 0;
  const call = sp(t - 2 * beat, 12, 0.6);
  const ring = ((t - 2 * beat) % 1) / 1;
  return (
    <AbsoluteFill style={{ transform: `translate(${shake}px, ${-shake * 0.6}px)` }}>
      <Stage kind="lime" p={p} t={t} />
      <Waves t={t} color={INK} opacity={0.1} />
      <Giant lines={[p.model.toUpperCase()]} t={t} size={250} color={INK} y={0.235} />
      <Bag p={p} cut="c3" t={t} h={0.36} cy={CY} beat={beat} />
      <div style={{ position: "absolute", top: H * 0.112, left: 0, right: 0, textAlign: "center", fontFamily: body, fontWeight: 800, fontSize: 72, letterSpacing: "0.32em", color: INK, ...rise(t - 0.15, 0.4) }}>
        {p.brand}
      </div>
      {/* logo call-out: the swallow on the bag */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: call }}>
        <circle cx={px} cy={py} r={34 + 30 * Math.max(0, ring)} fill="none" stroke={INK} strokeWidth={4} opacity={1 - Math.max(0, ring)} />
        <circle cx={px} cy={py} r={30} fill="none" stroke={LIME} strokeWidth={6} />
        <line x1={px} y1={py + 34} x2={px} y2={H * 0.625} stroke={INK} strokeWidth={4} />
      </svg>
      <div style={{ position: "absolute", top: H * 0.625, left: px - 200, width: 400, display: "flex", justifyContent: "center", transform: `scale(${call})` }}>
        <div style={{ background: INK, color: LIME, fontFamily: body, fontWeight: 800, fontSize: 34, padding: "10px 24px", borderRadius: 30 }}>logo chim én</div>
      </div>
      <div style={{ position: "absolute", top: H * 0.665, left: 0, right: 0, textAlign: "center", fontFamily: head, fontSize: 80, color: INK, ...rise(t - 0.35) }}>
        {p.kicker.toUpperCase()}
      </div>
      <Sub text="Chống nước · Chống sốc · Tối giản" t={t - 0.6} y={0.72} dark={false} size={36} />
    </AbsoluteFill>
  );
};

const Feature: React.FC<{ p: KineticProps; f: Feat; i: number; lead: number; beat: number }> = ({ p, f, i, lead, beat }) => {
  const t = useT(lead);
  const dark = f.dark ?? f.stage === "ink";
  const ink = !dark;
  const giantColor = dark ? "#fff" : INK;
  const box = bagBox(p, f.cut, BH, CY);
  return (
    <AbsoluteFill>
      <Stage kind={f.stage} p={p} f={f} t={t} />
      {f.extra === "waves" ? <Waves t={t} color={LIME} opacity={0.55} n={11} amp={60} width={5} /> : null}
      {f.stage === "lime" || f.stage === "paper" ? <Waves t={t} color={INK} opacity={0.06} /> : null}
      <Giant lines={[f.giant.join(" ")]} t={t} size={Math.min(f.size, 1000 / (0.5 * f.giant.join(" ").length))} color={giantColor} y={GY} stroke={f.stage === "ink" ? `4px ${LIME}` : undefined} soft={f.extra === "rain" || f.cut === "c2"} />
      {f.extra === "rings"
        ? [0, 1].map((k) => {
            const u = (t - 0.15 - k * beat) / 0.6;
            if (u < 0 || u > 1) return null;
            return (
              <div
                key={k}
                style={{
                  position: "absolute",
                  left: W / 2 - 300,
                  top: H * CY - 300,
                  width: 600,
                  height: 600,
                  borderRadius: 300,
                  border: `10px solid ${LIME}`,
                  transform: `scale(${0.6 + u * 0.9})`,
                  opacity: 1 - u,
                }}
              />
            );
          })
        : null}
      <Bag p={p} cut={f.cut} t={t} h={BH} cy={CY} beat={beat} rim={f.stage === "ink" ? "rgba(198,255,61,.55)" : undefined} shadow={f.stage !== "video"} />
      {f.extra === "rain" ? <Rain t={t} /> : null}
      {f.extra === "zip" ? <Zipper t={t} y={box.y - 70} /> : null}
      <Fx id={f.fx} text={f.title} at={0.05} hold={1.6} lead={lead} y={0.625} scale={0.7} font={body} look={ink ? "ink_plain" : "white"} accent={LIME} />
    </AbsoluteFill>
  );
};

// Light rain streaks in front of everything.
const Rain: React.FC<{ t: number }> = ({ t }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.5 }}>
    {Array.from({ length: 70 }, (_, k) => {
      const x = (k * 157.3) % W;
      const sp0 = 1500 + ((k * 37) % 500);
      const y = (((k * 271) % H) + t * sp0) % (H + 200) - 100;
      return <line key={k} x1={x} y1={y} x2={x - 10} y2={y + 70} stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />;
    })}
  </svg>
);

// A zipper closing left → right above the bag: teeth, then the pull.
const Zipper: React.FC<{ t: number; y: number }> = ({ t, y }) => {
  const k = iv(t, [0.1, 0.6], [0, 1], Easing.inOut(Easing.cubic));
  const x = 90 + k * (W - 180);
  return (
    <div style={{ position: "absolute", left: 90, top: y, width: W - 180, height: 46 }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 10, background: `repeating-linear-gradient(90deg, ${INK} 0 14px, transparent 14px 22px)`, clipPath: `inset(0 ${100 - k * 100}% 0 0)` }} />
      <div style={{ position: "absolute", top: 19, left: 0, right: 0, height: 8, background: "rgba(15,15,15,.25)", borderRadius: 4 }} />
      <div style={{ position: "absolute", left: x - 90 - 26, top: -18, width: 52, height: 110, borderRadius: 16, background: INK, border: `5px solid ${LIME}` }} />
    </div>
  );
};

const Life: React.FC<{ p: KineticProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const rot = [-5, 4, -2];
  return (
    <AbsoluteFill>
      <Stage kind="paper" p={p} t={t} />
      <Waves t={t} color={INK} opacity={0.06} />
      {p.life.map((l, k) => {
        const at = k * beat;
        const s = sp(t - at, 12, 0.6);
        if (t < at) return null;
        return (
          <div
            key={l.img}
            style={{
              position: "absolute",
              left: W / 2 - 400,
              top: H * 0.47 - 470,
              width: 800,
              padding: "26px 26px 0",
              background: "#fff",
              borderRadius: 8,
              boxShadow: "0 30px 60px rgba(0,0,0,.25)",
              transform: `translateY(${(1 - s) * 300}px) scale(${1.25 - 0.25 * s}) rotate(${rot[k] * s}deg)`,
              opacity: Math.min(1, s * 3),
            }}
          >
            {/* Graded fills its parent absolutely: give it a sized box so the label sits under the photo */}
            <div style={{ position: "relative", width: 748, height: 748, overflow: "hidden" }}>
              <Graded id="clean_feed">
                <Img src={staticFile(`${p.dir}/${l.img}`)} style={{ width: 748, height: 748, objectFit: "cover", display: "block" }} />
              </Graded>
            </div>
            <div style={{ height: 130, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: head, fontSize: 70, color: INK }}>{l.label}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", top: H * 0.12, left: 0, right: 0, display: "flex", justifyContent: "center", ...rise(t) }}>
        <div style={{ background: INK, color: LIME, fontFamily: body, fontWeight: 800, fontSize: 46, padding: "12px 30px", borderRadius: 40 }}>Đeo hợp mọi lịch trình</div>
      </div>
    </AbsoluteFill>
  );
};

const Price: React.FC<{ p: KineticProps; lead: number; beat: number }> = ({ p, lead, beat }) => {
  const t = useT(lead);
  const tCut = beat;
  const tCode = 3 * beat;
  const tNew = 4 * beat;
  const strike = iv(t, [tCut, tCut + 0.35], [0, 1], Easing.out(Easing.cubic));
  const bx = -120 + iv(t, [tCut - 0.05, tCut + 0.45], [0, 1], Easing.linear) * (W + 240);
  const code = sp(t - tCode, 9, 0.6);
  const nw = sp(t - tNew, 10, 0.7);
  const priceY = H * 0.41;
  return (
    <AbsoluteFill>
      <Stage kind="paper" p={p} t={t} />
      <Waves t={t} color={INK} opacity={0.06} />
      <Bag p={p} cut="c3" t={t} h={0.23} cy={0.235} beat={beat} />
      <div style={{ position: "absolute", top: priceY - 30, left: 0, right: 0, textAlign: "center", fontFamily: body, fontWeight: 800, fontSize: 34, letterSpacing: "0.3em", color: "rgba(15,15,15,.6)", ...rise(t) }}>GIÁ</div>
      <div
        style={{
          position: "absolute",
          top: priceY + 20,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: head,
          fontSize: 150 - 40 * strike,
          lineHeight: 1,
          color: strike > 0.5 ? "rgba(15,15,15,.45)" : INK,
          ...rise(t, 0.4),
        }}
      >
        <span style={{ position: "relative", display: "inline-block" }}>
          {vnd(p.price)}
          <span style={{ position: "absolute", left: -10, right: -10, top: "50%", height: 14, marginTop: -7, background: LIME, transform: `scaleX(${strike})`, transformOrigin: "0 50%", boxShadow: `0 0 0 3px ${INK}` }} />
        </span>
      </div>
      {t > tCut - 0.05 && t < tCut + 0.5 ? <Bird x={bx} y={priceY + 95} size={170} angle={0} t={t} /> : null}
      <div style={{ position: "absolute", top: H * 0.488, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            background: LIME,
            border: `5px solid ${INK}`,
            borderRadius: 22,
            padding: "14px 30px 10px",
            display: "flex",
            alignItems: "baseline",
            gap: 22,
            boxShadow: `10px 10px 0 ${INK}`,
            transform: `scale(${2.2 - 1.2 * code}) rotate(${-4 - 8 * (1 - code)}deg)`,
            opacity: t >= tCode ? Math.min(1, code * 3) : 0,
          }}
        >
          <span style={{ fontFamily: body, fontWeight: 800, fontSize: 36, color: INK }}>MÃ</span>
          <span style={{ fontFamily: head, fontSize: 70, color: INK, letterSpacing: "0.04em" }}>{p.voucher.code}</span>
          <span style={{ fontFamily: head, fontSize: 56, color: INK }}>−{Math.round(p.voucher.off / 1000)}K</span>
        </div>
      </div>
      <div style={{ position: "absolute", top: H * 0.597, left: 0, right: 0, textAlign: "center", opacity: t >= tNew ? Math.min(1, nw * 2) : 0, transform: `scale(${0.6 + 0.4 * nw})` }}>
        <div style={{ fontFamily: body, fontWeight: 800, fontSize: 38, color: INK, letterSpacing: "0.2em" }}>CHỈ CÒN</div>
        <div style={{ fontFamily: head, fontSize: 180, lineHeight: 1.02, color: INK }}>
          <span style={{ background: `linear-gradient(transparent 62%, ${LIME} 62%, ${LIME} 92%, transparent 92%)`, padding: "0 12px" }}>{vnd(p.price - p.voucher.off)}</span>
        </div>
      </div>
      <Sub text={p.voucher.note} t={t - tNew - 0.3} y={0.728} dark={false} size={30} />
    </AbsoluteFill>
  );
};

const Cta: React.FC<{ p: KineticProps; lead: number; len: number; beat: number }> = ({ p, lead, len, beat }) => {
  const t = useT(lead);
  // the swallow leaves the frame at the end, the way it came in (the video loops cleanly)
  const u = iv(t, [len - 1.1, len - 0.2], [0, 1], Easing.in(Easing.quad));
  return (
    <AbsoluteFill>
      <Stage kind="paper" p={p} t={t} />
      <Waves t={t} color={INK} opacity={0.06} />
      <Giant lines={[p.brand.toUpperCase()]} t={t} size={400} color={LIME} y={0.2} />
      <Bag p={p} cut="c1" t={t} h={0.34} cy={0.39} beat={beat} />
      <div style={{ position: "absolute", top: H * 0.575, left: 0, right: 0, textAlign: "center", fontFamily: head, fontSize: 96, color: INK, ...rise(t - 0.2) }}>
        {p.brand} {p.model.toUpperCase()}
      </div>
      <div style={{ position: "absolute", top: H * 0.64, left: 0, right: 0, display: "flex", justifyContent: "center", ...rise(t - 0.45) }}>
        <div style={{ background: INK, color: LIME, fontFamily: body, fontWeight: 800, fontSize: 44, padding: "12px 34px", borderRadius: 40 }}>Sẵn hàng tại {p.shop}</div>
      </div>
      <div style={{ position: "absolute", top: H * 0.68, left: 0, right: 0, textAlign: "center", fontFamily: head, fontSize: 58, letterSpacing: "0.12em", color: INK, ...rise(t - 0.65) }}>
        {p.site}
      </div>
      <Sub text={p.perks.join("  ·  ")} t={t - 0.85} y={0.725} dark={false} size={28} />
      {u > 0 && u < 1 ? <Bird x={W * 0.5 + u * W * 0.8} y={H * 0.3 - u * H * 0.35} size={160 + u * 120} angle={-35} t={t} /> : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sound
const SFX = (p: KineticProps, scenes: Scene[], start: Record<string, number>, beat: number): Hit[] => {
  const end = p.seconds ?? PROMO_SECONDS;
  const h: Hit[] = [
    { at: 0, file: "mk_2697", peak: 0.15, vol: 0.35, dur: 1.0 }, // wings as the swallow crosses
    { at: 0.1, file: "mk_23", peak: 0, vol: 0.45 }, // chirp
    { at: beat, file: "mk_2358", peak: 0.03, vol: 0.5 }, // hook box slam
    { at: start.title, file: "mk_2908", peak: 0.98, vol: 0.6 }, // the drop
    { at: start.title + 2 * beat, file: "mk_2358", peak: 0.03, vol: 0.4 }, // logo call-out
    { at: start.life + 0, file: "mk_1432", peak: 0.3, vol: 0.5 },
    { at: start.life + beat, file: "mk_1432", peak: 0.3, vol: 0.5 },
    { at: start.life + 2 * beat, file: "mk_1432", peak: 0.3, vol: 0.5 },
    { at: start.price + beat, file: "mk_1491", peak: 0.29, vol: 0.55 }, // swallow cuts the old price
    { at: start.price + 3 * beat, file: "mk_2167", peak: 0.1, vol: 0.55, dur: 1 }, // code sticker
    { at: start.price + 4 * beat, file: "mk_1999", peak: 0.17, vol: 0.5 }, // new price
    { at: start.price + 4 * beat, file: "mk_1993", peak: 0.5, vol: 0.3 },
    { at: end - 1.0, file: "mk_2697", peak: 0.15, vol: 0.3, dur: 0.9 }, // swallow leaves
    { at: end - 0.9, file: "mk_21", peak: 0.34, vol: 0.4 },
  ];
  // whoosh + wings on every swallow transition, a short air sweep on whips and flashes
  scenes.forEach((s, i) => {
    if (i === scenes.length - 1) return;
    const at = start[s.id] + s.len;
    if (s.tr === "swallow") h.push({ at, file: "mk_1490", peak: 0.72, vol: 0.45 }, { at: at - 0.2, file: "mk_2697", peak: 0.15, vol: 0.22, dur: 0.6 });
    if (s.tr === "whip_diag" || s.tr === "flash_quick") h.push({ at, file: "mk_2637", peak: 0.48, vol: 0.3 });
  });
  p.features.forEach((f, i) => {
    const at = start[`feat${i}`];
    if (f.extra === "rain") h.push({ at: at - 0.1, file: "mk_1263", peak: 0, vol: 0.4, dur: 1.1 });
    if (f.extra === "rings") [0, 1].forEach((k) => h.push({ at: at + 0.15 + k * beat, file: "mk_1109", peak: 0, vol: 0.25 }));
    if (f.cut === "c2") h.push({ at: at + 0.1, file: "mk_2925", peak: 0.18, vol: 0.45 });
    if (f.extra === "zip") h.push({ at: at + 0.6, file: "mk_1898", peak: 1.42, vol: 0.6 }, { at: at + 0.62, file: "mk_2857", peak: 0.09, vol: 0.45 });
    if (f.stage === "video" && f.cut === "c4") h.push({ at, file: "mk_1474", peak: 0.99, vol: 0.35 });
    if (f.extra === "waves") h.push({ at, file: "mk_2637", peak: 0.48, vol: 0.4 });
  });
  return h;
};

export const Kinetic: React.FC<KineticProps> = (p) => {
  const { scenes, start, beat } = timeline(p);
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <Scenes
        scenes={scenes}
        render={(id, lead, len) => {
          if (id === "hook") return <Hook p={p} lead={lead} beat={beat} />;
          if (id === "title") return <Title p={p} lead={lead} len={len} beat={beat} />;
          if (id.startsWith("feat")) {
            const i = Number(id.slice(4));
            return <Feature p={p} f={p.features[i]} i={i} lead={lead} beat={beat} />;
          }
          if (id === "life") return <Life p={p} lead={lead} beat={beat} />;
          if (id === "price") return <Price p={p} lead={lead} beat={beat} />;
          return <Cta p={p} lead={lead} len={len} beat={beat} />;
        }}
      />
      <Shell p={p} sfx={SFX(p, scenes, start, beat)} />
    </AbsoluteFill>
  );
};
