import {Audio, Video} from '@remotion/media';
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  random,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ClipShot, END_F, PRICE_F, shotFrames} from '../clips/types';
import {FONT} from '../reel/fonts';
import {Photo} from '../story/Photo';
import {Flash} from '../story/StoryReel';
import {FONTS, fit, ink, mix, SUN} from '../text/theme';
import {FrameReelProps} from './types';

/**
 * Reels kiểu "khung": video/ảnh sản phẩm nằm trong khung bo góc viền kem, đặt trên nền mùa lễ (kho nền) làm mờ.
 * Chữ dùng Be Vietnam Pro (font thiết kế cho tiếng Việt, đậm và dễ đọc), đặt ngoài vùng sản phẩm:
 * câu mở đầu trên nhãn kem ở đầu khung (giữ suốt video), từng ý trong viên thuốc dưới đáy khung.
 * Hiệu ứng: khung bay vào rồi bồng bềnh, vệt sáng lướt qua mỗi lần cắt cảnh, chữ bật từng từ,
 * sao lấp lánh quanh khung, đốm sáng trôi trên nền, giá nổ ra trong huy hiệu răng cưa, nút kêu gọi nhịp đập.
 */

export const CARD = {left: 160, top: 330, width: 760, height: 1300, radius: 48, border: 14};
const PAPER = '#fffaf2';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Nền: ảnh nền mùa lễ làm mờ, phóng chậm; không có ảnh thì dùng nền chuyển màu theo màu sản phẩm */
const Background: React.FC<{src: string | null; accent: string}> = ({src, accent}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 32%, ${mix(accent, '#ffffff', 0.62)} 0%, ${mix(accent, '#1a0c06', 0.5)} 100%)`,
      }}
    >
      {src ? (
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            filter: 'blur(6px) brightness(0.8) saturate(1.1)',
            scale: interpolate(frame, [0, durationInFrames], [1.06, 1.16]),
          }}
        />
      ) : null}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, #00000000 38%, #00000080 100%)'}} />
    </AbsoluteFill>
  );
};

/** Đốm sáng tròn trôi lên chậm trên nền */
const Bokeh: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({length: 16}, (_, i) => {
        const r = 14 + random(`br${i}`) * 46;
        const x = random(`bx${i}`) * 1080;
        const y = 2020 - ((random(`by${i}`) * 2200 + frame * (1.2 + random(`bs${i}`) * 2.6)) % 2200);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - r,
              top: y - r,
              width: r * 2,
              height: r * 2,
              borderRadius: '50%',
              background: 'radial-gradient(circle, #fff6dc 0%, #fff6dc00 70%)',
              opacity: 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(frame / 9 + i * 1.7)),
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Star: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
    <path d="M50 0 C54 36 64 46 100 50 C64 54 54 64 50 100 C46 64 36 54 0 50 C36 46 46 36 50 0Z" fill={color} />
  </svg>
);

/** Sao 4 cánh lấp lánh quanh mép khung */
const Sparkles: React.FC = () => {
  const frame = useCurrentFrame();
  const spots: [number, number][] = [
    [CARD.left - 46, CARD.top + 150],
    [CARD.left + CARD.width + 34, CARD.top + 380],
    [CARD.left - 40, CARD.top + CARD.height - 360],
    [CARD.left + CARD.width + 30, CARD.top + CARD.height - 260],
    [CARD.left + 90, CARD.top + CARD.height + 40],
    [CARD.left + CARD.width - 60, CARD.top - 40],
    [CARD.left - 70, CARD.top + 700],
    [CARD.left + CARD.width + 60, CARD.top + 900],
  ];
  return (
    <AbsoluteFill>
      {spots.map(([x, y], i) => {
        const period = 34 + i * 6;
        const t = ((frame + i * 11) % period) / period;
        const s = Math.sin(t * Math.PI);
        const size = 60 + (i % 3) * 22;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - size / 2,
              top: y - size / 2,
              scale: s,
              opacity: s,
              rotate: `${t * 90}deg`,
              filter: 'drop-shadow(0 0 14px #fff9)',
            }}
          >
            <Star size={size} color={i % 2 ? '#fff4cf' : SUN} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Khung viền kem: bay vào ở đầu video rồi bồng bềnh nhẹ suốt video */
const CardShell: React.FC<{children: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 13, stiffness: 140}});
  return (
    <div
      style={{
        position: 'absolute',
        left: CARD.left,
        top: CARD.top,
        width: CARD.width,
        height: CARD.height,
        scale: interpolate(enter, [0, 1], [0.82, 1]),
        rotate: `${interpolate(enter, [0, 1], [-7, -1.2])}deg`,
        translate: `0px ${Math.sin(frame / 22) * 8}px`,
        opacity: interpolate(enter, [0, 0.25], [0, 1], clamp),
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: CARD.radius,
          backgroundColor: PAPER,
          boxShadow: '0 44px 90px #000000a0, 0 12px 26px #00000066',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: CARD.border,
          borderRadius: CARD.radius - CARD.border,
          overflow: 'hidden',
          backgroundColor: '#111',
        }}
      >
        {children}
      </div>
    </div>
  );
};

/** Vệt sáng chéo lướt qua khung mỗi lần cắt cảnh */
const Shine: React.FC = () => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [2, 17], [-60, 140], {...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1)});
  return (
    <AbsoluteFill
      style={{background: `linear-gradient(115deg, #ffffff00 ${x - 14}%, #ffffff66 ${x}%, #ffffff00 ${x + 12}%)`}}
    />
  );
};

/** Nội dung trong khung: đoạn video (phủ kín khung) hoặc ảnh (đặt trọn, nền là chính ảnh làm mờ) */
const InnerShot: React.FC<{shot: ClipShot; index: number}> = ({shot, index}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (shot.kind === 'photo') {
    return <Photo src={shot.src} index={index} light />;
  }
  return (
    <AbsoluteFill>
      <Video
        name="Video quay"
        src={staticFile(shot.src)}
        trimBefore={Math.round(shot.start * fps)}
        muted
        objectFit="cover"
        style={{
          width: '100%',
          height: '100%',
          scale: interpolate(frame, [0, 9], [1.12, 1], {...clamp, easing: Easing.bezier(0.2, 0.8, 0.2, 1)}),
        }}
      />
    </AbsoluteFill>
  );
};

/** Một từ bật lên (lò xo), các từ nối tiếp nhau 2 khung hình */
const Word: React.FC<{children: string; delay: number}> = ({children, delay}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - delay, fps, config: {damping: 11, stiffness: 210}});
  return (
    <span
      style={{
        display: 'inline-block',
        margin: '0 0.15em',
        // Chặn nảy quá cỡ: chữ phóng >1 lúc bật lên đè sang chữ bên cạnh ("trắngviềnxanh")
        scale: interpolate(p, [0, 1], [0.4, 1], clamp),
        translate: `0px ${interpolate(p, [0, 1], [28, 0])}px`,
        opacity: interpolate(p, [0, 0.3], [0, 1], clamp),
      }}
    >
      {children}
    </span>
  );
};

/** Câu mở đầu: nhãn kem trên đầu khung, chữ đậm màu sản phẩm, dòng cuối có vệt bút dạ vàng quét qua */
const HookLabel: React.FC<{text: string; accent: string}> = ({text, accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const lines = text.split('\n').filter(Boolean);
  const size = fit(text, 88, 880, 0.56, 50);
  const box = spring({frame, fps, config: {damping: 14, stiffness: 160}});
  const words = lines.map((l) => l.split(' ').filter(Boolean));
  const offsets = words.map((_, i) => words.slice(0, i).reduce((n, w) => n + w.length, 0));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 104, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          maxWidth: 1000,
          padding: '20px 40px 16px',
          borderRadius: 30,
          backgroundColor: PAPER,
          boxShadow: '0 18px 40px #00000088',
          textAlign: 'center',
          rotate: '-2deg',
          scale: interpolate(box, [0, 1], [0.6, 1]),
          opacity: interpolate(box, [0, 0.3], [0, 1], clamp),
        }}
      >
        {words.map((ws, i) => (
          <div key={i} style={{fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 1.2, color: ink(accent)}}>
            <span style={{position: 'relative', display: 'inline-block'}}>
              {i === words.length - 1 && words.length > 1 ? (
                <span
                  style={{
                    position: 'absolute',
                    left: '-0.1em',
                    bottom: '0.1em',
                    height: '0.42em',
                    width: `${interpolate(frame, [12, 24], [0, 104], clamp)}%`,
                    backgroundColor: SUN,
                    borderRadius: 10,
                  }}
                />
              ) : null}
              <span style={{position: 'relative'}}>
                {ws.map((w, j) => (
                  <Word key={j} delay={3 + 2 * (offsets[i] + j)}>
                    {w}
                  </Word>
                ))}
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Ý ngắn trong viên thuốc ở đáy khung, trượt lên mỗi lần cắt cảnh */
const BeatPill: React.FC<{text: string; accent: string; index: number; light?: boolean}> = ({text, accent, index, light}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - 3, fps, config: {damping: 12, stiffness: 190}});
  const dark = ink(accent);
  const lines = text.split('\n').length;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: CARD.top + CARD.height - 40 - lines * 74,
        display: 'flex',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          maxWidth: 900,
          padding: '14px 42px',
          borderRadius: 999,
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: fit(text, 62, 700, 0.6, 34),
          lineHeight: 1.22,
          whiteSpace: 'pre',
          textAlign: 'center',
          color: light ? dark : '#ffffff',
          backgroundColor: light ? PAPER : dark,
          border: `6px solid ${light ? dark : PAPER}`,
          boxShadow: '0 16px 36px #00000088',
          rotate: `${index % 2 ? 1.5 : -1.5}deg`,
          translate: `0px ${interpolate(p, [0, 1], [70, 0])}px`,
          scale: interpolate(p, [0, 1], [0.7, 1]),
          opacity: interpolate(p, [0, 0.3], [0, 1], clamp),
        }}
      >
        <Star size={34} color={SUN} />
        <span>{text}</span>
      </div>
    </div>
  );
};

/** Huy hiệu giá răng cưa ở góc trên khung: vòng sóng loé ra, huy hiệu nảy vào rồi xoay chậm */
const PriceBurst: React.FC<{price: string; accent: string}> = ({price, accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 9, stiffness: 160}});
  const dark = ink(accent);
  const size = 330;
  const cx = CARD.left + CARD.width - 50;
  const cy = CARD.top + 150;
  const points = Array.from({length: 36}, (_, i) => {
    const a = (i / 36) * Math.PI * 2;
    const r = i % 2 ? 43 : 50;
    return `${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`;
  }).join(' ');
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: cx - 250,
          top: cy - 250,
          width: 500,
          height: 500,
          borderRadius: '50%',
          border: `12px solid ${SUN}`,
          scale: interpolate(frame, [0, 15], [0.3, 1.35], clamp),
          opacity: interpolate(frame, [0, 15], [0.9, 0], clamp),
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: cx - size / 2,
          top: cy - size / 2,
          width: size,
          height: size,
          scale: interpolate(p, [0, 1], [0, 1]),
          rotate: `${interpolate(p, [0, 1], [-40, 8])}deg`,
          filter: 'drop-shadow(0 18px 30px #00000088)',
        }}
      >
        <svg width={size} height={size} viewBox="0 0 100 100" style={{position: 'absolute', rotate: `${frame * 0.8}deg`}}>
          <polygon points={points} fill={SUN} stroke={dark} strokeWidth={2.4} strokeLinejoin="round" />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            color: dark,
          }}
        >
          <div style={{fontFamily: FONTS.dancing, fontWeight: 700, fontSize: 58, lineHeight: 0.9}}>chỉ</div>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: fit(price, 104, 240, 0.62, 56), lineHeight: 1}}>{price}</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Tên shop ở đầu cảnh cuối: chữ viết tay + HANDMADE giãn chữ */
const BrandTop: React.FC<{brand: string}> = ({brand}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 14, stiffness: 150}});
  const [name, tag] = brand.split('·').map((s) => s.trim());
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: 110,
        textAlign: 'center',
        color: '#fff',
        textShadow: '0 6px 22px #000000aa',
        scale: interpolate(p, [0, 1], [0.7, 1]),
        opacity: interpolate(p, [0, 0.3], [0, 1], clamp),
      }}
    >
      <div style={{fontFamily: FONTS.dancing, fontWeight: 700, fontSize: 104, lineHeight: 1.05}}>{name}</div>
      {tag ? (
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 34, letterSpacing: 14, textTransform: 'uppercase'}}>{tag}</div>
      ) : null}
    </div>
  );
};

/** Nút kêu gọi ở đáy khung: nảy vào rồi đập nhịp nhẹ; dòng liên hệ bên dưới */
const CtaButton: React.FC<{cta: string; contact: string; accent: string}> = ({cta, contact, accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - 4, fps, config: {damping: 10, stiffness: 170}});
  const dark = ink(accent);
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: CARD.top + CARD.height - 250,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 18,
      }}
    >
      <div
        style={{
          maxWidth: 940,
          padding: '22px 52px',
          borderRadius: 999,
          backgroundColor: dark,
          border: `7px solid ${PAPER}`,
          boxShadow: '0 20px 44px #000000aa',
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: fit(cta, 64, 820, 0.58, 40),
          lineHeight: 1.15,
          color: '#fff',
          textAlign: 'center',
          scale: interpolate(p, [0, 1], [0.5, 1]) * (1 + 0.035 * Math.max(0, Math.sin((frame - 16) / 4.5))),
          opacity: interpolate(p, [0, 0.3], [0, 1], clamp),
        }}
      >
        {cta}
      </div>
      <div
        style={{
          padding: '10px 34px',
          borderRadius: 999,
          backgroundColor: PAPER,
          color: dark,
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: fit(contact, 40, 820, 0.55, 28),
          boxShadow: '0 12px 28px #00000077',
          translate: `0px ${interpolate(frame, [10, 22], [30, 0], {...clamp, easing: Easing.bezier(0.2, 0.8, 0.2, 1)})}px`,
          opacity: interpolate(frame, [10, 18], [0, 1], clamp),
        }}
      >
        {contact}
      </div>
    </div>
  );
};

export const FrameReel: React.FC<FrameReelProps> = ({
  shots,
  hook,
  beats,
  priceShot,
  price,
  note,
  endPhoto,
  cta,
  contact,
  brand,
  accent,
  music,
  musicStart,
  priceSfx,
  background,
}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const starts = shots.reduce<number[]>((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + shotFrames(shots[i - 1])], []);
  const priceAt = starts.length ? starts[starts.length - 1] + shotFrames(shots[shots.length - 1]) : 0;
  const endAt = priceAt + PRICE_F;
  const middle = shots.length - 1;
  const beatOf = (i: number) => (beats.length && middle > 0 ? beats[Math.floor((i * beats.length) / middle)] : '');
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Background src={background} accent={accent} />
      <Bokeh />
      <CardShell>
        {shots.map((shot, i) => (
          <Sequence key={i} name={i === 0 ? 'Mở đầu' : `Cảnh ${i + 1}`} from={starts[i]} durationInFrames={shotFrames(shot)}>
            <InnerShot shot={shot} index={i} />
            {i > 0 ? <Flash /> : null}
            <Shine />
          </Sequence>
        ))}
        <Sequence name="Giá" from={priceAt} durationInFrames={PRICE_F}>
          <InnerShot shot={priceShot} index={1} />
          <Flash />
          <Shine />
        </Sequence>
        <Sequence name="Kêu gọi" from={endAt} durationInFrames={END_F}>
          <Photo src={endPhoto} index={0} punch={0.06} light />
          <Shine />
        </Sequence>
      </CardShell>
      <Sparkles />
      <Sequence name="Câu mở đầu" durationInFrames={endAt}>
        <HookLabel text={hook} accent={accent} />
      </Sequence>
      {shots.slice(1).map((shot, j) =>
        beatOf(j) ? (
          <Sequence key={j} name={`Ý ${j + 1}`} from={starts[j + 1]} durationInFrames={shotFrames(shot)}>
            <BeatPill text={beatOf(j)} accent={accent} index={j} />
          </Sequence>
        ) : null,
      )}
      <Sequence name="Chữ giá" from={priceAt} durationInFrames={PRICE_F}>
        {price ? <PriceBurst price={price} accent={accent} /> : null}
        {note ? <BeatPill text={note} accent={accent} index={0} light /> : null}
      </Sequence>
      <Sequence name="Chữ kêu gọi" from={endAt} durationInFrames={END_F}>
        <BrandTop brand={brand} />
        <CtaButton cta={cta} contact={contact} accent={accent} />
      </Sequence>
      {music ? (
        <Audio
          name="Nhạc nền"
          src={staticFile(music)}
          trimBefore={Math.round(musicStart * fps)}
          volume={(f) =>
            interpolate(f, [0, 4, durationInFrames - 24, durationInFrames], [0, 0.85, 0.85, 0], clamp)
          }
        />
      ) : null}
      {priceSfx && price ? (
        <Sequence name="Âm thanh giá" from={priceAt} layout="none">
          <Audio src={staticFile(priceSfx)} volume={0.9} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
