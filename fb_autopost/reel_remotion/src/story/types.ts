import {TextStyle} from '../text/theme';

export type StoryProps = {
  /** Ảnh sản phẩm trong public/, ảnh đầu là ảnh mở đầu */
  images: string[];
  /** Câu mở đầu (hiện ngay khung hình đầu tiên), xuống dòng bằng \n */
  hook: string;
  /** 2-4 dòng ngắn hiện lần lượt trên các cảnh giữa */
  beats: string[];
  price: string | null;
  /** Dòng nhỏ dưới giá, vd "Hàng có sẵn · Giao trong ngày TP.HCM" */
  note: string;
  /** Lời kêu gọi ở cảnh cuối, vd 'Comment "CAM" để đặt' */
  cta: string;
  /** Dòng phụ ở cảnh cuối, vd "Inbox Page · Zalo 0393682903" */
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
export const HOOK_F = 54; // 1,8 giây: ảnh đẹp nhất + câu mở đầu, có ngay từ khung hình đầu
export const SHOT_F = 27; // 0,9 giây mỗi cảnh: cắt nhanh để giữ người xem
export const PRICE_F = 48; // 1,6 giây: giá bật ra
export const END_F = 72; // 2,4 giây: lời kêu gọi
export const MAX_SHOTS = 6;

export const middleCount = (images: number) => Math.min(Math.max(images - 1, 1), MAX_SHOTS);
export const storyFrames = (images: number) => HOOK_F + middleCount(images) * SHOT_F + PRICE_F + END_F;
