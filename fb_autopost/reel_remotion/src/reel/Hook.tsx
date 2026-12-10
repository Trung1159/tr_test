import {AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';

/** Cảnh mở đầu: ảnh bìa toàn màn hình, chữ hiện từng từ trong 1 giây đầu (quy tắc 3 giây) */
export const Hook: React.FC<{src: string; headline: string; brand: string; accent: string}> = ({
  src,
  headline,
  brand,
  accent,
}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const words = headline.split(/\s+/).filter(Boolean);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          scale: interpolate(frame, [0, durationInFrames], [1.18, 1.04], {
            easing: Easing.bezier(0.16, 1, 0.3, 1),
            extrapolateRight: 'clamp',
          }),
        }}
      />
      <AbsoluteFill
        style={{background: 'linear-gradient(180deg, #000000cc 0%, #00000055 38%, #00000000 60%, #00000066 100%)'}}
      />
      <div
        style={{
          position: 'absolute',
          top: 170,
          left: 90,
          right: 90,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: 26,
          rowGap: 6,
          fontFamily: FONT,
          fontWeight: 900,
          fontSize: 104,
          lineHeight: 1.12,
          color: 'white',
          textAlign: 'center',
          textShadow: '0 6px 30px #000000aa',
        }}
      >
        {words.map((word, i) => {
          const p = spring({frame: frame - 4 - i * 4, fps, config: {damping: 14, stiffness: 160}});
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                opacity: interpolate(p, [0, 0.4], [0, 1], {extrapolateRight: 'clamp'}),
                translate: `0 ${interpolate(p, [0, 1], [70, 0])}px`,
                scale: interpolate(p, [0, 1], [0.7, 1]),
                ...(i === words.length - 1
                  ? {backgroundColor: accent, padding: '0 22px', borderRadius: 18, textShadow: 'none'}
                  : {}),
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 150,
          width: '100%',
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 600,
          fontSize: 40,
          letterSpacing: 6,
          textTransform: 'uppercase',
          color: '#ffffffdd',
          opacity: interpolate(frame, [18, 34], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      >
        {brand}
      </div>
    </AbsoluteFill>
  );
};
