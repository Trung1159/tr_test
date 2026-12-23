import {Audio, Video} from '@remotion/media';
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Freeze,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {ClipShot} from '../clips/types';
import {FONT} from '../reel/fonts';
import {FONTS} from '../text/theme';
import {paperTexture} from '../card/paper';
import {LuxeReelProps, LuxeShot, luxeSegments, luxeStarts, XF} from './types';

/**
 * Reels kiểu "sang mịn" (học từ video sản phẩm thời trang/handmade viral: video dọc tràn màn hình, nhịp chậm,
 * chuyển cảnh hoà tan, chữ ít và thanh, không hiệu ứng lấp lánh):
 * - Video quay phủ kín 9:16, mỗi cảnh đẩy vào/kéo ra rất chậm (Ken Burns), cảnh sau hiện dần trên cảnh trước.
 * - Không đổi màu sản phẩm: chỉ phủ tối nhẹ ở mép (vignette) và dải tối trên/dưới cho chữ dễ đọc.
 * - Chữ: tiêu đề Playfair Display (có chân, đủ dấu tiếng Việt), ý ngắn Be Vietnam Pro mảnh, giãn chữ.
 *   Chữ nằm trong vùng an toàn 4:5 ở giữa (Facebook cắt 4:5 trong bảng tin) và tránh cột nút bên phải
 *   + chú thích dưới đáy của TikTok.
 * - Giá hiện từ mờ sang nét trên vạch mảnh; cảnh kết là ảnh sản phẩm đặt như tấm ảnh in, lời mời nhắn tin bên dưới.
 * - 3 kiểu dựng xoay vòng theo ngày (variant), cùng khung chung: 0 "tạp chí" (Playfair, hoà tan, ảnh in viền kem),
 *   1 "thanh lịch" (Cormorant nghiêng, cảnh sau trượt nhẹ lên, cảnh kết tràn ảnh), 2 "tối giản" (chữ không chân in
 *   hoa giãn, cảnh sau thu từ gần về, cảnh kết nền kem kiểu catalog).
 * - Bản 15-20 giây (23/12): câu mở đầu đọc được ngay trong 0,3 giây đầu; điểm chuyển cảnh do công cụ đặt đúng phách
 *   nhạc (beats.py); cảnh cận (crop) xen cảnh toàn để đổi nhịp nhìn; đoạn cuối nối về đúng khung đầu (loop) để video
 *   tự phát lại liền mạch.
 */

const CREAM = '#fbf6ee';
const INK = '#2a211a';

type Look = {
  hookFont: string;
  hookWeight: [number, number];
  hookSize: [number, number];
  hookUpper: boolean;
  hookSpacing: [number, number];
  beatFont: string;
  beatSize: number;
  beatWeight: number;
  priceFont: string;
  priceSize: number;
  ctaFont: string;
};

const LOOKS: Look[] = [
  {
    hookFont: FONTS.playfair, hookWeight: [600, 500], hookSize: [92, 76], hookUpper: false, hookSpacing: [0.05, 0.005],
    beatFont: FONT, beatSize: 46, beatWeight: 500, priceFont: FONTS.playfair, priceSize: 150, ctaFont: FONTS.playfair,
  },
  {
    hookFont: FONTS.cormorantItalic, hookWeight: [600, 500], hookSize: [112, 92], hookUpper: false,
    hookSpacing: [0.04, 0.0], beatFont: FONTS.cormorant, beatSize: 58, beatWeight: 600, priceFont: FONTS.cormorant,
    priceSize: 176, ctaFont: FONTS.cormorantItalic,
  },
  {
    hookFont: FONT, hookWeight: [600, 500], hookSize: [66, 54], hookUpper: true, hookSpacing: [0.2, 0.12],
    beatFont: FONT, beatSize: 42, beatWeight: 500, priceFont: FONT, priceSize: 128, ctaFont: FONT,
  },
  // 3 "cổ điển": EB Garamond nghiêng, cảnh sau hiện từ mờ nhoè sang nét
  {
    hookFont: FONTS.garamondItalic, hookWeight: [600, 500], hookSize: [100, 84], hookUpper: false,
    hookSpacing: [0.03, 0.0], beatFont: FONTS.garamond, beatSize: 52, beatWeight: 500, priceFont: FONTS.garamond,
    priceSize: 164, ctaFont: FONTS.garamondItalic,
  },
  // 4 "hiện đại mềm": Fraunces bo tròn + Manrope giãn chữ, cảnh sau trượt nhẹ từ phải sang
  {
    hookFont: FONTS.fraunces, hookWeight: [600, 400], hookSize: [88, 72], hookUpper: false, hookSpacing: [0.02, -0.005],
    beatFont: FONTS.manrope, beatSize: 42, beatWeight: 600, priceFont: FONTS.fraunces, priceSize: 150,
    ctaFont: FONTS.fraunces,
  },
];
/** Cảnh kết theo kiểu dựng: ảnh in viền kem / ảnh tràn khung / nền kem catalog */
const END_KIND: ('print' | 'full' | 'catalog')[] = ['print', 'full', 'catalog', 'full', 'catalog'];

const LookContext = React.createContext<{look: Look; variant: number}>({look: LOOKS[0], variant: 0});
const useLook = () => React.useContext(LookContext);
const SAFE_W = 760; // bề ngang tối đa của chữ: tránh cột nút TikTok bên phải
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const soft = Easing.bezier(0.25, 0.1, 0.25, 1);
const shadow = '0 2px 6px #0000004d, 0 6px 28px #00000059';

/** Hiện dần khi vào đoạn (trừ đoạn đầu), để hoà tan với đoạn trước */
const FadeIn: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => {
  const frame = useCurrentFrame();
  const {variant} = useLook();
  const p = first ? 1 : interpolate(frame, [0, XF], [0, 1], {...clamp, easing: soft});
  // Kiểu 1: cảnh sau trượt nhẹ lên; kiểu 2: thu từ gần về (như máy quay lùi nhẹ); kiểu 3: từ mờ nhoè sang nét;
  // kiểu 4: trượt nhẹ từ phải sang; kiểu 0: hoà tan
  const move =
    variant === 1
      ? {translate: `0px ${interpolate(p, [0, 1], [70, 0])}px`}
      : variant === 2
        ? {scale: interpolate(p, [0, 1], [1.08, 1])}
        : variant === 3
          ? {filter: `blur(${interpolate(p, [0, 1], [14, 0])}px)`}
          : variant === 4
            ? {translate: `${interpolate(p, [0, 1], [90, 0])}px 0px`}
            : {};
  return <AbsoluteFill style={{opacity: p, ...move}}>{children}</AbsoluteFill>;
};

/** Đoạn video quay phủ kín khung, trôi chậm: cảnh chẵn đẩy vào, cảnh lẻ kéo ra */
const VideoShot: React.FC<{shot: Extract<ClipShot, {kind: 'video'}>; index: number}> = ({shot, index}) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {...clamp, easing: soft});
  // Cảnh chẵn đẩy vào, cảnh lẻ kéo ra; mỗi cảnh thứ 3 kéo ra từ xa hơn (lộ dần cả chiếc) để đổi nhịp nhìn
  const zoom =
    index % 3 === 2
      ? interpolate(t, [0, 1], [1.14, 1.0])
      : index % 2 === 0
        ? interpolate(t, [0, 1], [1.0, 1.08])
        : interpolate(t, [0, 1], [1.08, 1.0]);
  return (
    <AbsoluteFill style={{backgroundColor: '#111'}}>
      <Video
        name="Video quay"
        src={staticFile(shot.src)}
        trimBefore={Math.round(shot.start * fps)}
        muted
        objectFit="cover"
        style={{width: '100%', height: '100%', scale: zoom}}
      />
    </AbsoluteFill>
  );
};

/** Cảnh cận từ ảnh: phủ kín khung, phóng vào vùng chi tiết rồi trôi chậm sâu thêm (cận mũi len, nắp lon, quai) */
const CropShot: React.FC<{src: string; crop: {zoom: number; x: number; y: number}; index: number}> = ({
  src,
  crop,
  index,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {...clamp, easing: soft});
  const dir = index % 2 === 0 ? 1 : -1;
  return (
    <AbsoluteFill style={{backgroundColor: '#141210', overflow: 'hidden'}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: `${crop.x * 100}% ${crop.y * 100}%`,
          transformOrigin: `${crop.x * 100}% ${crop.y * 100}%`,
          scale: crop.zoom * interpolate(t, [0, 1], [1, 1.07]),
          translate: `${dir * 14 * t}px 0px`,
        }}
      />
    </AbsoluteFill>
  );
};

/** Ảnh đặt trọn (không cắt mất túi) trên nền chính ảnh đó làm mờ tối, trôi chậm */
const PhotoShot: React.FC<{src: string; index: number}> = ({src, index}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], {...clamp, easing: soft});
  const dir = index % 2 === 0 ? 1 : -1;
  return (
    <AbsoluteFill style={{backgroundColor: '#141210'}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'blur(44px) brightness(0.5)',
          scale: 1.25,
        }}
      />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <Img
          src={staticFile(src)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            scale: 1 + 0.06 * t,
            translate: `${dir * 12 * t}px ${-8 * t}px`,
          }}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Nửa giây đầu: cảnh mở đầu lùi nhanh từ gần về (mạnh lúc đầu, dịu dần) để mắt người đang lướt bắt được chuyển
 * động ngay khung đầu; khung 0 giống hệt khung cuối của đoạn nối nên video vẫn lặp liền mạch. */
const Opening: React.FC<{children: React.ReactNode; disabled?: boolean}> = ({children, disabled}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        scale: disabled ? 1 : interpolate(frame, [0, 16], [1.1, 1], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)}),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

/**
 * Cảnh mở đầu dựng bằng code, không cần quay: sản phẩm đã tách nền nổi lên trên nền là chính ảnh đó làm mờ.
 * Nửa giây đầu sản phẩm hạ từ gần xuống và đáp nhẹ (bóng đổ hiện dần dưới đáy), nền trôi ngược chiều tạo chiều sâu;
 * sau đó trôi rất chậm. Chỉ phóng to/dời chỗ, không đổi màu hay méo sản phẩm.
 */
const PopShot: React.FC<{src: string; pop: string; swap?: string[]; swapEvery?: number}> = ({
  src,
  pop,
  swap,
  swapEvery = 9,
}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {variant} = useLook();
  // Mỗi kiểu dựng một cách xuất hiện: 0 hạ từ trên xuống, 1 nhô lên từ dưới, 2 lùi từ rất gần về (chậm hơn)
  const from =
    [{y: -50, s: 1.16, f: 18}, {y: 80, s: 1.08, f: 18}, {y: 0, s: 1.3, f: 26}, {y: 40, s: 1.12, f: 24}, {y: -30, s: 1.2, f: 20}][
      variant
    ] ?? {y: -50, s: 1.16, f: 18};
  const land = interpolate(frame, [0, from.f], [0, 1], {...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1)});
  // Đoạn nối cuối video chỉ dài 18 khung (đứng ở khung 0): giữ mốc tăng dần để không lỗi
  const t = interpolate(frame, [18, Math.max(19, durationInFrames)], [0, 1], {...clamp, easing: soft});
  return (
    <AbsoluteFill style={{backgroundColor: '#141210', overflow: 'hidden'}}>
      <Img
        src={staticFile(src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'blur(36px) brightness(0.55) saturate(0.9)',
          scale: interpolate(land, [0, 1], [1.4, 1.28]) + 0.04 * t,
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, #00000000 40%, #00000073 100%)'}} />
      {/* Bóng đổ mềm dưới đáy sản phẩm, rõ dần khi sản phẩm "đáp" xuống */}
      <div
        style={{
          position: 'absolute',
          left: 190,
          top: 1440,
          width: 700,
          height: 90,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at 50% 50%, #000000a6 0%, #00000040 55%, #00000000 75%)',
          opacity: land,
          scale: interpolate(land, [0, 1], [1.25, 1]),
          filter: 'blur(6px)',
        }}
      />
      {/* Đổi mẫu: mỗi swapEvery khung thay bằng mẫu kế tiếp ở đúng chỗ đó (cắt thẳng, khớp phách nhạc) */}
      <Img
        src={staticFile(swap && swap.length > 1 ? swap[Math.floor(frame / Math.max(3, swapEvery)) % swap.length] : pop)}
        style={{
          position: 'absolute',
          left: 90,
          top: 590,
          width: 900,
          height: 900,
          objectFit: 'contain',
          objectPosition: '50% 100%',
          transformOrigin: '50% 100%',
          scale: interpolate(land, [0, 1], [from.s, 1]) + 0.035 * t,
          translate: `0px ${interpolate(land, [0, 1], [from.y, 0]) - 10 * t}px`,
          filter: 'drop-shadow(0px 18px 26px #00000059)',
        }}
      />
    </AbsoluteFill>
  );
};

const Shot: React.FC<{shot: LuxeShot; index: number}> = ({shot, index}) =>
  shot.kind === 'video' ? (
    <VideoShot shot={shot} index={index} />
  ) : shot.pop ? (
    <PopShot src={shot.src} pop={shot.pop} swap={shot.swap} swapEvery={shot.swapEvery} />
  ) : shot.crop ? (
    <CropShot src={shot.src} crop={shot.crop} index={index} />
  ) : (
    <PhotoShot src={shot.src} index={index} />
  );

/** Phủ tối nhẹ ở mép và dải trên/dưới để chữ trắng dễ đọc; không đổi màu sản phẩm ở giữa */
const Grade: React.FC = () => (
  <>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, #00000000 52%, #00000066 100%)'}} />
    <AbsoluteFill
      style={{
        background:
          'linear-gradient(180deg, #00000080 0%, #00000042 22%, #00000000 34%, #00000000 50%, #00000080 76%, #000000a6 100%)',
      }}
    />
  </>
);

/** Hiện từ mờ sang nét, trôi lên nhẹ; tắt dần ở cuối đoạn */
const useReveal = (delay = 0, length = 20, out = 10) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const p = interpolate(frame - delay, [0, length], [0, 1], {...clamp, easing: soft});
  const o = interpolate(frame, [durationInFrames - out, durationInFrames], [1, 0], clamp);
  return {p, o};
};

/** Tên shop nhỏ, in hoa giãn chữ, kẹp giữa 2 vạch mảnh ở trên cùng */
const BrandLine: React.FC<{brand: string; top?: number; color?: string}> = ({brand, top = 236, color = CREAM}) => {
  const {p, o} = useReveal(4, 24, 12);
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 22,
        opacity: p * o * 0.92,
      }}
    >
      <div style={{width: interpolate(p, [0, 1], [0, 54]), height: 1.5, backgroundColor: color}} />
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: 28,
          letterSpacing: '0.34em',
          textTransform: 'uppercase',
          color,
          textShadow: color === CREAM ? shadow : 'none',
          marginRight: '-0.34em',
        }}
      >
        {brand}
      </div>
      <div style={{width: interpolate(p, [0, 1], [0, 54]), height: 1.5, backgroundColor: color}} />
    </div>
  );
};

/** Câu mở đầu: chữ có chân, từng dòng hiện từ mờ sang nét, giãn chữ thu dần về (kiểu tạp chí) */
const Hook: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
  const {look} = useLook();
  const {durationInFrames} = useVideoConfig();
  const lines = text.split('\n').filter(Boolean).slice(0, 3);
  const out = interpolate(frame, [durationInFrames - 10, durationInFrames], [1, 0], clamp);
  // Quầng tối hiện cùng chữ: khung đầu tiên chỉ có cảnh, trùng với khung cuối của đoạn nối (video lặp liền mạch)
  const halo = interpolate(frame, [0, 8], [0, 1], {...clamp, easing: soft});
  return (
    <>
    {/* Quầng tối mềm sau chữ: sản phẩm màu trắng/sáng vẫn đọc rõ câu mở đầu */}
    <div
      style={{
        position: 'absolute',
        top: 190,
        left: 0,
        width: 1080,
        height: 520,
        opacity: out * halo,
        background: 'radial-gradient(ellipse 60% 48% at 50% 52%, #00000094 0%, #0000004d 55%, #00000000 100%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        top: 318,
        left: (1080 - SAFE_W - 80) / 2,
        width: SAFE_W + 80,
        textAlign: 'center',
        opacity: out,
      }}
    >
      {lines.map((line, i) => {
        // Dòng đầu rõ hẳn sau ~0,3 giây (người xem quyết định lướt hay xem trong 1-3 giây đầu)
        const p = interpolate(frame - i * 4, [0, 10], [0, 1], {...clamp, easing: soft});
        // Dòng dài thì thu nhỏ chữ cho vừa 1 dòng (chữ in hoa giãn rộng hơn chữ thường), không rớt 1 chữ xuống dòng
        const base = look.hookSize[i === 0 ? 0 : 1];
        const perChar = look.hookUpper ? 0.66 + Math.max(...look.hookSpacing) : 0.5;
        const size = Math.min(base, Math.floor((SAFE_W + 60) / (Math.max(1, line.length) * perChar)));
        return (
          <div
            key={i}
            style={{
              fontFamily: look.hookFont,
              fontWeight: look.hookWeight[i === 0 ? 0 : 1],
              fontSize: size,
              textWrap: 'balance',
              lineHeight: look.hookUpper ? 1.3 : 1.16,
              textTransform: look.hookUpper ? 'uppercase' : 'none',
              color: CREAM,
              textShadow: shadow,
              opacity: p,
              translate: `0px ${interpolate(p, [0, 1], [16, 0])}px`,
              letterSpacing: `${interpolate(frame - i * 4, [0, 40], look.hookSpacing, {...clamp, easing: soft})}em`,
              filter: `blur(${interpolate(p, [0, 1], [6, 0])}px)`,
            }}
          >
            {line}
          </div>
        );
      })}
    </div>
    </>
  );
};

/** Ý ngắn ở 1/3 dưới: vạch mảnh rồi chữ mảnh giãn nhẹ */
const Beat: React.FC<{text: string}> = ({text}) => {
  const {p, o} = useReveal(3, 16, 8);
  const {look} = useLook();
  return (
    <>
    {/* Quầng tối mềm sau chữ: ảnh nền sáng (nón trắng, túi màu nhạt) vẫn đọc rõ tên mẫu, ý ngắn */}
    <div
      style={{
        position: 'absolute',
        top: 1190,
        left: 0,
        width: 1080,
        height: 360,
        opacity: p * o,
        background: 'radial-gradient(ellipse 52% 46% at 50% 52%, #00000085 0%, #00000045 55%, #00000000 100%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        top: 1318,
        left: (1080 - SAFE_W) / 2,
        width: SAFE_W,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 22,
        opacity: o,
      }}
    >
      <div style={{width: interpolate(p, [0, 1], [0, 70]), height: 2, backgroundColor: CREAM, opacity: 0.85}} />
      <div
        style={{
          fontFamily: look.beatFont,
          fontWeight: look.beatWeight,
          fontSize: look.beatSize,
          lineHeight: 1.3,
          textWrap: 'balance',
          letterSpacing: '0.03em',
          textAlign: 'center',
          color: CREAM,
          textShadow: shadow,
          opacity: p,
          translate: `0px ${interpolate(p, [0, 1], [18, 0])}px`,
        }}
      >
        {text}
      </div>
    </div>
    </>
  );
};

/** Giá: số lớn chữ có chân hiện từ mờ sang nét giữa 2 vạch mảnh, dòng ghi chú nhỏ bên dưới */
const Price: React.FC<{price: string; note: string}> = ({price, note}) => {
  const {p, o} = useReveal(4, 20, 8);
  const {look} = useLook();
  const n = useReveal(14, 16, 8).p;
  return (
    <>
    <div
      style={{
        position: 'absolute',
        top: 1040,
        left: 0,
        width: 1080,
        height: 460,
        opacity: p * o,
        background: 'radial-gradient(ellipse 54% 46% at 50% 50%, #00000080 0%, #00000040 55%, #00000000 100%)',
      }}
    />
    <div
      style={{
        position: 'absolute',
        top: 1150,
        left: (1080 - SAFE_W) / 2,
        width: SAFE_W,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        opacity: o,
      }}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
        <div style={{width: interpolate(p, [0, 1], [0, 90]), height: 1.5, backgroundColor: CREAM}} />
        <div
          style={{
            fontFamily: look.priceFont,
            fontWeight: 500,
            fontSize: look.priceSize,
            lineHeight: 1,
            fontVariantNumeric: 'lining-nums',
            letterSpacing: '0.02em',
            color: CREAM,
            textShadow: shadow,
            opacity: p,
            scale: interpolate(p, [0, 1], [1.05, 1]),
            filter: `blur(${interpolate(p, [0, 1], [10, 0])}px)`,
          }}
        >
          {price}
        </div>
        <div style={{width: interpolate(p, [0, 1], [0, 90]), height: 1.5, backgroundColor: CREAM}} />
      </div>
      {note ? (
        <div
          style={{
            marginTop: 34,
            fontFamily: FONT,
            fontWeight: 500,
            fontSize: 36,
            lineHeight: 1.4,
            letterSpacing: '0.04em',
            textAlign: 'center',
            whiteSpace: 'pre-line',
            color: CREAM,
            textShadow: shadow,
            opacity: n,
            translate: `0px ${interpolate(n, [0, 1], [14, 0])}px`,
          }}
        >
          {note}
        </div>
      ) : null}
    </div>
    </>
  );
};

/** Kiểu 1: ảnh tràn khung trôi chậm, lời mời nhắn tin chữ nghiêng trên dải tối dưới đáy */
const EndFull: React.FC<{src: string; cta: string; contact: string}> = ({src, cta, contact}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const {look} = useLook();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
  const c = interpolate(frame - 8, [0, 18], [0, 1], {...clamp, easing: soft});
  const k = interpolate(frame - 16, [0, 16], [0, 1], {...clamp, easing: soft});
  return (
    <AbsoluteFill style={{backgroundColor: '#141210'}}>
      <Img
        src={staticFile(src)}
        style={{width: '100%', height: '100%', objectFit: 'cover', scale: interpolate(t, [0, 1], [1.04, 1.1])}}
      />
      <AbsoluteFill
        style={{background: 'linear-gradient(180deg, #00000000 45%, #0000008c 72%, #000000c4 100%)'}}
      />
      <div style={{position: 'absolute', top: 1180, left: (1080 - SAFE_W - 80) / 2, width: SAFE_W + 80, textAlign: 'center'}}>
        <div style={{width: interpolate(c, [0, 1], [0, 80]), height: 1.5, backgroundColor: CREAM, margin: '0 auto 30px'}} />
        <div
          style={{
            fontFamily: look.ctaFont,
            fontWeight: 600,
            fontSize: 76,
            lineHeight: 1.15,
            textWrap: 'balance',
            color: CREAM,
            textShadow: shadow,
            opacity: c,
            translate: `0px ${interpolate(c, [0, 1], [18, 0])}px`,
          }}
        >
          {cta}
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: FONT,
            fontWeight: 500,
            fontSize: 34,
            letterSpacing: '0.06em',
            color: CREAM,
            textShadow: shadow,
            opacity: k * 0.92,
          }}
        >
          {contact}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Kiểu 2: nền kem sáng kiểu catalog, ảnh sản phẩm đặt trọn ở trên, chữ mực đậm in hoa giãn bên dưới */
const EndCatalog: React.FC<{src: string; cta: string; contact: string}> = ({src, cta, contact}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
  const c = interpolate(frame - 8, [0, 18], [0, 1], {...clamp, easing: soft});
  const k = interpolate(frame - 16, [0, 16], [0, 1], {...clamp, easing: soft});
  return (
    <AbsoluteFill style={{backgroundColor: '#f3ece2', backgroundImage: paperTexture(0.08)}}>
      <div style={{position: 'absolute', top: 300, left: 150, width: 780, height: 860, overflow: 'hidden'}}>
        <Img
          src={staticFile(src)}
          style={{width: '100%', height: '100%', objectFit: 'cover', scale: interpolate(t, [0, 1], [1.0, 1.06])}}
        />
      </div>
      <div style={{position: 'absolute', top: 1222, left: (1080 - SAFE_W) / 2, width: SAFE_W, textAlign: 'center'}}>
        <div
          style={{
            fontFamily: FONT,
            fontWeight: 600,
            fontSize: 44,
            lineHeight: 1.35,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            textWrap: 'balance',
            color: INK,
            opacity: c,
            translate: `0px ${interpolate(c, [0, 1], [16, 0])}px`,
          }}
        >
          {cta}
        </div>
        <div style={{width: interpolate(c, [0, 1], [0, 70]), height: 2, backgroundColor: INK, margin: '28px auto', opacity: 0.6}} />
        <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 32, letterSpacing: '0.08em', color: INK, opacity: k * 0.85}}>
          {contact}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Cảnh kết: ảnh sản phẩm như tấm ảnh in viền kem trên nền chính ảnh làm mờ, lời mời nhắn tin bên dưới */
const EndCard: React.FC<{src: string; cta: string; contact: string}> = (props) => {
  const {variant} = useLook();
  const kind = END_KIND[variant] ?? 'print';
  if (kind === 'full') return <EndFull {...props} />;
  if (kind === 'catalog') return <EndCatalog {...props} />;
  return <EndPrint {...props} />;
};

const EndPrint: React.FC<{src: string; cta: string; contact: string}> = ({src, cta, contact}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const t = interpolate(frame, [0, durationInFrames], [0, 1], clamp);
  const c = interpolate(frame - 10, [0, 18], [0, 1], {...clamp, easing: soft});
  const k = interpolate(frame - 18, [0, 16], [0, 1], {...clamp, easing: soft});
  return (
    <AbsoluteFill style={{backgroundColor: '#141210'}}>
      <Img
        src={staticFile(src)}
        style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(48px) brightness(0.42)', scale: 1.25}}
      />
      <div
        style={{
          position: 'absolute',
          top: 312,
          left: 180,
          width: 720,
          height: 860,
          padding: 16,
          backgroundColor: CREAM,
          boxShadow: '0 30px 80px #00000080',
          scale: interpolate(t, [0, 1], [1, 1.03]),
        }}
      >
        <div style={{width: '100%', height: '100%', overflow: 'hidden'}}>
          <Img
            src={staticFile(src)}
            style={{width: '100%', height: '100%', objectFit: 'cover', scale: interpolate(t, [0, 1], [1.02, 1.08])}}
          />
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 1228,
          left: (1080 - SAFE_W - 80) / 2,
          width: SAFE_W + 80,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONTS.playfair,
            fontWeight: 500,
            fontSize: 60,
            lineHeight: 1.2,
            textWrap: 'balance',
            color: CREAM,
            textShadow: shadow,
            opacity: c,
            translate: `0px ${interpolate(c, [0, 1], [20, 0])}px`,
            filter: `blur(${interpolate(c, [0, 1], [6, 0])}px)`,
          }}
        >
          {cta}
        </div>
        <div
          style={{
            marginTop: 30,
            fontFamily: FONT,
            fontWeight: 500,
            fontSize: 34,
            letterSpacing: '0.06em',
            color: CREAM,
            textShadow: shadow,
            opacity: k * 0.92,
          }}
        >
          {contact}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const LuxeReel: React.FC<LuxeReelProps> = ({
  shots,
  hook,
  beats,
  priceShot,
  price,
  note,
  endPhoto,
  cta,
  contact,
  brand,
  music,
  musicStart,
  priceSfx,
  priceSec,
  endSec,
  loop,
  variant = 0,
  labels,
}) => {
  const v = ((Math.round(variant) % LOOKS.length) + LOOKS.length) % LOOKS.length;
  const {fps, durationInFrames} = useVideoConfig();
  const segs = luxeSegments({shots, priceSec, endSec, loop, price});
  const starts = luxeStarts(segs);
  const hasPrice = Boolean(price);
  const priceI = shots.length;
  const endI = shots.length + (hasPrice ? 1 : 0);
  const loopI = endI + 1;
  const middle = shots.length - 1;
  const beatOf = (i: number) => (beats.length && middle > 0 ? beats[Math.floor((i * beats.length) / middle)] : '');
  // Chữ của một đoạn hiện từ lúc đoạn đó đã rõ hẳn tới lúc đoạn sau bắt đầu hiện
  const textFrom = (i: number) => starts[i] + (i === 0 ? 0 : XF);
  const textLen = (i: number) => starts[i] + segs[i] - (i + 1 < segs.length ? XF : 0) - textFrom(i);
  // Mỗi ý ngắn hiện 1 lần, kéo qua các cảnh liền nhau được giao cùng ý (video 15-20 giây có nhiều cảnh hơn số ý)
  // Reels bộ sưu tập: chữ riêng từng cảnh (labels), kể cả cảnh đầu; Reels sản phẩm: các ý ngắn từ cảnh thứ 2
  const perShot = labels ? shots.map((_, i) => labels[i] || '') : shots.map((_, i) => (i === 0 ? '' : beatOf(i - 1)));
  const beatGroups: {text: string; first: number; last: number}[] = [];
  perShot.forEach((text, i) => {
    const g = beatGroups[beatGroups.length - 1];
    if (!text) return;
    if (g && g.text === text && g.last === i - 1) g.last = i;
    else beatGroups.push({text, first: i, last: i});
  });
  return (
    <LookContext.Provider value={{look: LOOKS[v], variant: v}}>
    <AbsoluteFill style={{backgroundColor: '#000', fontVariantNumeric: 'lining-nums'}}>
      {shots.map((shot, i) => (
        <Sequence key={i} name={i === 0 ? 'Mở đầu' : `Cảnh ${i + 1}`} from={starts[i]} durationInFrames={segs[i]}>
          <FadeIn first={i === 0}>
            {i === 0 && !shot.pop ? (
              <Opening>
                <Shot shot={shot} index={i} />
              </Opening>
            ) : (
              <Shot shot={shot} index={i} />
            )}
          </FadeIn>
        </Sequence>
      ))}
      {hasPrice ? (
        <Sequence name="Cảnh giá" from={starts[priceI]} durationInFrames={segs[priceI]}>
          <FadeIn first={false}>
            <Shot shot={priceShot} index={priceI} />
          </FadeIn>
        </Sequence>
      ) : null}
      <Grade />
      <Sequence name="Cảnh kết" from={starts[endI]} durationInFrames={segs[endI]}>
        <FadeIn first={false}>
          <EndCard src={endPhoto} cta={cta} contact={contact} />
        </FadeIn>
      </Sequence>
      {loop ? (
        // Đoạn nối: hiện lại đúng khung đầu (cảnh mở đầu đứng yên, chưa có chữ) để lúc phát lại không bị giật
        <Sequence name="Nối về đầu" from={starts[loopI]} durationInFrames={segs[loopI]}>
          <FadeIn first={false}>
            <Freeze frame={0}>
              <Opening disabled={Boolean(shots[0].pop)}>
                <Shot shot={shots[0]} index={0} />
              </Opening>
              <Grade />
            </Freeze>
          </FadeIn>
        </Sequence>
      ) : null}
      <Sequence name="Tên shop" durationInFrames={starts[endI] + XF}>
        <BrandLine brand={brand} />
      </Sequence>
      <Sequence name="Tên shop (kết)" from={starts[endI] + XF} durationInFrames={segs[endI] - XF}>
        <BrandLine brand={brand} top={226} color={END_KIND[v] === 'catalog' ? INK : CREAM} />
      </Sequence>
      <Sequence name="Câu mở đầu" durationInFrames={textLen(0)}>
        <Hook text={hook} />
      </Sequence>
      {beatGroups.map((g, k) => (
        <Sequence
          key={k}
          name={`Ý ${k + 1}`}
          from={textFrom(g.first)}
          durationInFrames={textFrom(g.last) + textLen(g.last) - textFrom(g.first)}
        >
          <Beat text={g.text} />
        </Sequence>
      ))}
      {price ? (
        <Sequence name="Chữ giá" from={textFrom(priceI) - 4} durationInFrames={textLen(priceI) + 4}>
          <Price price={price} note={note} />
        </Sequence>
      ) : null}
      {music ? (
        <Audio
          name="Nhạc nền"
          src={staticFile(music)}
          trimBefore={Math.round(musicStart * fps)}
          volume={(f) => interpolate(f, [0, 4, durationInFrames - 30, durationInFrames], [0, 0.8, 0.8, 0], clamp)}
        />
      ) : null}
      {priceSfx && price ? (
        <Sequence name="Âm thanh giá" from={starts[priceI]} layout="none">
          <Audio src={staticFile(priceSfx)} volume={0.45} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
    </LookContext.Provider>
  );
};
