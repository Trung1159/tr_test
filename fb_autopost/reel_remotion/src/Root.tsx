import {CalculateMetadataFunction, Composition, Still} from 'remotion';
import {CardProps, TipCard} from './card/TipCard';
import {CollectionCard, CollectionProps} from './card/CollectionCard';
import {StoryReel} from './story/StoryReel';
import {storyFrames, StoryProps} from './story/types';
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

const storyMetadata: CalculateMetadataFunction<StoryProps> = ({props}) => ({
  durationInFrames: storyFrames(props.images.length),
});

const sampleStory: StoryProps = {
  images: ['sample/1.jpg', 'sample/2.jpg', 'sample/3.jpg', 'sample/4.jpg', 'sample/5.jpg', 'sample/6.jpg'],
  hook: 'Đoán xem\ntúi này làm từ gì?',
  beats: ['Len cam đan tay', 'Xen từng lớp nắp lon', 'Đáy cứng giữ phom'],
  price: '600K',
  note: 'Hàng có sẵn\nGiao trong ngày TP.HCM',
  cta: 'Comment "CAM" để đặt',
  contact: 'Inbox Page · Zalo 0393682903',
  brand: 'Phụ kiện len · Handmade',
  accent: '#c0622a',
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

const sampleCollection: CollectionProps = {
  items: [
    {image: 'sample/1.jpg', label: 'Vàng', swatch: '#e2b93b'},
    {image: 'sample/2.jpg', label: 'Cam', swatch: '#d9732b'},
    {image: 'sample/3.jpg', label: 'Hồng', swatch: '#c2306a'},
    {image: 'sample/4.jpg', label: 'Xanh', swatch: '#26467a'},
  ],
  tag: 'BỘ SƯU TẬP NẮP LON',
  title: 'Bạn chọn màu nào?',
  footer: 'Comment số bạn chọn: 1, 2, 3 hay 4',
  accent: '#c98a1b',
  brand: 'Phụ kiện len · Handmade',
};

export const RemotionRoot: React.FC = () => (
  <>
  <Still id="TipCard" component={TipCard} width={1080} height={1350} defaultProps={sampleCard} />
  <Still id="CollectionCard" component={CollectionCard} width={1080} height={1350} defaultProps={sampleCollection} />
  <Composition
    id="StoryReel"
    component={StoryReel}
    fps={FPS}
    width={1080}
    height={1920}
    durationInFrames={storyFrames(sampleStory.images.length)}
    defaultProps={sampleStory}
    calculateMetadata={storyMetadata}
  />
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
