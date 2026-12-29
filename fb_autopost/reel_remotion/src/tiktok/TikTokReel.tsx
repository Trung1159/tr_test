import {Audio, Video} from '@remotion/media';
import React from 'react';
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {FONT} from '../reel/fonts';
import {FastShot, fastFrames, fastStarts, TikTokReelProps} from './types';

/**
 * Video TikTok kiểu "nhịp nhanh" (29/12, người dùng: video TikTok kiểu sang mịn chưa hiệu quả, 16-190 lượt xem).
 * Bản Facebook vẫn là kiểu sang mịn; bản này chỉ để đăng TikTok, khác ở chỗ:
 * - Ngắn (9-12 giây), cắt thẳng (không hoà tan) mỗi 0,5-1 giây đúng phách nhạc, nhiều cảnh cận chi tiết.
 * - Mỗi lần cắt cảnh có cú phóng nhẹ (1,1 → 1 trong 6 khung) để mắt người đang lướt bắt được chuyển động.
 * - Không phủ tối, không làm mờ mép: video sáng, đúng màu như ảnh (ô lưới hồ sơ TikTok trông sáng, rõ hàng).
 * - Chữ kiểu chữ gõ trong app TikTok: câu mở đầu chữ đen trên nền trắng bo góc ôm từng dòng, ý ngắn chữ trắng viền
 *   đen, giá trên nền vàng. Hiện ngay khung đầu (khung đầu cũng là ảnh bìa trên lưới hồ sơ).
 * - Chữ nằm trong vùng an toàn TikTok: dưới thanh tab trên cùng (>220px), trên phần chú thích dưới đáy (<1450px),
 *   ngang tránh cột nút bên phải.
 * - Không sao lấp lánh, không nút nhịp đập, không chữ nảy: chữ chỉ hiện nhanh (4 khung) rồi đứng yên.
 */

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const out = Easing.out(Easing.cubic);
const INK = '#141414';
const YELLOW = '#ffd84d';

/** Viền đen quanh chữ trắng bằng nhiều lớp bóng (chạy chắc trên mọi trình duyệt dựng) */
const outline = (w: number) =>
  [
    [w, 0], [-w, 0], [0, w], [0, -w], [w * 0.7, w * 0.7], [-w * 0.7, w * 0.7], [w * 0.7, -w * 0.7], [-w * 0.7, -w * 0.7],
  ]
    .map(([x, y]) => `${x}px ${y}px 0 #000`)
    .join(', ') + `, 0 ${w}px ${w * 3}px rgba(0,0,0,0.45)`;

/** Cú phóng lúc cắt cảnh rồi trôi nhẹ; cảnh đầu (ảnh bìa) không phóng, chỉ đẩy vào chậm */
const usePunch = (first: boolean) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const drift = interpolate(frame, [0, durationInFrames], [0, 0.05], clamp);
  if (first) return 1 + drift;
  return interpolate(frame, [0, 6], [1.1, 1], {...clamp, easing: out}) + drift;
};

const VideoShot: React.FC<{shot: Extract<FastShot, {kind: 'video'}>; first: boolean}> = ({shot, first}) => {
  const {fps} = useVideoConfig();
  const scale = usePunch(first);
  return (
    <AbsoluteFill style={{backgroundColor: '#111', overflow: 'hidden'}}>
      <Video
        name="Video quay"
        src={staticFile(shot.src)}
        trimBefore={Math.round(shot.start * fps)}
        muted
        objectFit="cover"
        style={{width: '100%', height: '100%', scale}}
      />
    </AbsoluteFill>
  );
};

const PhotoShot: React.FC<{shot: Extract<FastShot, {kind: 'photo'}>; first: boolean}> = ({shot, first}) => {
  const scale = usePunch(first);
  const crop = shot.crop;
  if (shot.fit === 'card') {
    // Cảnh cuối: ảnh đặt trọn trong khung bo góc ở nửa dưới, chữ giá + lời mời nằm phía trên, không đè lên hàng
    return (
      <AbsoluteFill style={{backgroundColor: '#eee', overflow: 'hidden'}}>
        <Img
          src={staticFile(shot.src)}
          style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) brightness(0.92)', scale: 1.2}}
        />
        <div style={{position: 'absolute', left: 70, right: 70, top: 660, height: 820, display: 'flex',
          justifyContent: 'center', alignItems: 'center', scale}}>
          <Img
            src={staticFile(shot.src)}
            style={{maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: 28,
              boxShadow: '0 18px 50px rgba(0,0,0,0.28)'}}
          />
        </div>
      </AbsoluteFill>
    );
  }
  if (shot.fit === 'contain') {
    // Ảnh đặt trọn (thấy cả chiếc) trên nền chính ảnh đó làm mờ, giữ sáng
    return (
      <AbsoluteFill style={{backgroundColor: '#eee', overflow: 'hidden'}}>
        <Img
          src={staticFile(shot.src)}
          style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(40px) brightness(0.92)', scale: 1.2}}
        />
        <Img
          src={staticFile(shot.src)}
          style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', scale}}
        />
      </AbsoluteFill>
    );
  }
  const x = (crop?.x ?? 0.5) * 100;
  const y = (crop?.y ?? 0.5) * 100;
  return (
    <AbsoluteFill style={{backgroundColor: '#eee', overflow: 'hidden'}}>
      <Img
        src={staticFile(shot.src)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: `${x}% ${y}%`,
          transformOrigin: `${x}% ${y}%`,
          scale: (crop?.zoom ?? 1) * scale,
        }}
      />
    </AbsoluteFill>
  );
};

const Shot: React.FC<{shot: FastShot; first: boolean}> = ({shot, first}) =>
  shot.kind === 'video' ? <VideoShot shot={shot} first={first} /> : <PhotoShot shot={shot} first={first} />;

/** Hiện nhanh: 4 khung từ mờ, nhích lên 14px; instant=true thì có ngay từ khung 0 (câu mở đầu = ảnh bìa) */
const useEnter = (instant = false) => {
  const frame = useCurrentFrame();
  if (instant) return {opacity: 1, translate: '0px 0px'};
  const p = interpolate(frame, [0, 4], [0, 1], {...clamp, easing: out});
  return {opacity: p, translate: `0px ${interpolate(p, [0, 1], [14, 0])}px`};
};

/** Chữ đen trên nền trắng bo góc ôm từng dòng (kiểu chữ có nền của app TikTok) */
const Boxed: React.FC<{text: string; size: number; bg?: string; color?: string; weight?: number}> = ({
  text,
  size,
  bg = '#fff',
  color = INK,
  weight = 800,
}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: size * 0.12}}>
    {text.split('\n').map((line, i) => (
      <span
        key={i}
        style={{
          display: 'inline-block',
          maxWidth: 880,
          textAlign: 'center',
          backgroundColor: bg,
          color,
          fontFamily: FONT,
          fontWeight: weight,
          fontSize: size,
          lineHeight: 1.22,
          padding: `${size * 0.16}px ${size * 0.34}px`,
          borderRadius: size * 0.26,
          boxShadow: '0 6px 18px rgba(0,0,0,0.18)',
        }}
      >
        {line}
      </span>
    ))}
  </div>
);

const Hook: React.FC<{text: string}> = ({text}) => {
  const enter = useEnter(true);
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 250, ...enter}}>
      <Boxed text={text} size={text.length > 34 ? 64 : 74} />
    </AbsoluteFill>
  );
};

const Beat: React.FC<{text: string}> = ({text}) => {
  const enter = useEnter();
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 560, ...enter}}>
      <div
        style={{
          maxWidth: 820,
          textAlign: 'center',
          color: '#fff',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 70,
          lineHeight: 1.2,
          textShadow: outline(5),
        }}
      >
        {text}
      </div>
    </AbsoluteFill>
  );
};

const PriceCard: React.FC<{price: string; info: string; contact: string}> = ({price, info, contact}) => {
  const top = useEnter();
  const frame = useCurrentFrame();
  const late = interpolate(frame, [6, 10], [0, 1], {...clamp, easing: out});
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: 230}}>
      <div style={top}>
        <Boxed text={price} size={124} bg={YELLOW} weight={900} />
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          marginTop: 26,
          opacity: late,
          translate: `0px ${interpolate(late, [0, 1], [14, 0])}px`,
        }}
      >
        <div
          style={{
            maxWidth: 900,
            textAlign: 'center',
            color: '#fff',
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 46,
            lineHeight: 1.25,
            textShadow: outline(4),
          }}
        >
          {info}
        </div>
        {contact ? <Boxed text={contact} size={54} /> : null}
      </div>
    </AbsoluteFill>
  );
};

export const TikTokReel: React.FC<TikTokReelProps> = ({
  shots,
  hook,
  beats,
  price,
  info,
  contact,
  hookShots = 2,
  music,
  musicStart,
}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const starts = fastStarts(shots);
  const lens = shots.map(fastFrames);
  const last = shots.length - 1;
  const hookEnd = Math.min(Math.max(1, hookShots), last);
  // Ý ngắn chia đều cho các cảnh giữa (sau câu mở đầu, trước cảnh giá); mỗi ý hiện 1 lần qua các cảnh liền nhau
  const middle = Array.from({length: Math.max(0, last - hookEnd)}, (_, k) => hookEnd + k);
  const groups: {text: string; from: number; len: number}[] = [];
  const labelled = shots.some((s) => s.label !== undefined);
  middle.forEach((i, k) => {
    const text = labelled
      ? shots[i].label ?? ''
      : beats.length
        ? beats[Math.floor((k * beats.length) / middle.length)]
        : '';
    const g = groups[groups.length - 1];
    if (!text) return;
    if (g && g.text === text && g.from + g.len === starts[i]) g.len += lens[i];
    else groups.push({text, from: starts[i], len: lens[i]});
  });
  return (
    <AbsoluteFill style={{backgroundColor: '#000', fontVariantNumeric: 'lining-nums'}}>
      {shots.map((shot, i) => (
        <Sequence key={i} name={i === 0 ? 'Mở đầu' : i === last ? 'Cảnh giá' : `Cảnh ${i + 1}`} from={starts[i]}
          durationInFrames={lens[i]}>
          <Shot shot={shot} first={i === 0} />
        </Sequence>
      ))}
      <Sequence name="Câu mở đầu" durationInFrames={starts[hookEnd]}>
        <Hook text={hook} />
      </Sequence>
      {groups.map((g, k) => (
        <Sequence key={k} name={`Ý ${k + 1}`} from={g.from} durationInFrames={g.len}>
          <Beat text={g.text} />
        </Sequence>
      ))}
      {price ? (
        <Sequence name="Giá" from={starts[last]} durationInFrames={lens[last]}>
          <PriceCard price={price} info={info} contact={contact} />
        </Sequence>
      ) : (
        <Sequence name="Lời mời" from={starts[last]} durationInFrames={lens[last]}>
          <PriceCard price={contact} info={info} contact="" />
        </Sequence>
      )}
      {music ? (
        <Audio
          name="Nhạc nền"
          src={staticFile(music)}
          trimBefore={Math.round(musicStart * fps)}
          volume={(f) => interpolate(f, [0, 3, durationInFrames - 8, durationInFrames], [0, 0.9, 0.9, 0], clamp)}
        />
      ) : null}
    </AbsoluteFill>
  );
};
