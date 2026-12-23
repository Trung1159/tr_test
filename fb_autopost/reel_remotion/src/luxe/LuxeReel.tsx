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
 * - Bản 15-20 giây (23/12): câu mở đầu đọc được ngay trong 0,3 giây đầu; điểm chuyển cảnh do công cụ đặt đúng phách
 *   nhạc (beats.py); cảnh cận (crop) xen cảnh toàn để đổi nhịp nhìn; đoạn cuối nối về đúng khung đầu (loop) để video
 *   tự phát lại liền mạch.
 */

const CREAM = '#fbf6ee';
const SAFE_W = 760; // bề ngang tối đa của chữ: tránh cột nút TikTok bên phải
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const soft = Easing.bezier(0.25, 0.1, 0.25, 1);
const shadow = '0 2px 6px #0000004d, 0 6px 28px #00000059';

/** Hiện dần khi vào đoạn (trừ đoạn đầu), để hoà tan với đoạn trước */
const FadeIn: React.FC<{children: React.ReactNode; first: boolean}> = ({children, first}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: first ? 1 : interpolate(frame, [0, XF], [0, 1], {...clamp, easing: soft})}}>
      {children}
    </AbsoluteFill>
  );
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

const Shot: React.FC<{shot: LuxeShot; index: number}> = ({shot, index}) =>
  shot.kind === 'video' ? (
    <VideoShot shot={shot} index={index} />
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
const BrandLine: React.FC<{brand: string; top?: number}> = ({brand, top = 236}) => {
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
      <div style={{width: interpolate(p, [0, 1], [0, 54]), height: 1.5, backgroundColor: CREAM}} />
      <div
        style={{
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: 28,
          letterSpacing: '0.34em',
          textTransform: 'uppercase',
          color: CREAM,
          textShadow: shadow,
          marginRight: '-0.34em',
        }}
      >
        {brand}
      </div>
      <div style={{width: interpolate(p, [0, 1], [0, 54]), height: 1.5, backgroundColor: CREAM}} />
    </div>
  );
};

/** Câu mở đầu: chữ có chân, từng dòng hiện từ mờ sang nét, giãn chữ thu dần về (kiểu tạp chí) */
const Hook: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame();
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
        background: 'radial-gradient(ellipse 58% 46% at 50% 52%, #00000073 0%, #00000038 55%, #00000000 100%)',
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
        return (
          <div
            key={i}
            style={{
              fontFamily: FONTS.playfair,
              fontWeight: i === 0 ? 600 : 500,
              fontSize: i === 0 ? 92 : 76,
              lineHeight: 1.16,
              color: CREAM,
              textShadow: shadow,
              opacity: p,
              translate: `0px ${interpolate(p, [0, 1], [16, 0])}px`,
              letterSpacing: `${interpolate(frame - i * 4, [0, 40], [0.05, 0.005], {...clamp, easing: soft})}em`,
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
  return (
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
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: 46,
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
  );
};

/** Giá: số lớn chữ có chân hiện từ mờ sang nét giữa 2 vạch mảnh, dòng ghi chú nhỏ bên dưới */
const Price: React.FC<{price: string; note: string}> = ({price, note}) => {
  const {p, o} = useReveal(4, 20, 8);
  const n = useReveal(14, 16, 8).p;
  return (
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
            fontFamily: FONTS.playfair,
            fontWeight: 500,
            fontSize: 150,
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
  );
};

/** Cảnh kết: ảnh sản phẩm như tấm ảnh in viền kem trên nền chính ảnh làm mờ, lời mời nhắn tin bên dưới */
const EndCard: React.FC<{src: string; cta: string; contact: string}> = ({src, cta, contact}) => {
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
}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const segs = luxeSegments({shots, priceSec, endSec, loop});
  const starts = luxeStarts(segs);
  const priceI = shots.length;
  const endI = shots.length + 1;
  const loopI = shots.length + 2;
  const middle = shots.length - 1;
  const beatOf = (i: number) => (beats.length && middle > 0 ? beats[Math.floor((i * beats.length) / middle)] : '');
  // Chữ của một đoạn hiện từ lúc đoạn đó đã rõ hẳn tới lúc đoạn sau bắt đầu hiện
  const textFrom = (i: number) => starts[i] + (i === 0 ? 0 : XF);
  const textLen = (i: number) => starts[i] + segs[i] - (i + 1 < segs.length ? XF : 0) - textFrom(i);
  // Mỗi ý ngắn hiện 1 lần, kéo qua các cảnh liền nhau được giao cùng ý (video 15-20 giây có nhiều cảnh hơn số ý)
  const beatGroups: {text: string; first: number; last: number}[] = [];
  for (let j = 0; j < middle; j++) {
    const text = beatOf(j);
    const g = beatGroups[beatGroups.length - 1];
    if (!text) continue;
    if (g && g.text === text && g.last === j) g.last = j + 1;
    else beatGroups.push({text, first: j + 1, last: j + 1});
  }
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {shots.map((shot, i) => (
        <Sequence key={i} name={i === 0 ? 'Mở đầu' : `Cảnh ${i + 1}`} from={starts[i]} durationInFrames={segs[i]}>
          <FadeIn first={i === 0}>
            <Shot shot={shot} index={i} />
          </FadeIn>
        </Sequence>
      ))}
      <Sequence name="Cảnh giá" from={starts[priceI]} durationInFrames={segs[priceI]}>
        <FadeIn first={false}>
          <Shot shot={priceShot} index={priceI} />
        </FadeIn>
      </Sequence>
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
              <Shot shot={shots[0]} index={0} />
              <Grade />
            </Freeze>
          </FadeIn>
        </Sequence>
      ) : null}
      <Sequence name="Tên shop" durationInFrames={starts[endI] + XF}>
        <BrandLine brand={brand} />
      </Sequence>
      <Sequence name="Tên shop (kết)" from={starts[endI] + XF} durationInFrames={segs[endI] - XF}>
        <BrandLine brand={brand} top={226} />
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
  );
};
