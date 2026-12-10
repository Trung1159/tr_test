import {AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Backdrop} from './Backdrop';
import {FONT} from './fonts';

/** 1 ảnh sản phẩm: khung bo góc trên nền mờ, zoom chậm (Ken Burns) theo hướng xen kẽ */
export const Shot: React.FC<{src: string; index: number; total: number; accent: string; subline: string}> = ({
  src,
  index,
  total,
  accent,
  subline,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const dir = index % 2 === 0 ? 1 : -1;
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {easing: Easing.inOut(Easing.quad)});
  return (
    <AbsoluteFill>
      <Backdrop src={src} accent={accent} />
      <div
        style={{
          position: 'absolute',
          top: 250,
          left: 70,
          right: 70,
          bottom: 330,
          borderRadius: 44,
          overflow: 'hidden',
          boxShadow: '0 40px 90px #000000aa',
          border: '6px solid #ffffffee',
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            scale: interpolate(t, [0, 1], [1.02, 1.14]),
            translate: `${dir * interpolate(t, [0, 1], [-18, 18])}px ${interpolate(t, [0, 1], [10, -10])}px`,
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          top: 130,
          width: '100%',
          display: 'flex',
          justifyContent: 'center',
          gap: 14,
        }}
      >
        {Array.from({length: total}).map((_, i) => (
          <div
            key={i}
            style={{
              width: i === index ? 54 : 16,
              height: 16,
              borderRadius: 8,
              backgroundColor: i === index ? accent : '#ffffff88',
            }}
          />
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 170,
          left: 90,
          right: 90,
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 700,
          fontSize: 46,
          color: 'white',
          textShadow: '0 4px 18px #000000aa',
        }}
      >
        {subline}
      </div>
    </AbsoluteFill>
  );
};
