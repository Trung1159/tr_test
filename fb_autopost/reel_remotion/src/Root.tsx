import {CalculateMetadataFunction, Composition, Still} from 'remotion';
import {CardProps, TipCard} from './card/TipCard';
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

const sampleCard: CardProps = {
  image: 'sample/2.jpg',
  tag: 'MẸO PHỐI ĐỒ',
  title: '3 cách phối túi len màu nổi với đồ basic',
  lines: ['Áo trắng, quần jean: để túi làm điểm nhấn', 'Đồ be, nâu: chọn túi cam, vàng ấm', 'Đồ đen: túi hồng, xanh cho sáng bộ đồ'],
  accent: '#c98a1b',
  brand: 'Phụ kiện len · Handmade',
};

export const RemotionRoot: React.FC = () => (
  <>
  <Still id="TipCard" component={TipCard} width={1080} height={1350} defaultProps={sampleCard} />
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
  </>
);
