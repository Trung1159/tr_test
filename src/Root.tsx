import { CalculateMetadataFunction, Composition } from "remotion";
import { Master } from "./master/Master";
import type { MasterProps } from "./master/types";
import { StylePreview, type PreviewProps } from "./stylelab/Preview";
import { ProductPromo, PROMO_FPS, PROMO_SECONDS, type PromoProps } from "./promo/ProductPromo";
import thule from "./promo/thule_enroute21.json";

// Frame size, rate and length come from the props the Python bot writes (remotion_master.py).
const calculateMetadata: CalculateMetadataFunction<MasterProps> = ({
  props,
}) => ({
  width: props.width,
  height: props.height,
  fps: props.fps,
  durationInFrames: Math.max(1, props.durationInFrames),
});

// Style library previews (style.html): one clip per item, length from the item.
const previewMetadata: CalculateMetadataFunction<PreviewProps> = ({
  props,
}) => ({
  durationInFrames: Math.round(props.item.dur * 30),
});

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="Master"
      component={Master}
      durationInFrames={1}
      fps={60}
      width={1080}
      height={1920}
      defaultProps={{
        width: 1080,
        height: 1920,
        fps: 60,
        durationInFrames: 1,
        sourceDuration: 0,
        layers: [],
      }}
      calculateMetadata={calculateMetadata}
    />

    <Composition
      id="StylePreview"
      component={StylePreview}
      durationInFrames={300}
      fps={30}
      width={540}
      height={960}
      defaultProps={{
        item: { section: "text", id: "word_pop", name: "Bật từng từ", dur: 10 },
      }}
      calculateMetadata={previewMetadata}
    />

    {/* ~30 s product promos (length from the JSON "seconds") (src/promo/<product>.json), 1080x1920 */}
    <Composition
      id="ProductPromo"
      component={ProductPromo}
      durationInFrames={PROMO_FPS * PROMO_SECONDS}
      fps={PROMO_FPS}
      width={1080}
      height={1920}
      defaultProps={thule as PromoProps}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round(PROMO_FPS * (props.seconds ?? PROMO_SECONDS)) })}
    />
  </>
);
