import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';

/** Nhãn giá bật ra bằng lò xo, xoay nhẹ */
export const PriceStamp: React.FC<{price: string; accent: string; size?: number; style?: React.CSSProperties}> = ({
  price,
  accent,
  size = 250,
  style,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 9, stiffness: 140}});
  return (
    <div
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: accent,
        border: '8px solid white',
        boxShadow: '0 20px 50px #00000088',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT,
        color: 'white',
        scale: interpolate(p, [0, 1], [0, 1]),
        rotate: `${interpolate(p, [0, 1], [-40, -10])}deg`,
        ...style,
      }}
    >
      <div style={{fontWeight: 600, fontSize: size * 0.13, letterSpacing: 2}}>CHỈ</div>
      <div style={{fontWeight: 900, fontSize: size * 0.3, lineHeight: 1}}>{price}</div>
    </div>
  );
};
