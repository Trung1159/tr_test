import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Backdrop} from './Backdrop';
import {FONT} from './fonts';
import {PriceStamp} from './PriceStamp';

/** Cảnh kết: ảnh bìa, giá, lời kêu gọi nhịp nhấp nháy, dòng phụ */
export const Outro: React.FC<{
  src: string;
  price: string | null;
  cta: string;
  subline: string;
  brand: string;
  accent: string;
}> = ({src, price, cta, subline, brand, accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 200}});
  const ctaIn = spring({frame: frame - 14, fps, config: {damping: 12}});
  const pulse = 1 + 0.04 * Math.sin((frame / fps) * Math.PI * 2.2);
  return (
    <AbsoluteFill>
      <Backdrop src={src} accent={accent} />
      <div
        style={{
          position: 'absolute',
          top: 190,
          left: 150,
          right: 150,
          height: 980,
          borderRadius: 48,
          overflow: 'hidden',
          border: '6px solid #ffffffee',
          boxShadow: '0 40px 90px #000000aa',
          translate: `0 ${interpolate(enter, [0, 1], [80, 0])}px`,
          opacity: enter,
        }}
      >
        <Img src={staticFile(src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </div>
      {price ? <PriceStamp price={price} accent={accent} size={270} style={{top: 1000, right: 90}} /> : null}
      <div
        style={{
          position: 'absolute',
          top: 1290,
          left: 90,
          right: 90,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 34,
          fontFamily: FONT,
        }}
      >
        <div
          style={{
            backgroundColor: 'white',
            color: '#1b1410',
            fontWeight: 900,
            fontSize: 64,
            padding: '26px 56px',
            borderRadius: 999,
            textAlign: 'center',
            boxShadow: `0 0 0 10px ${accent}66`,
            scale: interpolate(ctaIn, [0, 1], [0.6, 1]) * pulse,
            opacity: interpolate(ctaIn, [0, 0.3], [0, 1], {extrapolateRight: 'clamp'}),
          }}
        >
          {cta}
        </div>
        <div style={{color: 'white', fontWeight: 700, fontSize: 46, textAlign: 'center', opacity: ctaIn}}>
          {subline}
        </div>
        <div
          style={{
            color: '#ffffffcc',
            fontWeight: 600,
            fontSize: 36,
            letterSpacing: 5,
            textTransform: 'uppercase',
            opacity: ctaIn,
          }}
        >
          {brand}
        </div>
      </div>
    </AbsoluteFill>
  );
};
