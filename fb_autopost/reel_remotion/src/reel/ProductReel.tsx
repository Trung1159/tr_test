import {Audio} from '@remotion/media';
import {linearTiming, springTiming, TransitionSeries} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {wipe} from '@remotion/transitions/wipe';
import {AbsoluteFill, interpolate, Sequence, staticFile, useVideoConfig} from 'remotion';
import './fonts';
import {Hook} from './Hook';
import {Outro} from './Outro';
import {PriceStamp} from './PriceStamp';
import {Shot} from './Shot';
import {HOOK, OUTRO, ReelProps, shotFrames, TRANSITION} from './types';

const SLIDES = ['from-right', 'from-bottom'] as const;
const WIPES = ['from-left', 'from-top-right'] as const;

/** Reels sản phẩm: mở đầu gây tò mò, ảnh chi tiết chuyển cảnh mượt, kết bằng giá + lời kêu gọi */
export const ProductReel: React.FC<ReelProps> = ({
  images,
  headline,
  cta,
  price,
  brand,
  subline,
  accent,
  music,
  musicStart,
  priceSfx,
}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const middle = images.slice(1);
  const shot = shotFrames(images.length);
  const outroStart = durationInFrames - OUTRO;
  const priceAt = HOOK - TRANSITION + Math.round(0.4 * fps);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <TransitionSeries name="Cảnh">
        <TransitionSeries.Sequence name="Mở đầu" durationInFrames={HOOK}>
          <Hook src={images[0]} headline={headline} brand={brand} accent={accent} />
        </TransitionSeries.Sequence>
        {middle.flatMap((src, i) => [
          i % 2 === 0 ? (
            <TransitionSeries.Transition
              key={`t${i}`}
              presentation={slide({direction: SLIDES[(i / 2) % 2]})}
              timing={springTiming({config: {damping: 200}, durationInFrames: TRANSITION})}
            />
          ) : (
            <TransitionSeries.Transition
              key={`t${i}`}
              presentation={wipe({direction: WIPES[((i - 1) / 2) % 2]})}
              timing={springTiming({config: {damping: 200}, durationInFrames: TRANSITION})}
            />
          ),
          <TransitionSeries.Sequence key={`s${i}`} name={`Ảnh ${i + 2}`} durationInFrames={shot}>
            <Shot src={src} index={i} total={middle.length} accent={accent} subline={subline} />
          </TransitionSeries.Sequence>,
        ])}
        <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: TRANSITION})} />
        <TransitionSeries.Sequence name="Kết" durationInFrames={OUTRO}>
          <Outro src={images[0]} price={price} cta={cta} subline={subline} brand={brand} accent={accent} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      {price && middle.length > 0 ? (
        <Sequence name="Nhãn giá" from={priceAt} durationInFrames={outroStart - priceAt} layout="none">
          <PriceStamp price={price} accent={accent} size={220} style={{top: 1380, right: 60}} />
        </Sequence>
      ) : null}
      {music ? (
        <Audio
          name="Nhạc nền"
          src={staticFile(music)}
          trimBefore={Math.round(musicStart * fps)}
          volume={(f) =>
            interpolate(f, [0, 10, durationInFrames - 30, durationInFrames], [0, 0.8, 0.8, 0], {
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
