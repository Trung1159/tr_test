import "@fontsource/barlow-condensed/900-italic.css";
import "@fontsource/barlow-condensed/900.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";
import "@fontsource/playfair-display/700.css";
import { cancelRender, continueRender, delayRender } from "remotion";

// Fonts ship with the project (OFL, full Vietnamese subsets), so a render never depends on CapCut's cache.
// MasterBuilder names faces Concat-style; Montserrat/Inter names map to Be Vietnam Pro, which is drawn
// for Vietnamese (stacked marks such as ẤỞỮ sit cleanly).
type Face = { family: string; weight: number; italic: boolean };
export const FACES: Record<string, Face> = {
  "Montserrat ExtraBold": { family: "Be Vietnam Pro", weight: 800, italic: false },
  "Montserrat Bold": { family: "Be Vietnam Pro", weight: 700, italic: false },
  "Inter SemiBold": { family: "Be Vietnam Pro", weight: 600, italic: false },
  "Playfair Display Bold": { family: "Playfair Display", weight: 700, italic: false },
  "Barlow Condensed Black": { family: "Barlow Condensed", weight: 900, italic: true },
  "Barlow Condensed Black Upright": { family: "Barlow Condensed", weight: 900, italic: false },
};

export const face = (name: string | undefined): Face => FACES[name ?? ""] ?? FACES["Montserrat Bold"];

let waiting = false;

// Load every face (all subsets the sample needs) before the first frame is captured.
export const waitForFonts = () => {
  if (waiting) {
    return;
  }
  waiting = true;
  const handle = delayRender("Loading bundled fonts");
  const sample = "Aa ĂẤỞỮ Đđ ựỳ 0123";
  Promise.all(
    Object.values(FACES).map((f) =>
      document.fonts.load(`${f.italic ? "italic " : ""}${f.weight} 48px "${f.family}"`, sample),
    ),
  )
    .then((loaded) => {
      if (loaded.some((l) => l.length === 0)) {
        throw new Error("a bundled font did not load");
      }
      continueRender(handle);
    })
    .catch((e) => cancelRender(e));
};
