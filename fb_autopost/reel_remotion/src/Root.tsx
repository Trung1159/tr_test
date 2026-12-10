import {CalculateMetadataFunction, Composition} from 'remotion';
import {ProductReel} from './reel/ProductReel';
import {FPS, ReelProps, totalFrames} from './reel/types';

const calculateMetadata: CalculateMetadataFunction<ReelProps> = ({props}) => ({
  durationInFrames: totalFrames(props.images.length),
});

const sample: ReelProps = {
  images: ['sample/1.jpg', 'sample/2.jpg', 'sample/3.jpg', 'sample/4.jpg', 'sample/5.jpg', 'sample/6.jpg'],
  headline: 'Nắng vàng đeo trên vai',
  cta: 'Comment VÀNG để đặt',
  price: '600K',
  brand: 'Phụ kiện len · Handmade',
  subline: 'Hàng có sẵn · Nhận làm theo yêu cầu',
  accent: '#c98a1b',
  music: null,
  musicStart: 0,
  priceSfx: null,
};

export const RemotionRoot: React.FC = () => (
  <Composition
    id="ProductReel"
    component={ProductReel}
    fps={FPS}
    width={1080}
    height={1920}
    durationInFrames={totalFrames(sample.images.length)}
    defaultProps={sample}
    calculateMetadata={calculateMetadata}
  />
);
