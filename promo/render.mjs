// Render a product promo (src/promo/<product>.json) to ../product-video-verified/<product>.mp4
// (the folder next to this repo inside Documents/Claude, where the user keeps finished product videos).
//   node remotion/promo/render.mjs thule_enroute21               full video
//   node remotion/promo/render.mjs thule_enroute21 --stills 1,5  frames at those seconds (jpg in output/promo, for checking)
//   node remotion/promo/render.mjs thule_enroute21_galaxy --range 260-379  frame range at final size (speed check)
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.resolve(REM, "../output/promo"); // check stills
const FINAL = process.env.PROMO_OUT ?? path.resolve(REM, "../../product-video-verified");
const [id, flag, list] = process.argv.slice(2);
if (!id) throw new Error("usage: render.mjs <product> [--stills s1,s2]");
const inputProps = JSON.parse(fs.readFileSync(path.join(REM, `src/promo/${id}.json`), "utf8"));
if (process.argv.includes("--guide")) inputProps.safeGuide = true; // red phone-UI zones on check stills
const glyphs = process.argv.includes("--debugGlyphs"); // galaxy: diacritic test line in all 3 fonts (stills get a _glyphs suffix)
if (glyphs) inputProps.debugGlyphs = true;
// The bundled headless shell hangs on this Mac; system Chrome works.
const CHROME = process.env.STYLELAB_CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = fs.existsSync(CHROME) ? { chromeMode: "chrome-for-testing", browserExecutable: CHROME } : {};
// WebGL styles (Three.js) need a GPU-backed context in headless Chrome.
if (["cinema", "impact", "galaxy"].includes(inputProps.style)) browser.chromiumOptions = { gl: "angle" };

fs.mkdirSync(OUT, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(REM, "src/index.ts"), publicDir: path.join(REM, "public") });
const composition = await selectComposition({ serveUrl, id: "ProductPromo", inputProps, ...browser });
if (flag === "--stills") {
  for (const s of list.split(",").map(Number)) {
    const output = path.join(OUT, `${id}${glyphs ? "_glyphs" : ""}_${String(s).replace(".", "_")}.jpg`);
    await renderStill({ composition, serveUrl, inputProps, frame: Math.round(s * composition.fps), output, imageFormat: "jpeg", jpegQuality: 85, ...browser });
    console.log(output);
  }
} else if (flag === "--range") {
  // a frame range at the final size, to measure render speed: --range 260-379
  const [a, b] = list.split("-").map(Number);
  const out = path.join(OUT, `${id}_range.mp4`);
  const t0 = Date.now();
  await renderMedia({ composition, serveUrl, inputProps, codec: "h264", crf: 18, pixelFormat: "yuv420p", scale: 4 / 3, frameRange: [a, b], outputLocation: out, timeoutInMilliseconds: 120000, concurrency: 4, ...browser });
  console.log(out, `${((Date.now() - t0) / 1000 / (b - a + 1)).toFixed(3)} s/frame`);
} else {
  fs.mkdirSync(FINAL, { recursive: true });
  const out = path.join(FINAL, `${id}.mp4`);
  let last = -1;
  await renderMedia({
    composition, serveUrl, inputProps, codec: "h264", crf: 18, pixelFormat: "yuv420p", colorSpace: "bt709", audioBitrate: "320k", // bt709 + TV range: phones and TikTok show colours as intended
    scale: 4 / 3, // 1440x2560: YouTube serves VP9 (sharper) for uploads of 1440p and up
    outputLocation: out, timeoutInMilliseconds: 120000, concurrency: 4, ...browser,
    onProgress: ({ progress }) => {
      const p = Math.floor(progress * 10);
      if (p !== last) console.log(`${(last = p) * 10}%`);
    },
  });
  console.log(out);
}
process.exit(0);
