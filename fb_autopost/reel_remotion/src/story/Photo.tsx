import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

/**
 * Ảnh sản phẩm đặt trọn trong khung (không cắt mất túi), nền là chính ảnh đó làm mờ.
 * Mỗi cảnh "đẩy" nhẹ vào (punch-in) rồi trôi chậm, hướng trôi đổi theo cảnh.
 */
/** light: trong khung thẻ kem (FrameReel) dùng nền mờ sáng, không phủ tối (phủ tối hợp video toàn màn hình chữ trắng) */
export const Photo: React.FC<{src: string; index: number; punch?: number; light?: boolean}> = ({
  src,
  index,
  punch = 0.07,
  light = false,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {extrapolateRight: 'clamp'});
  const pop = interpolate(frame, [0, 5], [1 + punch, 1], {extrapolateRight: 'clamp'});
  const drift = 1 + 0.05 * t;
  const dir = index % 2 === 0 ? 1 : -1;
  return (
    <AbsoluteFill style={{backgroundColor: light ? '#f3ece2' : '#111'}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: light ? 'blur(36px) brightness(1.04) saturate(1.05)' : 'blur(40px) brightness(0.55) saturate(1.2)',
          scale: 1.2,
        }}
      />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            scale: pop * drift,
            translate: `${dir * 14 * t}px ${-10 * t}px`,
          }}
        />
      </AbsoluteFill>
      {light ? null : (
        <AbsoluteFill
          style={{background: 'linear-gradient(180deg, #00000066 0%, #00000000 28%, #00000000 62%, #00000088 100%)'}}
        />
      )}
    </AbsoluteFill>
  );
};
