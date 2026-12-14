import {Audio} from '@remotion/media';
import {AbsoluteFill, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from '../reel/fonts';
import '../reel/fonts';
import {PriceStamp} from '../reel/PriceStamp';
import {Caption} from './Caption';
import {Photo} from './Photo';
import {END_F, HOOK_F, middleCount, PRICE_F, SHOT_F, StoryProps} from './types';

/** Chớp trắng 3 khung hình ở mỗi lần cắt cảnh, tạo nhịp như dựng tay */
export const Flash: React.FC = () => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor: 'white', opacity: interpolate(frame, [0, 3], [0.55, 0], {extrapolateRight: 'clamp'})}} />;
};

export const EndCard: React.FC<Pick<StoryProps, 'cta' | 'contact' | 'brand' | 'accent'> & {src: string}> = ({
  src,
  cta,
  contact,
  brand,
  accent,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame, fps, config: {damping: 14, stiffness: 160}});
  return (
    <AbsoluteFill>
      <Photo src={src} index={0} punch={0} />
      <AbsoluteFill style={{backgroundColor: '#000', opacity: 0.35}} />
      <div
        style={{
          position: 'absolute',
          top: 1060,
          left: 110,
          right: 110,
          padding: '34px 24px',
          borderRadius: 40,
          backgroundColor: accent,
          border: '6px solid white',
          boxShadow: '0 24px 60px #00000099',
          textAlign: 'center',
          fontFamily: FONT,
          color: 'white',
          scale: interpolate(p, [0, 1], [0.6, 1]),
          opacity: p,
        }}
      >
        <div style={{fontWeight: 900, fontSize: Math.min(64, Math.floor(1150 / Math.max(cta.length, 1))), lineHeight: 1.15, whiteSpace: 'nowrap'}}>{cta}</div>
        <div style={{fontWeight: 600, fontSize: 36, marginTop: 14, opacity: 0.95}}>{contact}</div>
      </div>
      <div
        style={{
          position: 'absolute',
          top: 300,
          width: '100%',
          textAlign: 'center',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 40,
          letterSpacing: 8,
          color: 'white',
          textTransform: 'uppercase',
          textShadow: '0 4px 20px #000000cc',
        }}
      >
        {brand}
      </div>
    </AbsoluteFill>
  );
};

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
        <Caption text={hook} top={250} size={92} inset={80} />
      </Sequence>
      {shots.map((src, i) => (
        <Sequence key={i} name={`Cảnh ${i + 2}`} from={HOOK_F + i * SHOT_F} durationInFrames={SHOT_F}>
          <Photo src={src} index={i + 1} />
          <Flash />
          {beatOf(i) ? <Caption text={beatOf(i)} top={1180} size={70} /> : null}
        </Sequence>
      ))}
      <Sequence name="Giá" from={priceAt} durationInFrames={PRICE_F}>
        <Photo src={images[0]} index={1} punch={0.12} />
        <Flash />
        {price ? <PriceStamp price={price} accent={accent} size={330} style={{top: 760, left: 375}} /> : null}
        <Caption text={note} top={1200} size={50} />
      </Sequence>
      <Sequence name="Kêu gọi" from={endAt} durationInFrames={END_F}>
        <EndCard src={images[Math.min(1, images.length - 1)]} cta={cta} contact={contact} brand={brand} accent={accent} />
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
