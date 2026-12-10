import {FONT} from '../reel/fonts';

/**
 * Chữ kiểu TikTok/Reels: trắng, viền đen, không nền. Tĩnh (không hiệu ứng vào/ra) và luôn nằm
 * trong vùng an toàn 720x1200 giữa khung (y 220-1420) để không bị nút của Facebook/TikTok che.
 */
export const Caption: React.FC<{text: string; top: number; size?: number; color?: string; inset?: number}> = ({
  text,
  top,
  size = 72,
  color = '#ffffff',
  inset = 180,
}) => {
  const longest = Math.max(...text.split('\n').map((l) => l.length));
  const fit = Math.max(44, Math.min(size, Math.floor(((1080 - 2 * inset) * 1.6) / Math.max(longest, 1))));
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: inset,
        right: inset,
        textAlign: 'center',
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: fit,
        lineHeight: 1.18,
        color,
        whiteSpace: 'pre-line',
        paintOrder: 'stroke fill',
        WebkitTextStroke: `${Math.round(fit / 7)}px #000`,
        textShadow: '0 4px 18px rgba(0,0,0,0.45)',
      }}
    >
      {text}
    </div>
  );
};
