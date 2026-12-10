import {AbsoluteFill, Img, staticFile} from 'remotion';

/** Nền mờ từ chính ảnh sản phẩm, phủ màu nhấn nhẹ */
export const Backdrop: React.FC<{src: string; accent: string}> = ({src, accent}) => (
  <AbsoluteFill style={{backgroundColor: '#14110f'}}>
    <Img
      src={staticFile(src)}
      style={{
        position: 'absolute',
        inset: -120,
        width: 'calc(100% + 240px)',
        height: 'calc(100% + 240px)',
        objectFit: 'cover',
        filter: 'blur(48px) saturate(1.2) brightness(0.55)',
      }}
    />
    <AbsoluteFill
      style={{background: `linear-gradient(180deg, ${accent}55 0%, #00000000 45%, #000000aa 100%)`}}
    />
  </AbsoluteFill>
);
