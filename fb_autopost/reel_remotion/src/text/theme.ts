import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

/**
 * Kiểu chữ trên Reels. Mỗi kiểu ghép 1 font tiêu đề nổi bật với 1 font dễ đọc, đều có đủ dấu tiếng Việt
 * (Google Fonts, giấy phép OFL). Màu viền/nhãn lấy theo màu sản phẩm (accent) để chữ hợp với từng mẫu.
 * - sticker: Grandstander + Baloo 2, chữ kem viền màu sản phẩm, dòng 2 vàng, nhãn bo tròn (mặc định)
 * - handwritten: Pacifico + Baloo 2, chữ viết tay ấm áp, nhãn kem
 * - magazine: Playfair Display nghiêng + Lexend giãn chữ, kiểu tạp chí
 * - bold: Sigmar + Paytone One, chữ in hoa vàng viền đen, khối đổ bóng cứng
 * Các kiểu lấy từ thư viện style (stylelib, mục font/text):
 * - keo: Cherry Bomb One "kẹo dẻo" tròn mập, chữ trắng viền màu sản phẩm, dòng 2 vàng (preset p_round_fun)
 * - kawaii: Gluten + Nunito, chữ trắng viền đen, dòng 2 hồng, nhãn hồng (preset p_kawaii_stretch + p_pink_pill)
 * - lenxu: Fuzzy Bubbles nét xù như sợi len, kem viền màu sản phẩm, nhãn kem (preset p_bubble_round)
 * - viral: Vina Sans in hoa vàng viền đen kiểu TikTok + nhãn Bungee Shade (preset p_hook_yellow + p_shade_poster)
 */
export type TextStyle = 'sticker' | 'handwritten' | 'magazine' | 'bold' | 'keo' | 'kawaii' | 'lenxu' | 'viral';

export const TEXT_STYLES: TextStyle[] = ['sticker', 'handwritten', 'magazine', 'bold', 'keo', 'kawaii', 'lenxu', 'viral'];

export const FONTS = {
  grand: 'Grandstander',
  baloo: 'Baloo2',
  pacifico: 'Pacifico',
  playfair: 'Playfair Display',
  cormorant: 'Cormorant Garamond',
  cormorantItalic: 'Cormorant Garamond Italic',
  garamond: 'EB Garamond',
  garamondItalic: 'EB Garamond Italic',
  fraunces: 'Fraunces',
  manrope: 'Manrope',
  josefin: 'Josefin Sans',
  loraItalic: 'Lora Italic',
  vibes: 'Great Vibes',
  lexend: 'Lexend',
  sigmar: 'Sigmar',
  paytone: 'Paytone One',
  dancing: 'Dancing Script',
  cherry: 'Cherry Bomb One',
  gluten: 'Gluten',
  nunito: 'Nunito',
  fuzzy: 'Fuzzy Bubbles',
  vina: 'Vina Sans',
  shade: 'Bungee Shade',
};

const files: [string, string, string][] = [
  [FONTS.grand, 'Grandstander.ttf', '100 900'],
  [FONTS.baloo, 'Baloo2.ttf', '400 800'],
  [FONTS.pacifico, 'Pacifico.ttf', '400'],
  [FONTS.playfair, 'PlayfairDisplay.ttf', '400 900'],
  [FONTS.cormorant, 'CormorantGaramond.ttf', '300 700'],
  [FONTS.cormorantItalic, 'CormorantGaramond-Italic.ttf', '300 700'],
  [FONTS.garamond, 'EBGaramond.ttf', '400 800'],
  [FONTS.garamondItalic, 'EBGaramond-Italic.ttf', '400 800'],
  [FONTS.fraunces, 'Fraunces.ttf', '100 900'],
  [FONTS.manrope, 'Manrope.ttf', '200 800'],
  [FONTS.josefin, 'JosefinSans.ttf', '100 700'],
  [FONTS.loraItalic, 'Lora-Italic.ttf', '400 700'],
  [FONTS.vibes, 'GreatVibes.ttf', '400'],
  [FONTS.lexend, 'Lexend.ttf', '100 900'],
  [FONTS.sigmar, 'Sigmar.ttf', '400'],
  [FONTS.paytone, 'PaytoneOne.ttf', '400'],
  [FONTS.dancing, 'DancingScript.ttf', '400 700'],
  [FONTS.cherry, 'CherryBombOne.ttf', '400'],
  [FONTS.gluten, 'Gluten.ttf', '100 900'],
  [FONTS.nunito, 'Nunito.ttf', '200 1000'],
  [FONTS.fuzzy, 'FuzzyBubbles.ttf', '700'],
  [FONTS.vina, 'VinaSans.ttf', '400'],
  [FONTS.shade, 'BungeeShade.ttf', '400'],
];

for (const [family, file, weight] of files) {
  loadFont({family, url: staticFile(`fonts/${file}`), weight});
}

const rgb = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
};

const hex = (c: number[]) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

export const mix = (a: string, b: string, t: number) => {
  const x = rgb(a);
  const y = rgb(b);
  return hex(x.map((v, i) => v + (y[i] - v) * t));
};

const luminance = (c: string) => {
  const [r, g, b] = rgb(c).map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** Màu sản phẩm đậm đủ để làm viền chữ/nhãn nổi trên mọi nền (sản phẩm trắng, be thì thành nâu đậm) */
export const ink = (accent: string) => {
  let c = accent;
  for (let i = 0; i < 12 && luminance(c) > 0.3; i++) {
    c = mix(c, '#2a1208', 0.18);
  }
  return c;
};

/** Cỡ chữ vừa khung: dòng dài nhất không vượt `width` px (wf = bề ngang trung bình 1 ký tự, tính theo em) */
export const fit = (text: string, base: number, width: number, wf: number, min = 40) => {
  const longest = Math.max(...text.split('\n').map((l) => l.length), 1);
  return Math.max(min, Math.min(base, Math.floor(width / (longest * wf))));
};

export const SUN = '#ffd84a';
export const CREAM = '#fff6e8';
export const PINK = '#ff4fa3';
export const BLUSH = '#ffd6e8';
export const LEMON = '#ffe600';
