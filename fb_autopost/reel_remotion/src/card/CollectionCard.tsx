import {AbsoluteFill, Img, staticFile} from 'remotion';
import '../reel/fonts';
import {FONT} from '../reel/fonts';

export type CollectionItem = {
  /** Ảnh sản phẩm thật trong public/ */
  image: string;
  /** Tên ngắn hiện trên ảnh, vd "Vàng" */
  label: string;
  /** Màu chấm nhỏ cạnh tên (màu len chủ đạo) */
  swatch: string;
};

export type CollectionProps = {
  items: CollectionItem[];
  tag: string;
  title: string;
  /** Dòng nhỏ dưới lưới ảnh, vd "Comment số bạn chọn" */
  footer: string;
  accent: string;
  brand: string;
};

const W = 1080;
const PAD = 70;
const GAP = 24;
const CELL = (W - PAD * 2 - GAP) / 2;
const GRID_TOP = 250;

/** Ảnh 1080x1350 cho bài bộ sưu tập: lưới 2x2 ảnh thật, đánh số để khách comment số mình chọn */
export const CollectionCard: React.FC<CollectionProps> = ({items, tag, title, footer, accent, brand}) => (
  <AbsoluteFill style={{backgroundColor: '#f6efe6', fontFamily: FONT}}>
    <div style={{position: 'absolute', top: 58, left: PAD, right: PAD, textAlign: 'center'}}>
      <div
        style={{
          display: 'inline-block',
          backgroundColor: accent,
          color: 'white',
          fontWeight: 800,
          fontSize: 30,
          letterSpacing: 4,
          padding: '10px 26px',
          borderRadius: 999,
        }}
      >
        {tag}
      </div>
      <div style={{marginTop: 18, color: '#1e1712', fontWeight: 900, fontSize: title.length > 24 ? 66 : 80, lineHeight: 1.1}}>
        {title}
      </div>
    </div>
    {items.slice(0, 4).map((item, i) => {
      const left = PAD + (i % 2) * (CELL + GAP);
      const top = GRID_TOP + Math.floor(i / 2) * (CELL + GAP);
      return (
        <div
          key={i}
          style={{
            position: 'absolute',
            left,
            top,
            width: CELL,
            height: CELL,
            borderRadius: 30,
            overflow: 'hidden',
            boxShadow: '0 18px 40px #3a2a1a33',
            backgroundColor: '#e9dfd2',
          }}
        >
          <Img src={staticFile(item.image)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          <div
            style={{
              position: 'absolute',
              top: 18,
              left: 18,
              width: 70,
              height: 70,
              borderRadius: 35,
              backgroundColor: accent,
              color: 'white',
              fontWeight: 900,
              fontSize: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 18px #00000040',
            }}
          >
            {i + 1}
          </div>
          <div
            style={{
              position: 'absolute',
              bottom: 18,
              left: 18,
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              backgroundColor: '#ffffffee',
              borderRadius: 999,
              padding: '10px 22px 10px 14px',
              boxShadow: '0 6px 18px #00000030',
            }}
          >
            <div style={{width: 30, height: 30, borderRadius: 15, backgroundColor: item.swatch, border: '3px solid white'}} />
            <div style={{color: '#1e1712', fontWeight: 800, fontSize: 34}}>{item.label}</div>
          </div>
        </div>
      );
    })}
    <div
      style={{
        position: 'absolute',
        top: GRID_TOP + CELL * 2 + GAP + 22,
        width: '100%',
        textAlign: 'center',
        color: '#1e1712',
        fontWeight: 700,
        fontSize: 36,
      }}
    >
      {footer}
    </div>
    <div
      style={{
        position: 'absolute',
        bottom: 40,
        width: '100%',
        textAlign: 'center',
        color: '#8a7360',
        fontWeight: 600,
        fontSize: 26,
        letterSpacing: 5,
        textTransform: 'uppercase',
      }}
    >
      {brand}
    </div>
  </AbsoluteFill>
);
