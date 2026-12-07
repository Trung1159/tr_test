import { CalculateMetadataFunction, Composition } from "remotion";
import { StylePreview, type PreviewProps } from "./stylelab/Preview";
import { ProductPromo, PROMO_FPS, PROMO_SECONDS, type PromoProps } from "./promo/ProductPromo";
import sample from "./promo/mau_tui_len.json";

// Style library previews (style.html): one clip per item, length from the item.
const previewMetadata: CalculateMetadataFunction<PreviewProps> = ({
  props,
}) => ({
  durationInFrames: Math.round(props.item.dur * 30),
});

export const RemotionRoot: React.FC = () => (
  <>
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

    {/* ~30 s product promos (length from the JSON "seconds"), one JSON per product in src/promo/, photos in public/<dir>/; 1080x1920 */}
    <Composition
      id="ProductPromo"
      component={ProductPromo}
      durationInFrames={PROMO_FPS * PROMO_SECONDS}
      fps={PROMO_FPS}
      width={1080}
      height={1920}
      defaultProps={sample as PromoProps}
      calculateMetadata={({ props }) => ({ durationInFrames: Math.round(PROMO_FPS * (props.seconds ?? PROMO_SECONDS)) })}
    />
  </>
);
