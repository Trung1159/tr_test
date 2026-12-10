import {AbsoluteFill, Img, staticFile} from 'remotion';
import '../reel/fonts';
import {FONT} from '../reel/fonts';

export type CardProps = {
  /** Ảnh nền (sản phẩm thật) trong public/ */
  image: string;
  /** Nhãn nhỏ phía trên, vd "MẸO PHỐI ĐỒ" */
  tag: string;
  title: string;
  /** 0-5 dòng ý chính */
  lines: string[];
  accent: string;
  brand: string;
};

/** Ảnh thẻ 1080x1350 cho bài không bán hàng: ảnh sản phẩm thật phía sau, chữ trên khung kính mờ */
export const TipCard: React.FC<CardProps> = ({image, tag, title, lines, accent, brand}) => (
  <AbsoluteFill style={{backgroundColor: '#1a1410', fontFamily: FONT}}>
    <Img src={staticFile(image)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    <AbsoluteFill
      style={{background: 'linear-gradient(180deg, #000000b0 0%, #00000040 40%, #000000c8 100%)'}}
    />
    <div style={{position: 'absolute', top: 90, left: 80, right: 80}}>
      <div
        style={{
          display: 'inline-block',
          backgroundColor: accent,
          color: 'white',
          fontWeight: 800,
          fontSize: 34,
          letterSpacing: 4,
          padding: '12px 28px',
          borderRadius: 999,
        }}
      >
        {tag}
      </div>
      <div
        style={{
          marginTop: 30,
          color: 'white',
          fontWeight: 900,
          fontSize: title.length > 40 ? 76 : 88,
          lineHeight: 1.1,
          textShadow: '0 6px 30px #000000aa',
        }}
      >
        {title}
      </div>
    </div>
    {lines.length > 0 ? (
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          bottom: 150,
          padding: '40px 46px',
          borderRadius: 36,
          backgroundColor: '#ffffffe8',
          display: 'flex',
          flexDirection: 'column',
          gap: 22,
          boxShadow: '0 30px 80px #00000088',
        }}
      >
        {lines.map((line, i) => (
          <div key={i} style={{display: 'flex', gap: 22, alignItems: 'flex-start'}}>
            <div
              style={{
                flex: '0 0 54px',
                height: 54,
                borderRadius: 27,
                backgroundColor: accent,
                color: 'white',
                fontWeight: 900,
                fontSize: 30,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {i + 1}
            </div>
            <div style={{color: '#1e1712', fontWeight: 600, fontSize: 38, lineHeight: 1.3, paddingTop: 4}}>
              {line}
            </div>
          </div>
        ))}
      </div>
    ) : null}
    <div
      style={{
        position: 'absolute',
        bottom: 60,
        width: '100%',
        textAlign: 'center',
        color: '#ffffffdd',
        fontWeight: 600,
        fontSize: 30,
        letterSpacing: 5,
        textTransform: 'uppercase',
      }}
    >
      {brand}
    </div>
  </AbsoluteFill>
);
