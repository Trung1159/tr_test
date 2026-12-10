export type ReelProps = {
  /** Ảnh sản phẩm trong public/, ảnh đầu là ảnh bìa */
  images: string[];
  headline: string;
  cta: string;
  price: string | null;
  brand: string;
  subline: string;
  /** Màu nhấn lấy từ sản phẩm, dạng #rrggbb */
  accent: string;
  music: string | null;
  musicStart: number;
  priceSfx: string | null;
};

export const FPS = 30;
export const HOOK = 84; // 2,8 giây đầu: ảnh bìa + chữ mở đầu
export const OUTRO = 105; // 3,5 giây cuối: giá + lời kêu gọi
export const TRANSITION = 12;
const MIN_TOTAL = 16 * FPS;

/** Thời lượng mỗi ảnh ở giữa, đủ để cả video dài ít nhất 16 giây */
export const shotFrames = (count: number): number => {
  const middle = Math.max(count - 1, 1);
  const need = Math.ceil((MIN_TOTAL - HOOK - OUTRO + count * TRANSITION) / middle);
  return Math.min(Math.max(78, need), 120);
};

export const totalFrames = (count: number): number => {
  const middle = Math.max(count - 1, 0);
  return HOOK + middle * shotFrames(count) + OUTRO - (middle + 1) * TRANSITION;
};
