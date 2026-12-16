import {ClipReelProps} from '../clips/types';

/** Reels kiểu "khung": cùng dữ liệu với ClipReel (cảnh video hoặc ảnh), thêm ảnh nền mùa lễ (null = nền màu) */
export type FrameReelProps = ClipReelProps & {
  background: string | null;
};
