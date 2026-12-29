import {CalculateMetadataFunction, Composition, Still} from 'remotion';
import {CardProps, TipCard} from './card/TipCard';
import {CollectionCard, CollectionProps} from './card/CollectionCard';
import {LookbookCard, LookbookProps} from './card/LookbookCard';
import {ClipReel} from './clips/ClipReel';
import {FrameReel} from './frame/FrameReel';
import {FrameReelProps} from './frame/types';
import {LuxeReel} from './luxe/LuxeReel';
import {luxeFrames, LuxeReelProps} from './luxe/types';
import {clipFrames, ClipReelProps, FPS as CLIP_FPS} from './clips/types';
import {StoryReel} from './story/StoryReel';
import {TikTokReel} from './tiktok/TikTokReel';
import {FPS as TIKTOK_FPS, tiktokFrames, TikTokReelProps} from './tiktok/types';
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

const sampleLookbook: LookbookProps = {
  items: [1, 2, 3, 4, 5, 6].map((n, i) => ({
    image: `sample/${n}.jpg`,
    label: ['Vàng', 'Cam', 'Hồng', 'Xanh', 'Trắng', 'Xanh mint'][i],
    price: '600K',
  })),
  kicker: 'Bộ sưu tập',
  title: 'Túi len nắp lon',
  subtitle: 'Sáu màu len, móc tay từng hàng nắp lon',
  footer: 'Hàng có sẵn · Giao trong ngày TP.HCM',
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

const clipMetadata: CalculateMetadataFunction<ClipReelProps> = ({props}) => ({
  durationInFrames: clipFrames(props),
});

const sampleClip: ClipReelProps = {
  shots: [
    {kind: 'video', src: 'sample/clip.mp4', start: 0, duration: 2},
    {kind: 'video', src: 'sample/clip.mp4', start: 2, duration: 1.6},
    {kind: 'photo', src: 'sample/2.jpg', duration: 1},
    {kind: 'video', src: 'sample/clip.mp4', start: 3.6, duration: 1.6},
  ],
  hook: 'Nón len đan tay\nđội lên là xinh',
  beats: ['Viền phối màu nổi bật', 'Đan tay từng mũi', 'Che nắng nhẹ, đi chơi hợp'],
  priceShot: {kind: 'video', src: 'sample/clip.mp4', start: 1, duration: 1.8},
  price: '300K',
  note: 'Nhận làm theo màu bạn thích',
  endPhoto: 'sample/1.jpg',
  cta: 'Comment "NÓN" để đặt',
  contact: 'Inbox Page · Zalo 0393682903',
  brand: 'Phụ kiện len · Handmade',
  accent: '#b5463c',
  music: null,
  musicStart: 0,
  priceSfx: null,
};

const frameMetadata: CalculateMetadataFunction<FrameReelProps> = ({props}) => ({
  durationInFrames: clipFrames(props),
});

const sampleFrame: FrameReelProps = {...sampleClip, cta: 'Nhắn shop để đặt nón này', background: null};

const luxeMetadata: CalculateMetadataFunction<LuxeReelProps> = ({props}) => ({
  durationInFrames: luxeFrames(props),
});

const sampleLuxe: LuxeReelProps = {
  ...sampleClip,
  shots: [
    ...sampleClip.shots.slice(0, 2),
    {...sampleClip.shots[sampleClip.shots.length - 1], crop: {zoom: 1.6, x: 0.5, y: 0.55}},
    ...sampleClip.shots.slice(2),
  ],
  cta: 'Nhắn shop để đặt nón này',
  priceSec: 2.2,
  endSec: 2.6,
  loop: true,
};

const tiktokMetadata: CalculateMetadataFunction<TikTokReelProps> = ({props}) => ({
  durationInFrames: tiktokFrames(props),
});

const sampleTikTok: TikTokReelProps = {
  shots: [
    {kind: 'video', src: 'sample/clip.mp4', start: 0, duration: 1.6},
    {kind: 'video', src: 'sample/clip.mp4', start: 2, duration: 0.8},
    {kind: 'photo', src: 'sample/2.jpg', duration: 0.7, crop: {zoom: 1.5, x: 0.5, y: 0.6}},
    {kind: 'video', src: 'sample/clip.mp4', start: 3.6, duration: 0.8},
    {kind: 'photo', src: 'sample/3.jpg', duration: 0.7},
    {kind: 'photo', src: 'sample/1.jpg', duration: 2, fit: 'contain'},
  ],
  hook: 'Cận cảnh nón len\nđan tay viền nâu',
  beats: ['Viền nâu móc tay', 'Vành rộng mềm'],
  price: '300K',
  info: 'Có sẵn · Giao trong ngày TP.HCM',
  contact: 'Nhắn Zalo 0393682903',
  music: null,
  musicStart: 0,
};

export const RemotionRoot: React.FC = () => (
  <>
  <Still id="TipCard" component={TipCard} width={1080} height={1350} defaultProps={sampleCard} />
  <Still id="CollectionCard" component={CollectionCard} width={1080} height={1350} defaultProps={sampleCollection} />
  <Still id="LookbookCard" component={LookbookCard} width={1080} height={1350} defaultProps={sampleLookbook} />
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
    id="ClipReel"
    component={ClipReel}
    fps={CLIP_FPS}
    width={1080}
    height={1920}
    durationInFrames={clipFrames(sampleClip)}
    defaultProps={sampleClip}
    calculateMetadata={clipMetadata}
  />
  <Composition
    id="FrameReel"
    component={FrameReel}
    fps={CLIP_FPS}
    width={1080}
    height={1920}
    durationInFrames={clipFrames(sampleFrame)}
    defaultProps={sampleFrame}
    calculateMetadata={frameMetadata}
  />
  <Composition
    id="LuxeReel"
    component={LuxeReel}
    fps={CLIP_FPS}
    width={1080}
    height={1920}
    durationInFrames={luxeFrames(sampleLuxe)}
    defaultProps={sampleLuxe}
    calculateMetadata={luxeMetadata}
  />
  <Composition
    id="TikTokReel"
    component={TikTokReel}
    fps={TIKTOK_FPS}
    width={1080}
    height={1920}
    durationInFrames={tiktokFrames(sampleTikTok)}
    defaultProps={sampleTikTok}
    calculateMetadata={tiktokMetadata}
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
