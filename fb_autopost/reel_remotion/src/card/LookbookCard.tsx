import {AbsoluteFill, Img, staticFile} from 'remotion';
import {FONT} from '../reel/fonts';
import {FONTS} from '../text/theme';
import {paperTexture} from './paper';

export type LookbookItem = {
  /** Ảnh sản phẩm (đã tách nền đặt trên nền kem cho đồng đều) trong public/ */
  image: string;
  /** Tên ngắn, vd "Xanh mint" */
  label: string;
  /** Giá, vd "600K" (bỏ trống thì không hiện) */
  price?: string;
  /** "contain": ảnh ngang, đặt trọn trong ô trên nền màu mép ảnh (`bg`) để không cắt mất sản phẩm */
  fit?: 'cover' | 'contain';
  bg?: string;
};

export type LookbookProps = {
  items: LookbookItem[];
  /** Dòng nhỏ in hoa trên tiêu đề, vd "Bộ sưu tập" */
  kicker: string;
  title: string;
  /** Dòng chữ nghiêng dưới tiêu đề */
  subtitle: string;
  /** Dòng dưới lưới ảnh, vd "Hàng có sẵn · Giao trong ngày TP.HCM" */
  footer: string;
  brand: string;
  /** Kiểu chữ tiêu đề, đổi theo bài cho đỡ giống nhau: 0 Playfair, 1 Cormorant nghiêng, 2 EB Garamond, 3 Fraunces */
  style?: number;
};

const TITLE_FONTS = [FONTS.playfair, FONTS.cormorantItalic, FONTS.garamond, FONTS.fraunces];

const W = 1080;
const H = 1350;
const PAD = 72;
const INK = '#2a211a';
const PAPER = '#f4ede3';

/**
 * Ảnh 1080x1350 kiểu trang lookbook tạp chí cho bài bộ sưu tập: nền kem, tiêu đề chữ có chân, lưới ảnh sản phẩm
 * (2 cột khi tới 4 mẫu, 3 cột khi 5-9 mẫu), tên mẫu in hoa giãn chữ và giá dưới từng ảnh. Không nhãn dán, không
 * huy hiệu: giữ vẻ "sang, mịn" như Reels.
 */
export const LookbookCard: React.FC<LookbookProps> = ({items, kicker, title, subtitle, footer, brand, style = 0}) => {
  const titleFont = TITLE_FONTS[((Math.round(style) % TITLE_FONTS.length) + TITLE_FONTS.length) % TITLE_FONTS.length];
  const list = items.slice(0, 9);
  const cols = list.length <= 4 ? 2 : 3;
  const rows = Math.ceil(list.length / cols);
  const gap = cols === 2 ? 34 : 26;
  const top = 330;
  const bottom = 170;
  const labelH = cols === 2 ? 100 : 108; // tên mẫu tối đa 2 dòng + giá
  const cellW = (W - PAD * 2 - gap * (cols - 1)) / cols;
  const cellH = Math.min(cellW * 1.25, (H - top - bottom - gap * (rows - 1)) / rows - labelH);
  const gridW = cols * cellW + (cols - 1) * gap;
  return (
    <AbsoluteFill style={{backgroundColor: PAPER, backgroundImage: paperTexture(), fontVariantNumeric: 'lining-nums'}}>
      <div style={{position: 'absolute', top: 64, left: PAD, right: PAD, textAlign: 'center', color: INK}}>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20}}>
          <div style={{width: 46, height: 1.5, backgroundColor: INK, opacity: 0.6}} />
          <div
            style={{
              fontFamily: FONT,
              fontWeight: 500,
              fontSize: 24,
              letterSpacing: '0.34em',
              textTransform: 'uppercase',
              marginRight: '-0.34em',
            }}
          >
            {kicker}
          </div>
          <div style={{width: 46, height: 1.5, backgroundColor: INK, opacity: 0.6}} />
        </div>
        <div
          style={{
            marginTop: 22,
            fontFamily: titleFont,
            fontWeight: 500,
            fontSize: (title.length > 22 ? 70 : 84) * (titleFont === FONTS.cormorantItalic ? 1.15 : 1),
            lineHeight: 1.08,
            letterSpacing: '0.005em',
          }}
        >
          {title}
        </div>
        <div style={{marginTop: 14, fontFamily: FONTS.cormorantItalic, fontWeight: 500, fontSize: 42, opacity: 0.85}}>
          {subtitle}
        </div>
      </div>
      {list.map((item, i) => {
        const r = Math.floor(i / cols);
        const inRow = Math.min(cols, list.length - r * cols);
        // Hàng cuối thiếu ô thì dồn vào giữa cho cân
        const rowLeft = (W - (inRow * cellW + (inRow - 1) * gap)) / 2;
        const left = (inRow < cols ? rowLeft : (W - gridW) / 2) + (i % cols) * (cellW + gap);
        const y = top + r * (cellH + labelH + gap);
        return (
          <div key={i} style={{position: 'absolute', left, top: y, width: cellW}}>
            <div
              style={{
                position: 'relative',
                width: cellW,
                height: cellH,
                overflow: 'hidden',
                backgroundColor: '#e9e0d3',
                boxShadow: '0 14px 34px #3a2a1a26',
              }}
            >
              {item.fit === 'contain' ? (
                <div style={{width: '100%', height: '100%', backgroundColor: item.bg || '#e9e0d3'}}>
                  <Img src={staticFile(item.image)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
                </div>
              ) : (
                <Img src={staticFile(item.image)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              )}
            </div>
            <div style={{marginTop: 16, textAlign: 'center', color: INK}}>
              <div
                style={{
                  fontFamily: FONT,
                  fontWeight: 600,
                  fontSize: cols === 2 ? 26 : 22,
                  letterSpacing: cols === 2 ? '0.2em' : '0.12em',
                  textTransform: 'uppercase',
                  lineHeight: 1.35,
                  textWrap: 'balance',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {item.label}
              </div>
              {item.price ? (
                <div
                  style={{
                    marginTop: 6,
                    fontFamily: FONTS.playfair,
                    fontWeight: 500,
                    fontSize: cols === 2 ? 34 : 30,
                    fontVariantNumeric: 'lining-nums',
                  }}
                >
                  {item.price}
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', bottom: 92, width: '100%', textAlign: 'center', color: INK}}>
        <div style={{fontFamily: FONTS.cormorantItalic, fontWeight: 500, fontSize: 38}}>{footer}</div>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 44,
          width: '100%',
          textAlign: 'center',
          color: '#8a7360',
          fontFamily: FONT,
          fontWeight: 500,
          fontSize: 22,
          letterSpacing: '0.34em',
          textTransform: 'uppercase',
        }}
      >
        {brand}
      </div>
    </AbsoluteFill>
  );
};
