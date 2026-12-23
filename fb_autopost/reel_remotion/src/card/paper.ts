/**
 * Vân giấy mỹ thuật vẽ bằng SVG (feTurbulence): hạt rất mịn, màu nâu nhạt, phủ lên nền kem.
 * Không dùng ảnh ngoài, không chạm vào ảnh sản phẩm (chỉ nằm dưới ảnh / trên nền).
 */
const svg = (opacity: number) =>
  `<svg xmlns='http://www.w3.org/2000/svg' width='360' height='360'>` +
  `<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/>` +
  `<feColorMatrix values='0 0 0 0 0.36 0 0 0 0 0.29 0 0 0 0 0.22 0 0 0 ${opacity} 0'/></filter>` +
  `<rect width='100%' height='100%' filter='url(%23n)'/></svg>`;

/** Giá trị cho CSS backgroundImage: vân giấy (độ đậm 0-1, mặc định rất nhẹ) */
export const paperTexture = (opacity = 0.09) => `url("data:image/svg+xml;utf8,${svg(opacity)}")`;
