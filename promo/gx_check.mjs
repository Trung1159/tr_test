// Checks a galaxy check still (1080x1920 jpg from render.mjs --stills):
// (the bundled ffmpeg has no rawvideo muxer: raw frames go out through image2pipe + the rawvideo encoder)
//   1. text bands: median background luminance in each band of the JSON's layout preset must be <= 0.12
//      (pixels brighter than 0.6 are taken as text and left out);
//   2. --hero <cutPng> <shift> <Hpx>: colour fidelity of the product, median of a patch in the still vs the
//      same patch of the cut-out PNG, as CIE76 delta E (must be < 3).
//      --dy <px> moves both patches vertically by that many still px (e.g. onto plain fabric, off a strap/buckle).
//   node promo/gx_check.mjs thule_enroute21_galaxy ../output/promo/thule_enroute21_galaxy_3_8.jpg [--hero public/promo/thule_enroute21/bag_34.png 60 634]
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [id, file, ...rest] = process.argv.slice(2);
if (!id || !file) throw new Error("usage: gx_check.mjs <id> <still.jpg> [--hero <cutPng> <shift> <Hpx>]");
const props = JSON.parse(fs.readFileSync(path.join(REM, `src/promo/${id}.json`), "utf8"));

// the compositor's own ffmpeg/ffprobe when present (needs its dylib dir on the loader path); `npx remotion` otherwise
// (the CLI wrapper can fail to start when a dependency of it is unreadable, e.g. evicted from cloud storage)
const COMP = path.join(REM, `node_modules/@remotion/compositor-${process.platform}-${process.arch}`);
const run = (tool, args, opts) =>
  fs.existsSync(path.join(COMP, tool))
    ? spawnSync(path.join(COMP, tool), args, { ...opts, env: { ...process.env, DYLD_LIBRARY_PATH: COMP, LD_LIBRARY_PATH: COMP } })
    : spawnSync("npx", ["remotion", tool, ...args], opts);
const decode = (f, fmt) => {
  const probe = run("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", f], { cwd: REM, encoding: "utf8" });
  const [w, h] = probe.stdout.trim().split(",").map(Number);
  const r = run("ffmpeg", ["-v", "error", "-i", f, "-f", "image2pipe", "-c:v", "rawvideo", "-pix_fmt", fmt, "-"], { cwd: REM, maxBuffer: 1 << 28 });
  if (r.status !== 0 || !w) throw new Error(`decode failed: ${f}\n${r.stderr}`);
  return { w, h, px: r.stdout, n: fmt === "rgba" ? 4 : 3 };
};
const median = (a) => {
  if (!a.length) return NaN;
  const s = Float64Array.from(a).sort();
  return s[s.length >> 1];
};
const lum = (r, g, b) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

// text bands per layout preset (x0, y0, x1, y1), from the spec's §A6
const BANDS = {
  crown: { top: [140, 345, 940, 560], bottom: [140, 1295, 940, 1355] },
  rail: { top: [140, 345, 820, 590], bottom: [140, 1250, 940, 1440] },
  stack: { top: [140, 360, 940, 560], bottom: [140, 1290, 940, 1410] },
  low: { top: [140, 355, 940, 390], bottom: [140, 1190, 940, 1420] },
  split: { top: [140, 380, 940, 540], bottom: [140, 1300, 940, 1350] },
};

const img = decode(path.resolve(file), "rgb24");
if (img.w !== 1080 || img.h !== 1920) console.warn(`warning: still is ${img.w}x${img.h}, bands assume 1080x1920`);
let fail = false;
const out = [];
for (const [name, [x0, y0, x1, y1]] of Object.entries(BANDS[props.variant.layout])) {
  const v = [];
  for (let y = y0; y < y1; y += 2)
    for (let x = x0; x < x1; x += 2) {
      const i = (y * img.w + x) * 3;
      const l = lum(img.px[i], img.px[i + 1], img.px[i + 2]);
      if (l <= 0.6) v.push(l);
    }
  const m = median(v);
  const ok = !(m > 0.12);
  fail ||= !ok;
  out.push(`${name} ${m.toFixed(3)}${ok ? "" : " FAIL"}`);
}

// sRGB 0..255 -> CIE Lab (D65)
const lab = ([r, g, b]) => {
  const lin = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const [R, G, B] = [lin(r), lin(g), lin(b)];
  const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047;
  const Y = 0.2126 * R + 0.7152 * G + 0.0722 * B;
  const Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
};
const hi = rest.indexOf("--hero");
if (hi >= 0) {
  const [cut, shift, Hpx] = [rest[hi + 1], Number(rest[hi + 2]), Number(rest[hi + 3])];
  const src = decode(path.resolve(REM, cut), "rgba");
  let [bx0, by0, bx1, by1] = [src.w, src.h, 0, 0];
  for (let y = 0; y < src.h; y++)
    for (let x = 0; x < src.w; x++)
      if (src.px[(y * src.w + x) * 4 + 3] > 127) {
        bx0 = Math.min(bx0, x);
        bx1 = Math.max(bx1, x);
        by0 = Math.min(by0, y);
        by1 = Math.max(by1, y);
      }
  const bcx = (bx0 + bx1) / 2;
  const bcy = (by0 + by1) / 2;
  const sScale = Hpx / src.h; // still px per source px (the slab shows the whole PNG at Hpx tall)
  const sideSrc = (0.19 * Hpx) / sScale;
  const di = rest.indexOf("--dy");
  const dy = di >= 0 ? Number(rest[di + 1]) : 0;
  const patch = (pick) => {
    const r = [], g = [], b = [];
    pick((R, G, B) => (r.push(R), g.push(G), b.push(B)));
    return [median(r), median(g), median(b)];
  };
  const a = patch((push) => {
    for (let y = Math.round(bcy + dy / sScale - sideSrc / 2); y < bcy + dy / sScale + sideSrc / 2; y++)
      for (let x = Math.round(bcx - sideSrc / 2); x < bcx + sideSrc / 2; x++) {
        const i = (y * src.w + x) * 4;
        if (src.px[i + 3] > 127) push(src.px[i], src.px[i + 1], src.px[i + 2]);
      }
  });
  const cx = 540 + (bcx - src.w / 2) * sScale;
  const cy = 960 - shift + (bcy - src.h / 2) * sScale + dy;
  const side = 0.19 * Hpx;
  const b = patch((push) => {
    for (let y = Math.round(cy - side / 2); y < cy + side / 2; y++)
      for (let x = Math.round(cx - side / 2); x < cx + side / 2; x++) {
        const i = (y * img.w + x) * 3;
        push(img.px[i], img.px[i + 1], img.px[i + 2]);
      }
  });
  const [L1, a1, b1] = lab(a);
  const [L2, a2, b2] = lab(b);
  const dE = Math.hypot(L1 - L2, a1 - a2, b1 - b2);
  const ok = dE < 3;
  fail ||= !ok;
  out.push(`dE ${dE.toFixed(2)} (src ${a.map(Math.round)} still ${b.map(Math.round)})${ok ? "" : " FAIL"}`);
}
console.log(`${path.basename(file)}: ${out.join(" | ")}${fail ? "  => FAIL" : "  => ok"}`);
process.exit(fail ? 1 : 0);
