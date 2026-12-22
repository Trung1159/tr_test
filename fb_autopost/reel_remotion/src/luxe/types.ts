import {ClipReelProps, shotFrames} from '../clips/types';

/** Reels kiểu "sang mịn": cùng dữ liệu với ClipReel (cảnh video quay hoặc ảnh) */
export type LuxeReelProps = ClipReelProps;

export const LUXE_PRICE_F = 60; // 2 giây
export const LUXE_END_F = 90; // 3 giây
/** Số khung hình hoà tan giữa 2 cảnh (cảnh sau hiện dần trên cảnh trước) */
export const XF = 9;

/** Độ dài từng đoạn theo thứ tự: các cảnh, cảnh giá, cảnh kết */
export const luxeSegments = (p: Pick<ClipReelProps, 'shots'>) => [
  ...p.shots.map((s) => Math.max(XF * 3, shotFrames(s))),
  LUXE_PRICE_F,
  LUXE_END_F,
];

/** Khung bắt đầu của từng đoạn (mỗi lần chuyển cảnh chồng lên nhau XF khung) */
export const luxeStarts = (segs: number[]) =>
  segs.reduce<number[]>((acc, _, i) => [...acc, i === 0 ? 0 : acc[i - 1] + segs[i - 1] - XF], []);

export const luxeFrames = (p: Pick<ClipReelProps, 'shots'>) => {
  const segs = luxeSegments(p);
  const starts = luxeStarts(segs);
  return starts[starts.length - 1] + segs[segs.length - 1];
};
