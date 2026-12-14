import {Audio} from '@remotion/media';
import {AbsoluteFill, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '../reel/fonts';
import {BeatText, BrandLine, CtaBox, HookText, PriceTag} from '../text/Texts';
import {TextStyle} from '../text/theme';
import {Photo} from './Photo';
import {END_F, HOOK_F, middleCount, PRICE_F, SHOT_F, StoryProps} from './types';

/** Chớp trắng 3 khung hình ở mỗi lần cắt cảnh, tạo nhịp như dựng tay */
export const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor: 'white', opacity: interpolate(frame, [0, 3], [0.55, 0], {extrapolateRight: 'clamp'})}} />;
};

export const EndCard: React.FC<
  Pick<StoryProps, 'cta' | 'contact' | 'brand' | 'accent'> & {src: string; textStyle?: TextStyle}
> = ({src, cta, contact, brand, accent, textStyle = 'sticker'}) => (
  <AbsoluteFill>
    <Photo src={src} index={0} punch={0} />
    <AbsoluteFill style={{backgroundColor: '#000', opacity: 0.35}} />
    <CtaBox cta={cta} contact={contact} textStyle={textStyle} accent={accent} />
    <BrandLine brand={brand} textStyle={textStyle} />
  </AbsoluteFill>
);

/**
 * Reels sản phẩm kiểu "story" (theo skill video / ad-creative / reels-scripting):
 * 0-1,8s câu mở đầu trên ảnh đẹp nhất → các cảnh 0,9s cắt nhanh kèm 1 ý ngắn → giá bật ra → lời kêu gọi.
 * Tổng khoảng 10-12 giây để nhiều người xem hết và xem lại.
 */
export const StoryReel: React.FC<StoryProps> = ({
  images,
  hook,
  beats,
  price,
  note,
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
  const n = middleCount(images.length);
  const shots = Array.from({length: n}, (_, i) => images[(i + 1) % images.length]);
  const priceAt = HOOK_F + n * SHOT_F;
  const endAt = priceAt + PRICE_F;
  // Mỗi ý (beat) giữ nguyên trong trọn 1 nhóm cảnh, đổi đúng lúc cắt cảnh
  const beatOf = (i: number) => (beats.length ? beats[Math.floor((i * beats.length) / n)] : '');
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Sequence name="Mở đầu" durationInFrames={HOOK_F}>
        <Photo src={images[0]} index={0} punch={0.1} />
        <HookText text={hook} textStyle={textStyle} accent={accent} />
      </Sequence>
      {shots.map((src, i) => (
        <Sequence key={i} name={`Cảnh ${i + 2}`} from={HOOK_F + i * SHOT_F} durationInFrames={SHOT_F}>
          <Photo src={src} index={i + 1} />
          <Flash />
          {beatOf(i) ? <BeatText text={beatOf(i)} textStyle={textStyle} accent={accent} index={i} /> : null}
        </Sequence>
      ))}
      <Sequence name="Giá" from={priceAt} durationInFrames={PRICE_F}>
        <Photo src={images[0]} index={1} punch={0.12} />
        <Flash />
        {price ? <PriceTag price={price} textStyle={textStyle} accent={accent} size={330} style={{top: 760, left: 375}} /> : null}
        <BeatText text={note} textStyle={textStyle} accent={accent} top={1210} small />
      </Sequence>
      <Sequence name="Kêu gọi" from={endAt} durationInFrames={END_F}>
        <EndCard src={images[Math.min(1, images.length - 1)]} cta={cta} contact={contact} brand={brand} accent={accent} textStyle={textStyle} />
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
