import {ClipShot} from '../clips/types';

/** Một cảnh của video TikTok nhịp nhanh: đoạn video quay hoặc ảnh.
 * crop: phóng vào 1 vùng ảnh để có cảnh cận (x, y: 0-1). fit "contain": ảnh đặt trọn trên nền chính ảnh đó làm mờ
 * (cảnh thấy cả chiếc), "card": ảnh đặt trọn trong khung bo góc phía dưới chừa chỗ cho chữ giá ở trên (cảnh cuối),
 * mặc định "cover" (phủ kín khung, cảnh cận). */
export type FastShot = ClipShot & {
  crop?: {zoom: number; x: number; y: number};
  fit?: 'cover' | 'contain' | 'card';
  /** Chữ hiện trên cảnh này (cảnh liền nhau cùng chữ thì chữ đứng yên qua các cảnh); có ở bất kỳ cảnh nào thì
   * thay cho cách chia đều `beats` */
  label?: string;
};

/** Video TikTok kiểu "nhịp nhanh" (bản riêng cho TikTok, Reels Facebook vẫn dùng kiểu sang mịn):
 * cảnh đầu kèm câu mở đầu, các cảnh giữa kèm từng ý ngắn, cảnh cuối kèm giá và lời mời nhắn tin. */
export type TikTokReelProps = {
  shots: FastShot[];
  hook: string;
  beats: string[];
  price: string | null;
  /** Dòng phụ dưới giá, vd "Có sẵn · Giao trong ngày TP.HCM" */
  info: string;
  /** Lời mời nhắn tin ở cảnh cuối, vd "Nhắn Zalo 0393682903" */
  contact: string;
  /** Số cảnh đầu giữ câu mở đầu (mặc định 2: người xem quyết định xem tiếp trong khoảng 2 giây đầu) */
  hookShots?: number;
  music: string | null;
  musicStart: number;
};

export const FPS = 30;
/** Cảnh ngắn nhất 12 khung (0,4 giây) */
export const fastFrames = (s: FastShot) => Math.max(12, Math.round(s.duration * FPS));
export const fastStarts = (shots: FastShot[]) =>
  shots.reduce<number[]>((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + fastFrames(shots[i - 1])], []);
export const tiktokFrames = (p: Pick<TikTokReelProps, 'shots'>) =>
  p.shots.reduce((sum, s) => sum + fastFrames(s), 0);
