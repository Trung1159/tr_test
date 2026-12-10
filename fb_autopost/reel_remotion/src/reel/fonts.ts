import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const FONT = 'Be Vietnam Pro';

const weights: [string, string][] = [
  ['500', 'BeVietnamPro-Medium.ttf'],
  ['600', 'BeVietnamPro-SemiBold.ttf'],
  ['700', 'BeVietnamPro-Bold.ttf'],
  ['800', 'BeVietnamPro-ExtraBold.ttf'],
  ['900', 'BeVietnamPro-Black.ttf'],
];

for (const [weight, file] of weights) {
  loadFont({family: FONT, url: staticFile(`fonts/${file}`), weight});
}
