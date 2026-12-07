// Render the style library previews (style.html) and write style/data.js.
//   node remotion/stylelab/render.mjs                 render what is missing
//   node remotion/stylelab/render.mjs text,word_pop   only these sections / ids
//   node remotion/stylelab/render.mjs --force ...     re-render even if the clip exists
//   node remotion/stylelab/render.mjs --data          only rewrite style/data.js
import { bundle } from "@remotion/bundler";
import { makeCancelSignal, renderMedia, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REM = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.dirname(REM);
const PUB = path.join(REM, "public");
const SECTIONS = [
  ["edit", "Kiểu edit", "Công thức dựng hoàn chỉnh: nhịp cắt, chuyển cảnh, màu, chữ, nhạc, SFX"],
  ["font", "Font chữ", "Font Google có đủ dấu tiếng Việt"],
  ["text", "Hiệu ứng chữ", "Cách chữ xuất hiện (vào/ra) và phong cách chữ"],
  ["transition", "Chuyển cảnh", "Nối giữa hai cảnh"],
  ["camera", "Chuyển động máy", "Zoom, lia, rung, slow-mo trên một cảnh"],
  ["grade", "Màu (color grade)", "So sánh gốc | sau khi chỉnh màu"],
  ["sfx", "Sound effects", "Cắt cảnh đúng điểm nhấn của âm thanh"],
  ["music", "Nhạc nền", "15 giây quanh đoạn hay nhất (drop), cắt theo nhịp"],
];

const items = [
  ...JSON.parse(fs.readFileSync(path.join(REM, "src/stylelab/items.json"), "utf8")),
  ...JSON.parse(fs.readFileSync(path.join(PUB, "stylelab/audio.json"), "utf8")),
];

// --- checks: every id the previews name exists in the code, every file exists, shots fit their 5 s proxies
const fx = fs.readFileSync(path.join(REM, "src/stylelab/fx.tsx"), "utf8");
const gf = fs.readFileSync(path.join(REM, "src/stylelab/gfonts.ts"), "utf8");
const keysOf = (src, name) => {
  const body = src.slice(src.indexOf(`export const ${name}`));
  const block = body.slice(0, body.indexOf("\n};"));
  const indent = block.match(/^( +)\w+: /m)[1]; // prettier may wrap the declaration, so take the first key's depth
  return new Set([...block.matchAll(new RegExp(`^${indent}(\\w+): `, "gm"))].map((m) => m[1]));
};
const more = fs.readFileSync(path.join(REM, "src/stylelab/more.tsx"), "utf8");
const extra = fs.readFileSync(path.join(REM, "src/stylelab/extra.tsx"), "utf8");
const both = (name) => new Set([...keysOf(fx, name), ...keysOf(more, `MORE_${name}`), ...keysOf(extra, `EXTRA_${name}`)]);
const K = { text: both("TEXT_FX"), transition: both("TRANSITIONS"), grade: both("GRADES"), camera: both("CAMERAS"), font: keysOf(gf, "GFONTS") };
const RATE = { slow_mo_push: 0.5, slow_mo_static: 0.5, fast_forward: 1.8, slow_mo_quarter: 0.25, slow_mo_075: 0.75, slow_mo_pull: 0.5, slow_mo_pan: 0.5, fast_15: 1.5, fast_25: 2.5 };
const errors = [];
const need = (ok, msg) => ok || errors.push(msg);
const audioOk = (f) => fs.existsSync(path.join(PUB, "stylelab/audio", f));
for (const it of items) {
  const p = it.params ?? {};
  if (K[it.section]) need(K[it.section].has(it.section === "text" && p.anim ? p.anim : it.id), `${it.section}/${it.id}: not in code`);
  if (p.font) need(K.font.has(p.font), `${it.section}/${it.id}: font ${p.font}`);
  if (it.section === "sfx" || it.section === "music") need(audioOk(p.file), `${it.id}: missing ${p.file}`);
  if (it.section !== "edit") continue;
  need(it.dur <= 15, `edit/${it.id}: ${it.dur}s > 15s of music`);
  for (const tr of [p.trans ?? "cut"].flat()) need(K.transition.has(tr), `edit/${it.id}: transition ${tr}`);
  need(!p.grade || K.grade.has(p.grade), `edit/${it.id}: grade ${p.grade}`);
  for (const t of p.titles ?? []) need(K.text.has(t[2]), `edit/${it.id}: text ${t[2]}`);
  need(!p.music || audioOk(p.music.startsWith("mk_") ? `${p.music}.mp3` : `m_${p.music}.mp3`), `edit/${it.id}: music ${p.music}`);
  for (const f of [p.sfxCuts, ...(p.sfx ?? []).map((s) => s[1])].filter(Boolean)) need(audioOk(f), `edit/${it.id}: sfx ${f}`);
  const td = p.td ?? 0.4;
  p.shots.forEach(([n, len, cam, rate, from], i) => {
    need(!cam || K.camera.has(cam), `edit/${it.id}: camera ${cam}`);
    const r = rate ?? RATE[cam] ?? 1;
    const lead = i > 0 ? td / 2 : 0;
    const start = Math.max(0, (from ?? 0.2) - lead * r);
    need(start + (len + lead + td / 2) * r <= 5.0, `edit/${it.id}: shot ${i + 1} needs ${(start + (len + lead + td / 2) * r).toFixed(2)}s of a 5s proxy`);
  });
}
if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

const args = process.argv.slice(2);
const force = args.includes("--force");
const only = args.filter((a) => !a.startsWith("--")).join(",").split(",").filter(Boolean);
// The bundled chrome-headless-shell hangs before the root loads on this Mac (Nov 2026); the system Chrome in
// the new headless mode works. STYLELAB_CHROME overrides the path.
const CHROME = process.env.STYLELAB_CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const browser = fs.existsSync(CHROME) ? { chromeMode: "chrome-for-testing", browserExecutable: CHROME } : {};
const clip = (it) => `style/clips/${it.section}/${it.id}.mp4`;

const writeData = () => {
  const order = Object.fromEntries(SECTIONS.map(([k], i) => [k, i]));
  // Every item is listed; `clip` only once its preview exists, so the page shows "đang render" for the rest.
  const out = items
    .map((it, i) => [it, i])
    .sort(([a, i], [b, j]) => order[a.section] - order[b.section] || i - j)
    .map(([it]) => (fs.existsSync(path.join(ROOT, clip(it))) ? { ...it, clip: clip(it) } : { ...it }));
  const data = { generated: new Date().toISOString(), sections: SECTIONS.map(([id, name, desc]) => ({ id, name, desc })), items: out };
  const file = path.join(ROOT, "style/data.js");
  const tmp = `${file}.${process.pid}.tmp`; // one temp file per job, so parallel jobs never share one
  fs.writeFileSync(tmp, `window.STYLE_LIBRARY = ${JSON.stringify(data, null, 1)};\n`);
  fs.renameSync(tmp, file); // parallel jobs: never leave a half-written file
  return out.filter((it) => it.clip).length;
};

if (!args.includes("--data")) {
  const todo = items.filter((it) => (!only.length || only.includes(it.section) || only.includes(it.id)) && (force || !fs.existsSync(path.join(ROOT, clip(it)))));
  console.log(`rendering ${todo.length} clips`);
  const serveUrl = await bundle({ entryPoint: path.join(REM, "src/index.ts"), publicDir: PUB });
  let i = 0;
  for (const it of todo) {
    const out = path.join(ROOT, clip(it));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const inputProps = { item: it };
    const t0 = Date.now();
    // Chrome occasionally stalls on one clip without any frame timing out; give up on it after 4 min
    const { cancelSignal, cancel } = makeCancelSignal();
    const stall = setTimeout(cancel, 240000);
    try {
      const composition = await selectComposition({ serveUrl, id: "StylePreview", inputProps, timeoutInMilliseconds: 90000, ...browser });
      await renderMedia({
        composition, serveUrl, inputProps, codec: "h264", crf: 25, x264Preset: "fast",
        imageFormat: "jpeg", jpegQuality: 85, pixelFormat: "yuv420p", outputLocation: out + ".part.mp4",
        timeoutInMilliseconds: 90000, // 3 parallel jobs: some frames take longer than the 30 s default
        muted: !["sfx", "music", "edit"].includes(it.section), logLevel: "error", cancelSignal, ...browser,
      });
      fs.renameSync(out + ".part.mp4", out);
      writeData();
      console.log(`[${++i}/${todo.length}] ${it.section}/${it.id} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    } catch (e) {
      console.error(`[${++i}/${todo.length}] ${it.section}/${it.id} FAILED: ${e.message}`);
    }
    clearTimeout(stall);
  }
}
console.log(`style/data.js: ${writeData()}/${items.length} items with clips`);
process.exit(0); // the bundle server / browser keep node alive otherwise
