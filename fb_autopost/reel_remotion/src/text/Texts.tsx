import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BLUSH, CREAM, FONTS, fit, ink, LEMON, mix, PINK, SUN, TextStyle} from './theme';

/** Chữ bật nhẹ lên mỗi lần cắt cảnh (lò xo 6-8 khung hình) để mắt người xem bám theo */
const usePop = (delay = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - delay, fps, config: {damping: 12, stiffness: 190}});
};

const center: React.CSSProperties = {position: 'absolute', left: 0, right: 0, textAlign: 'center'};

/** Câu mở đầu ở phần trên khung hình (vùng an toàn, không bị nút Facebook/TikTok che) */
export const HookText: React.FC<{text: string; textStyle: TextStyle; accent: string; top?: number}> = ({
  text,
  textStyle,
  accent,
  top = 240,
}) => {
  const p = usePop();
  const lines = text.split('\n');
  const dark = ink(accent);
  const pop = {scale: interpolate(p, [0, 1], [0.7, 1]), opacity: interpolate(p, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'})};
  if (textStyle === 'handwritten') {
    const [first, ...rest] = lines;
    return (
      <div style={{...center, top, ...pop}}>
        <div style={{fontFamily: FONTS.pacifico, fontSize: fit(first, 112, 940, 0.52), lineHeight: 1.3, color: '#fff', textShadow: `0 6px 24px #000a, 0 3px 0 ${dark}`}}>
          {first}
        </div>
        {rest.length ? (
          <span style={{display: 'inline-block', marginTop: 6, fontFamily: FONTS.baloo, fontWeight: 800, fontSize: fit(rest.join(' '), 64, 860, 0.62), color: '#3a1f14', backgroundColor: CREAM, padding: '8px 34px 2px', borderRadius: 16, textTransform: 'uppercase', letterSpacing: 1}}>
            {rest.join(' ')}
          </span>
        ) : null}
      </div>
    );
  }
  if (textStyle === 'magazine') {
    return (
      <div style={{...center, top, ...pop}}>
        <div style={{fontFamily: FONTS.lexend, fontWeight: 500, fontSize: 32, letterSpacing: 14, color: '#f3e3c8', marginBottom: 10}}>HANDMADE · CROCHET</div>
        {lines.map((l, i) => (
          <div key={i} style={{fontFamily: FONTS.playfair, fontWeight: 900, fontStyle: 'italic', fontSize: fit(text, 120, 960, 0.5), lineHeight: 1.02, color: '#fff', textShadow: '0 6px 26px #000c'}}>
            {l}
          </div>
        ))}
      </div>
    );
  }
  if (textStyle === 'bold') {
    const size = fit(text, 104, 960, 0.78);
    return (
      <div style={{...center, top, ...pop}}>
        {lines.map((l, i) => (
          <div key={i} style={{fontFamily: FONTS.sigmar, fontSize: size, lineHeight: 1.1, textTransform: 'uppercase', color: i === 0 ? SUN : '#fff', WebkitTextStroke: `${Math.round(size / 7.5)}px #111`, paintOrder: 'stroke fill', textShadow: '8px 10px 0 #111'}}>
            {l}
          </div>
        ))}
      </div>
    );
  }
  if (textStyle === 'viral') {
    const size = fit(text.toUpperCase(), 170, 980, 0.47, 70);
    return (
      <div style={{...center, top: top - 90, ...pop}}>
        <div style={{fontFamily: FONTS.shade, fontSize: 84, color: '#fff', textShadow: '0 8px 24px #0009', marginBottom: 6}}>HANDMADE</div>
        {lines.map((l, i) => (
          <div key={i} style={{fontFamily: FONTS.vina, fontSize: size, lineHeight: 0.98, textTransform: 'uppercase', color: i === 0 ? LEMON : '#fff', WebkitTextStroke: `${Math.round(size / 10)}px #000`, paintOrder: 'stroke fill', textShadow: '0 10px 30px #0008'}}>
            {l}
          </div>
        ))}
      </div>
    );
  }
  // keo / kawaii / lenxu / sticker: chữ tròn viền dày, dòng 2 đổi màu
  const round: Record<'keo' | 'kawaii' | 'lenxu' | 'sticker', {font: string; weight: number; base: number; wf: number; fill: [string, string]; stroke: string; k: number; shadow: string; turn: string}> = {
    keo: {font: FONTS.cherry, weight: 400, base: 140, wf: 0.5, fill: ['#fff', SUN], stroke: dark, k: 6.5, shadow: `0 12px 0 ${mix(dark, '#000000', 0.45)}, 0 20px 34px #0008`, turn: '0deg'},
    kawaii: {font: FONTS.gluten, weight: 900, base: 132, wf: 0.66, fill: ['#fff', PINK], stroke: '#1a0a10', k: 6.8, shadow: '0 12px 0 #1a0a10', turn: '0deg'},
    lenxu: {font: FONTS.fuzzy, weight: 700, base: 134, wf: 0.58, fill: [CREAM, BLUSH], stroke: dark, k: 7, shadow: `0 10px 0 ${mix(dark, '#000000', 0.45)}, 0 18px 30px #0008`, turn: '-2deg'},
    sticker: {font: FONTS.grand, weight: 900, base: 118, wf: 0.58, fill: [CREAM, SUN], stroke: dark, k: 7, shadow: `0 10px 0 ${mix(dark, '#000000', 0.45)}, 0 18px 30px #0008`, turn: '-3deg'},
  };
  const r = round[textStyle as keyof typeof round] ?? round.sticker;
  const size = fit(text, r.base, 940, r.wf);
  return (
    <div style={{...center, top, rotate: r.turn, ...pop}}>
      {lines.map((l, i) => (
        <div key={i} style={{fontFamily: r.font, fontWeight: r.weight, fontSize: size, lineHeight: 1.04, color: r.fill[i === 0 ? 0 : 1], WebkitTextStroke: `${Math.round(size / r.k)}px ${r.stroke}`, paintOrder: 'stroke fill', textShadow: r.shadow}}>
          {l}
        </div>
      ))}
    </div>
  );
};

/** Ý ngắn ở phần dưới mỗi cảnh */
export const BeatText: React.FC<{text: string; textStyle: TextStyle; accent: string; index?: number; top?: number; small?: boolean}> = ({
  text,
  textStyle,
  accent,
  index = 0,
  top = 1190,
  small = false,
}) => {
  const p = usePop(2);
  const dark = ink(accent);
  const pop = {scale: interpolate(p, [0, 1], [0.6, 1]), opacity: interpolate(p, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'})};
  const base = small ? 0.72 : 1;
  const lines = text.split('\n');
  if (textStyle === 'magazine') {
    return (
      <div style={{...center, top, ...pop, fontFamily: FONTS.lexend, fontWeight: 600, fontSize: fit(text, 46 * base, 900, 0.7, 30), letterSpacing: 6, color: '#fff', textTransform: 'uppercase', textShadow: '0 4px 18px #000c', whiteSpace: 'pre-line'}}>
        {lines.length > 1 ? text : `— ${text} —`}
      </div>
    );
  }
  const tilt = (d: number) => (index % 2 ? `${-d}deg` : `${d}deg`);
  const pill: Record<Exclude<TextStyle, 'magazine'>, React.CSSProperties> = {
    sticker: {fontFamily: FONTS.baloo, fontWeight: 800, color: '#fff', backgroundColor: dark, border: '6px solid #fff', borderRadius: 999, boxShadow: '0 12px 30px #0007', rotate: tilt(2)},
    keo: {fontFamily: FONTS.cherry, color: dark, backgroundColor: SUN, border: '6px solid #fff', borderRadius: '0.6em', boxShadow: '0 14px 30px #0007', rotate: tilt(2)},
    kawaii: {fontFamily: FONTS.nunito, fontWeight: 900, color: '#fff', backgroundColor: '#ff3d8b', borderRadius: 999, boxShadow: '0 14px 30px #0007', rotate: tilt(-2)},
    lenxu: {fontFamily: FONTS.fuzzy, fontWeight: 700, color: dark, backgroundColor: CREAM, borderRadius: 999, boxShadow: `0 10px 0 ${dark}, 0 18px 30px #0007`, rotate: tilt(2)},
    viral: {fontFamily: FONTS.vina, color: '#111', backgroundColor: '#fff', borderRadius: 12, textTransform: 'uppercase', boxShadow: '0 12px 30px #0006'},
    handwritten: {fontFamily: FONTS.baloo, fontWeight: 700, color: '#3a1f14', backgroundColor: `${CREAM}ee`, borderRadius: 24, boxShadow: '0 10px 30px #0006'},
    bold: {fontFamily: FONTS.paytone, color: '#111', backgroundColor: SUN, border: '6px solid #111', boxShadow: '10px 10px 0 #111', rotate: index % 2 ? '2deg' : '-2deg'},
  };
  const wf = {bold: 0.56, keo: 0.5, kawaii: 0.55, lenxu: 0.58, viral: 0.42}[textStyle as string] ?? 0.5;
  const fs = textStyle === 'viral' ? 92 : 70;
  return (
    <div style={{...center, top, ...pop}}>
      <span
        style={{
          display: 'inline-block',
          fontSize: fit(textStyle === 'viral' ? text.toUpperCase() : text, fs * base, 860, wf, 34),
          lineHeight: 1.15,
          padding: textStyle === 'viral' ? (small ? '2px 26px' : '4px 40px') : small ? '8px 30px 4px' : '12px 42px 6px',
          whiteSpace: 'pre-line',
          ...pill[textStyle],
        }}
      >
        {text}
      </span>
    </div>
  );
};

/** Nhãn giá bật ra bằng lò xo */
export const PriceTag: React.FC<{price: string; textStyle: TextStyle; accent: string; size?: number; style?: React.CSSProperties}> = ({
  price,
  textStyle,
  accent,
  size = 330,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 9, stiffness: 140}});
  const dark = ink(accent);
  const look: Record<TextStyle, {box: React.CSSProperties; small: React.CSSProperties; big: React.CSSProperties; turn: number}> = {
    sticker: {box: {backgroundColor: SUN, border: '10px solid #fff', boxShadow: '0 18px 40px #0008'}, small: {fontFamily: FONTS.grand, fontWeight: 800, color: dark}, big: {fontFamily: FONTS.grand, fontWeight: 900, color: dark}, turn: -10},
    handwritten: {box: {backgroundColor: CREAM, border: `6px dashed ${dark}`, outline: `10px solid ${CREAM}`, boxShadow: '0 18px 40px #0008'}, small: {fontFamily: FONTS.dancing, fontWeight: 700, color: dark}, big: {fontFamily: FONTS.baloo, fontWeight: 800, color: dark}, turn: -6},
    magazine: {box: {backgroundColor: '#1b1b1bcc', border: '4px solid #f3e3c8'}, small: {fontFamily: FONTS.lexend, fontWeight: 500, letterSpacing: 8, color: '#f3e3c8'}, big: {fontFamily: FONTS.playfair, fontWeight: 900, fontStyle: 'italic', color: '#fff'}, turn: 0},
    bold: {box: {backgroundColor: '#e4262f', border: '10px solid #111', boxShadow: '10px 12px 0 #111'}, small: {fontFamily: FONTS.sigmar, color: '#fff'}, big: {fontFamily: FONTS.sigmar, color: '#fff'}, turn: 12},
    keo: {box: {backgroundColor: '#fff', border: `12px solid ${dark}`, boxShadow: `0 12px 0 ${mix(dark, '#000000', 0.45)}, 0 22px 40px #0007`}, small: {fontFamily: FONTS.cherry, color: dark}, big: {fontFamily: FONTS.cherry, color: dark}, turn: -10},
    kawaii: {box: {backgroundColor: '#fff', border: '12px solid #1a0a10', boxShadow: '0 12px 0 #1a0a10', borderRadius: '44% 56% 52% 48% / 50% 44% 56% 50%'}, small: {fontFamily: FONTS.nunito, fontWeight: 900, color: '#1a0a10'}, big: {fontFamily: FONTS.gluten, fontWeight: 900, color: '#ff3d8b'}, turn: 8},
    lenxu: {box: {backgroundColor: BLUSH, border: '10px solid #fff', boxShadow: '0 18px 40px #0008'}, small: {fontFamily: FONTS.fuzzy, fontWeight: 700, color: dark}, big: {fontFamily: FONTS.fuzzy, fontWeight: 700, color: dark}, turn: -10},
    viral: {box: {backgroundColor: LEMON, border: '8px solid #000', borderRadius: 0, height: size * 0.62, width: size * 1.05, boxShadow: '0 16px 40px #0008'}, small: {fontFamily: FONTS.vina, color: '#000', textTransform: 'uppercase'}, big: {fontFamily: FONTS.vina, color: '#000', fontSize: size * 0.4, lineHeight: 1}, turn: -8},
  };
  const l = look[textStyle];
  return (
    <div
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: '50%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        scale: interpolate(p, [0, 1], [0, 1]),
        rotate: `${interpolate(p, [0, 1], [l.turn - 30, l.turn])}deg`,
        ...l.box,
        ...style,
      }}
    >
      <div style={{fontSize: size * 0.13, marginBottom: textStyle === 'kawaii' || textStyle === 'keo' ? size * 0.02 : -size * 0.04, ...l.small}}>chỉ</div>
      <div style={{fontSize: size * 0.32, lineHeight: 1.05, ...l.big}}>{price}</div>
    </div>
  );
};

/** Hộp lời kêu gọi ở cảnh cuối */
export const CtaBox: React.FC<{cta: string; contact: string; textStyle: TextStyle; accent: string}> = ({cta, contact, textStyle, accent}) => {
  const p = usePop();
  const dark = ink(accent);
  const look: Record<TextStyle, {box: React.CSSProperties; main: React.CSSProperties; sub: React.CSSProperties; wf: number}> = {
    sticker: {box: {backgroundColor: CREAM, borderRadius: 36, boxShadow: `0 12px 0 ${dark}, 0 24px 50px #0009`}, main: {fontFamily: FONTS.grand, fontWeight: 900, color: dark}, sub: {fontFamily: FONTS.baloo, fontWeight: 700, color: '#3a1f14'}, wf: 0.56},
    handwritten: {box: {}, main: {fontFamily: FONTS.pacifico, color: '#fff', textShadow: '0 4px 20px #000c'}, sub: {fontFamily: FONTS.baloo, fontWeight: 700, color: '#fff', textShadow: '0 2px 12px #000c'}, wf: 0.5},
    magazine: {box: {backgroundColor: '#f3e3c8', borderRadius: 0}, main: {fontFamily: FONTS.lexend, fontWeight: 600, letterSpacing: 3, textTransform: 'uppercase', color: '#1b1b1b'}, sub: {fontFamily: FONTS.lexend, fontWeight: 400, color: '#1b1b1b'}, wf: 0.66},
    bold: {box: {backgroundColor: '#111', borderRadius: 18}, main: {fontFamily: FONTS.paytone, color: SUN}, sub: {fontFamily: FONTS.baloo, fontWeight: 700, color: '#fff'}, wf: 0.56},
    keo: {box: {backgroundColor: SUN, borderRadius: 40, border: '6px solid #fff', boxShadow: `0 12px 0 ${dark}, 0 24px 50px #0009`}, main: {fontFamily: FONTS.cherry, color: dark}, sub: {fontFamily: FONTS.nunito, fontWeight: 800, color: '#3a1f14'}, wf: 0.52},
    kawaii: {box: {backgroundColor: '#fff', borderRadius: 40, border: '8px solid #1a0a10', boxShadow: '0 12px 0 #1a0a10'}, main: {fontFamily: FONTS.gluten, fontWeight: 900, color: '#ff3d8b'}, sub: {fontFamily: FONTS.nunito, fontWeight: 800, color: '#1a0a10'}, wf: 0.66},
    lenxu: {box: {backgroundColor: CREAM, borderRadius: 999, boxShadow: `0 12px 0 ${dark}, 0 24px 50px #0009`}, main: {fontFamily: FONTS.fuzzy, fontWeight: 700, color: dark}, sub: {fontFamily: FONTS.nunito, fontWeight: 800, color: '#3a1f14'}, wf: 0.6},
    viral: {box: {backgroundColor: '#000', borderRadius: 14}, main: {fontFamily: FONTS.vina, color: LEMON, textTransform: 'uppercase'}, sub: {fontFamily: FONTS.nunito, fontWeight: 800, color: '#fff'}, wf: 0.44},
  };
  const l = look[textStyle];
  return (
    <div
      style={{
        position: 'absolute',
        top: 1040,
        left: 90,
        right: 90,
        padding: '30px 24px 24px',
        textAlign: 'center',
        scale: interpolate(p, [0, 1], [0.6, 1]),
        opacity: interpolate(p, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'}),
        ...l.box,
      }}
    >
      <div style={{fontSize: fit(cta, 66, 840, l.wf, 36), lineHeight: 1.15, whiteSpace: 'nowrap', ...l.main}}>{cta}</div>
      <div style={{fontSize: 36, marginTop: 10, ...l.sub}}>{contact}</div>
    </div>
  );
};

/** Tên shop nhỏ ở trên cùng cảnh cuối */
export const BrandLine: React.FC<{brand: string; textStyle: TextStyle}> = ({brand, textStyle}) => (
  <div
    style={{
      ...center,
      top: 300,
      fontFamily: textStyle === 'handwritten' ? FONTS.dancing : textStyle === 'magazine' ? FONTS.lexend : textStyle === 'kawaii' || textStyle === 'keo' || textStyle === 'lenxu' ? FONTS.nunito : textStyle === 'viral' ? FONTS.vina : FONTS.baloo,
      fontWeight: 700,
      fontSize: textStyle === 'handwritten' ? 60 : 40,
      letterSpacing: textStyle === 'handwritten' ? 0 : 8,
      color: '#fff',
      textTransform: textStyle === 'handwritten' ? 'none' : 'uppercase',
      textShadow: '0 4px 20px #000000cc',
    }}
  >
    {brand}
  </div>
);
