import {TextStyle} from '../text/theme';

/** Một cảnh trong Reels: đoạn cắt từ video quay thật, hoặc 1 ảnh chụp chi tiết */
export type ClipShot =
  | {kind: 'video'; src: string; /** giây bắt đầu trong file video */ start: number; /** giây */ duration: number}
  | {kind: 'photo'; src: string; /** giây */ duration: number};

export type ClipReelProps = {
  /** Cảnh đầu là cảnh mở đầu (kèm câu hook), các cảnh sau kèm từng ý ngắn */
  shots: ClipShot[];
  hook: string;
  beats: string[];
  /** Cảnh giá bật ra (nên là video sản phẩm rõ nhất) */
  priceShot: ClipShot;
  price: string | null;
  note: string;
  /** Ảnh nền cho cảnh kêu gọi cuối */
  endPhoto: string;
  cta: string;
  contact: string;
  brand: string;
  accent: string;
  music: string | null;
  musicStart: number;
  priceSfx: string | null;
  /** Kiểu chữ: sticker (mặc định), handwritten, magazine, bold */
  textStyle?: TextStyle;
};

export const FPS = 30;
export const PRICE_F = 54; // 1,8 giây
export const END_F = 72; // 2,4 giây

export const shotFrames = (s: ClipShot) => Math.max(12, Math.round(s.duration * FPS));
export const clipFrames = (p: Pick<ClipReelProps, 'shots'>) =>
  p.shots.reduce((sum, s) => sum + shotFrames(s), 0) + PRICE_F + END_F;
