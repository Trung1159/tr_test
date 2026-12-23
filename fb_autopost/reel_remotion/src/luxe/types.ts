import {ClipReelProps, ClipShot, FPS, shotFrames} from '../clips/types';

/** Ảnh cận: phóng to vào 1 vùng của ảnh (x, y: 0-1 theo bề ngang/dọc) để có cảnh cận chi tiết từ ảnh chụp */
export type LuxeShot = ClipShot & {
  crop?: {zoom: number; x: number; y: number};
  /** Ảnh sản phẩm đã tách nền (PNG trong suốt): cảnh "nổi lên", sản phẩm tách khỏi nền mờ của chính ảnh đó */
  pop?: string;
  /** Reels bộ sưu tập: các mẫu đã tách nền thay nhau ở cùng chỗ (đổi màu theo phách nhạc) trong cảnh mở đầu */
  swap?: string[];
  /** Số khung giữa 2 lần đổi mẫu (theo phách nhạc), mặc định 9 */
  swapEvery?: number;
};

/** Reels kiểu "sang mịn": cùng dữ liệu với ClipReel (cảnh video quay hoặc ảnh), thêm vài tuỳ chọn dựng */
export type LuxeReelProps = Omit<ClipReelProps, 'shots'> & {
  shots: LuxeShot[];
  /** Giây của cảnh giá / cảnh kết (công cụ dời cho khớp phách nhạc); bỏ trống thì 2 / 3 giây */
  priceSec?: number;
  endSec?: number;
  /** Thêm đoạn nối cuối video về đúng khung đầu: Reels/TikTok tự phát lại liền mạch, người xem dễ xem lại */
  loop?: boolean;
  /** Kiểu dựng, xoay vòng theo ngày để mỗi mẫu một vẻ mà vẫn chung khung (0 tạp chí, 1 thanh lịch, 2 tối giản, 3 cổ điển, 4 hiện đại mềm) */
  variant?: number;
  /** Reels bộ sưu tập: chữ riêng cho từng cảnh (vd "Xanh mint · 600K") thay cho các ý ngắn */
  labels?: string[];
};

export const LUXE_PRICE_F = 60; // 2 giây
export const LUXE_END_F = 90; // 3 giây
/** Số khung hình hoà tan giữa 2 cảnh (cảnh sau hiện dần trên cảnh trước) */
export const XF = 9;
/** Đoạn nối về khung đầu (0,6 giây) */
export const LOOP_F = 18;

const secFrames = (s: number | undefined, fallback: number) => (s ? Math.max(XF * 3, Math.round(s * FPS)) : fallback);

type Timing = Pick<LuxeReelProps, 'shots' | 'priceSec' | 'endSec' | 'loop' | 'price'>;

/** Độ dài từng đoạn theo thứ tự: các cảnh, cảnh giá (chỉ khi có giá), cảnh kết (và đoạn nối nếu loop) */
export const luxeSegments = (p: Timing) => [
  ...p.shots.map((s) => Math.max(XF * 3, shotFrames(s))),
  ...(p.price ? [secFrames(p.priceSec, LUXE_PRICE_F)] : []),
  secFrames(p.endSec, LUXE_END_F),
  ...(p.loop ? [LOOP_F] : []),
];

/** Khung bắt đầu của từng đoạn (mỗi lần chuyển cảnh chồng lên nhau XF khung) */
export const luxeStarts = (segs: number[]) =>
  segs.reduce<number[]>((acc, _, i) => [...acc, i === 0 ? 0 : acc[i - 1] + segs[i - 1] - XF], []);

export const luxeFrames = (p: Timing) => {
  const segs = luxeSegments(p);
  const starts = luxeStarts(segs);
  return starts[starts.length - 1] + segs[segs.length - 1];
};
