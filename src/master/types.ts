// Props written by capcut_autopilot/remotion_master.py (RemotionClient.props). Units follow Concat:
// offsets are frame fractions from the centre, sizes are frame-height fractions, times are seconds.

export type Ease = [number, number, number, number] | null;
export type Key = [at: number, value: number, ease: Ease];

export type Mask = {
  shape: "mirror" | "rectangle" | "linear";
  width?: number;
  height?: number;
  feather?: number;
  x?: number;
  y?: number;
  rotation?: number;
};

export type Transition = { base: "dissolve" | "blur_dissolve" | "zoom_blur" | "soft_wipe" | "dip_black"; d: number };

type LayerBase = {
  id: string;
  start: number;
  duration: number;
  keys: Record<string, Key[]>;
  transform: {
    scale?: number;
    offsetX?: number;
    offsetY?: number;
    stretchX?: number;
    stretchY?: number;
  };
  mask: Mask | null;
  fadeIn: number;
  fadeOut: number;
  opacity: number;
  videoEffects: { id: string; params?: Record<string, number> }[];
};

export type VideoLayer = LayerBase & {
  type: "video";
  track: string;
  src: string;
  srcIn: number;
  srcLen: number;
  speed: number;
  curve: { at: number; speed: number }[] | null;
  tin?: Transition;
  tout?: Transition;
};

export type TextStyle = {
  content: string;
  fontFamily?: string;
  fontWeight?: number;
  fontSize?: number;
  italic?: boolean;
  color?: string;
  align?: "left" | "center" | "right";
  lineHeight?: number;
  maxWidth?: number;
  shadow?: boolean;
  strokeWidth?: number;
  strokeColor?: string;
  background?: string;
  backgroundRadius?: number;
  backgroundPaddingX?: number;
  backgroundPaddingY?: number;
  tracking?: number;
  shine?: boolean; // one soft highlight sweep after the line lands (hero lines)
  glass?: boolean; // frosted-glass plate instead of a flat fill
  accentWords?: number[]; // positions of the words drawn in accentColor (whitespace-separated, whole text)
  accentColor?: string;
};

export type TitleLayer = LayerBase & { type: "title"; track: string; style: TextStyle };

export type ShapeLayer = LayerBase & {
  type: "shape";
  track: string;
  style: { kind: "square" | "line"; fill?: string; stroke?: string; size: number; strokeWidth?: number };
};

export type EffectLayer = LayerBase & { type: "effect"; track: string; effectId: string };

export type SignatureLayer = LayerBase & {
  type: "signature";
  track: string;
  kind: "morph" | "slider" | "map";
  src: string;
  params: {
    accent?: string;
    stills?: number[]; // morph: source seconds
    before?: number; // slider: source second of the 'before' still
    steps?: { part: string; from: number; to: number }[]; // map: timeline seconds
    crop?: { scale: number; y: number }; // the outro's framing (brief outro_frame)
  };
};

export type ProductLayer = LayerBase & {
  type: "product";
  track: string;
  src: string;
  params: {
    name?: string;
    sub?: string;
    chips?: string[];
    accent?: string;
    // an intro look other than the white card (capcut_autopilot/intro.py), with its own products
    style?: string;
    products?: { src: string; title: string; sub: string; fit: { size: number; x: number; y: number }; zoom?: { to: number; ox: number; oy: number }; bg?: string }[];
    sticker?: string[];
  };
};

export type TimerLayer = LayerBase & {
  type: "timer";
  track: string;
  params: {
    segments: { start: number; duration: number; srcIn: number; srcLen: number; speed: number; curve: { at: number; speed: number }[] | null }[];
    finish: number; // timeline second the body ends: the clock stops
    cardAt?: number; // timeline second the pill becomes the result card (default: finish)
    top?: number; // pill top, frame-height fraction
    cardTop?: number; // result card top
    final: number; // source seconds the clock stops at
    under?: number | null; // minutes: a bar fills toward this benchmark, shown only when the job beat it
    wall?: [string, string]; // wall-clock start → end, from the recording's metadata
    label?: string;
    title?: string; // result card's first line
    scope?: string; // what the time covers, e.g. "Từ lúc mở hộp đến lúc bật máy"
    hide?: [number, number][]; // timeline windows the pill fades out (a fixed caption sits there)
    accent?: string;
    // the 30-minute dial (JobClock.tsx)
    variant?: "dial";
    show?: number; // timeline second the clock appears
    handoff?: boolean; // a product intro hands over at `show`: the ring is in place at once
    hook?: { text: string; size: number; color?: string; weight?: number; tracking?: number }[];
    hookTop?: number;
    splits?: { name: string; from: number; at: number; value: number }[]; // a step's chip shows when it locks at `at`
    mark?: { track: [number, number, number][]; size: number; caption: string }; // the laptop's own clock, measured
  };
};

export type SoundLayer = LayerBase & { type: "sound"; track: string; src: string; volume: number; trim: number };

export type Layer = VideoLayer | TitleLayer | ShapeLayer | EffectLayer | SignatureLayer | ProductLayer | TimerLayer | SoundLayer;

export type MasterProps = {
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  sourceDuration: number;
  layers: Layer[];
  base?: string; // a finished video (public file) played with its own sound under the layers
};
