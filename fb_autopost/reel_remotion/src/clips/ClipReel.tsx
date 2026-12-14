import {Audio, Video} from '@remotion/media';
import {AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../reel/fonts';
import {Photo} from '../story/Photo';
import {EndCard, Flash} from '../story/StoryReel';
import {BeatText, HookText, PriceTag} from '../text/Texts';
import {ClipReelProps, ClipShot, END_F, PRICE_F, shotFrames} from './types';

const SHADE = 'linear-gradient(180deg, #00000070 0%, #00000000 26%, #00000000 60%, #00000090 100%)';

/** Đoạn video quay thật: phủ kín khung dọc, tắt tiếng gốc (dùng nhạc nền), đẩy nhẹ vào lúc cắt cảnh */
const VideoShot: React.FC<{src: string; start: number}> = ({src, start}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Video
        name="Video quay"
        src={staticFile(src)}
        trimBefore={Math.round(start * fps)}
        muted
        objectFit="cover"
        style={{
          width: '100%',
          height: '100%',
          scale: interpolate(frame, [0, 6], [1.06, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
        }}
      />
      <AbsoluteFill style={{background: SHADE}} />
    </AbsoluteFill>
  );
};

const Shot: React.FC<{shot: ClipShot; index: number}> = ({shot, index}) =>
  shot.kind === 'video' ? <VideoShot src={shot.src} start={shot.start} /> : <Photo src={shot.src} index={index} />;

/**
 * Reels từ video quay thật của shop (theo skill video / remotion-markup):
 * cảnh đầu là đoạn video đẹp nhất kèm câu mở đầu → các đoạn cắt 1,5-2 giây xen ảnh chi tiết, mỗi cảnh 1 ý ngắn
 * → giá bật ra trên video sản phẩm → lời kêu gọi. Chữ luôn có vì phần lớn người xem tắt tiếng.
 */
export const ClipReel: React.FC<ClipReelProps> = ({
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
  accent,
  music,
  musicStart,
  priceSfx,
  textStyle = 'sticker',
}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const starts = shots.reduce<number[]>((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + shotFrames(shots[i - 1])], []);
  const priceAt = starts.length ? starts[starts.length - 1] + shotFrames(shots[shots.length - 1]) : 0;
  const endAt = priceAt + PRICE_F;
  const middle = shots.length - 1;
  // Mỗi ý giữ nguyên trong 1 nhóm cảnh, đổi đúng lúc cắt cảnh
  const beatOf = (i: number) => (beats.length && middle > 0 ? beats[Math.floor((i * beats.length) / middle)] : '');
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      {shots.map((shot, i) => (
        <Sequence key={i} name={i === 0 ? 'Mở đầu' : `Cảnh ${i + 1}`} from={starts[i]} durationInFrames={shotFrames(shot)}>
          <Shot shot={shot} index={i} />
          {i > 0 ? <Flash /> : null}
          {i === 0 ? <HookText text={hook} textStyle={textStyle} accent={accent} /> : null}
          {i > 0 && beatOf(i - 1) ? <BeatText text={beatOf(i - 1)} textStyle={textStyle} accent={accent} index={i} /> : null}
        </Sequence>
      ))}
      <Sequence name="Giá" from={priceAt} durationInFrames={PRICE_F}>
        <Shot shot={priceShot} index={1} />
        <Flash />
        {price ? <PriceTag price={price} textStyle={textStyle} accent={accent} size={330} style={{top: 760, left: 375}} /> : null}
        <BeatText text={note} textStyle={textStyle} accent={accent} top={1210} small />
      </Sequence>
      <Sequence name="Kêu gọi" from={endAt} durationInFrames={END_F}>
        <EndCard src={endPhoto} cta={cta} contact={contact} brand={brand} accent={accent} textStyle={textStyle} />
      </Sequence>
      {music ? (
        <Audio
          name="Nhạc nền"
          src={staticFile(music)}
          trimBefore={Math.round(musicStart * fps)}
          volume={(f) =>
            interpolate(f, [0, 4, durationInFrames - 24, durationInFrames], [0, 0.85, 0.85, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          }
        />
      ) : null}
      {priceSfx && price ? (
        <Sequence name="Âm thanh giá" from={priceAt} layout="none">
          <Audio src={staticFile(priceSfx)} volume={0.9} />
        </Sequence>
      ) : null}
    </AbsoluteFill>
  );
};
