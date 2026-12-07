// One preview clip of the style library (style.html), chosen by item.section + item.id.
import { useAudioData, visualizeAudio } from "@remotion/media-utils";
import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { waitForFonts } from "../master/fonts";
import {
  CAM_RATE,
  Graded,
  Grain,
  iv,
  Montage,
  MShot,
  ShotView,
  TextFx,
} from "./fx";
import { loadGFont } from "./gfonts";
import "./more"; // registers the second half of the library

export type Item = {
  section: string;
  id: string;
  name: string;
  dur: number;
  params?: Record<string, any>;
};
export type PreviewProps = { item: Item };

const audio = (f: string) => staticFile(`stylelab/audio/${f}`);
const clampX = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Label: React.FC<{ text: string }> = ({ text }) => {
  const { width: W } = useVideoConfig();
  return (
    <div
      style={{
        position: "absolute",
        bottom: "2.4%",
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          font: `600 ${W * 0.026}px "Be Vietnam Pro"`,
          color: "rgba(255,255,255,.85)",
          background: "rgba(0,0,0,.45)",
          padding: `${W * 0.008}px ${W * 0.022}px`,
          borderRadius: 99,
        }}
      >
        {text}
      </div>
    </div>
  );
};

const At: React.FC<{ at: number; dur: number; children: React.ReactNode }> = ({
  at,
  dur,
  children,
}) => {
  const { fps } = useVideoConfig();
  return (
    <Sequence
      from={Math.round(at * fps)}
      durationInFrames={Math.max(1, Math.round(dur * fps))}
      layout="none"
    >
      {children}
    </Sequence>
  );
};

// ---------------------------------------------------------------- fonts
const FontPreview: React.FC<{ item: Item }> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width: W } = useVideoConfig();
  const t = f / fps;
  const { family, weight } = loadGFont(item.id);
  const line = (
    text: string,
    at: number,
    size: number,
    w: number,
    extra: React.CSSProperties = {},
  ) => (
    <div
      style={{
        fontFamily: family,
        fontWeight: w,
        fontSize: W * size,
        color: "#fff",
        textAlign: "center",
        lineHeight: 1.2,
        opacity: iv(t, [at, at + 0.5], [0, 1]),
        transform: `translateY(${iv(t, [at, at + 0.7], [W * 0.04, 0])}px)`,
        textShadow: "0 3px 14px rgba(0,0,0,.5)",
        ...extra,
      }}
    >
      {text}
    </div>
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "brightness(.55) saturate(.9)" }}>
        <Montage
          shots={[
            { n: 4, len: 5, cam: "push_in_slow" },
            { n: 8, len: 5, cam: "push_in_slow" },
          ]}
          trans="dissolve"
          td={0.8}
        />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          gap: W * 0.04,
          padding: "0 7%",
        }}
      >
        {line(item.name, 0.2, 0.04, 400, {
          letterSpacing: "0.12em",
          textTransform: "uppercase",
          color: "rgba(255,255,255,.75)",
        })}
        {line("Dán skin MacBook", 0.5, 0.11, weight)}
        {line("Bảo vệ máy · giữ nguyên màu", 1.4, 0.06, weight)}
        {line("Chỉ 18 phút – đẹp như chưa dán ✨", 2.3, 0.05, 400)}
        {line("ĂÂĐÊÔƠƯ ấầẩẫậ ỳỷỹ 0123", 3.2, 0.045, 400, {
          color: "rgba(255,255,255,.7)",
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- text effects
// params: text1/text2, and for presets anim (a TEXT_FX id), look (LOOKS id) and font (a gfonts id)
const TextPreview: React.FC<{ item: Item }> = ({ item }) => {
  const p = item.params ?? {};
  const fx = p.anim ?? item.id;
  const gf = p.font ? loadGFont(p.font) : undefined;
  const font = gf?.family;
  // the font's own heaviest weight, so single-weight fonts are not faux-bolded
  const vars = (gf ? { "--fx-weight": gf.weight } : {}) as React.CSSProperties;
  return (
    <AbsoluteFill style={vars}>
      <AbsoluteFill style={{ filter: "brightness(.78)" }}>
        <Montage
          shots={[
            { n: 3, len: 5, cam: "push_in_slow" },
            { n: 7, len: 5, cam: "push_in_slow" },
          ]}
          trans="cut"
        />
      </AbsoluteFill>
      <At at={0.4} dur={4.3}>
        <TextFx
          id={fx}
          text={p.text1 ?? "Dán skin MacBook"}
          hold={4.3}
          look={p.look}
          font={font}
          accent={p.accent}
        />
      </At>
      <At at={5.2} dur={4.5}>
        <TextFx
          id={fx}
          text={p.text2 ?? "Bóc – dán – hoàn hảo"}
          hold={4.5}
          accent={p.accent2 ?? "#7cc4ff"}
          look={p.look}
          font={font}
        />
      </At>
      <Label text={`Chữ · ${item.name}`} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- transitions
const TransitionPreview: React.FC<{ item: Item }> = ({ item }) => (
  <AbsoluteFill>
    <Montage
      shots={[1, 2, 6, 9].map((n) => ({ n, len: 2.6, cam: "push_in_slow" }))}
      trans={item.id}
      td={item.params?.td ?? 0.6}
    />
    <Label text={`Chuyển cảnh · ${item.name}`} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- colour grades: before | after split
const GradePreview: React.FC<{ item: Item }> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width: W } = useVideoConfig();
  const t = f / fps;
  const x = 50 + 32 * Math.sin(t * 0.9);
  const shots: MShot[] = [
    { n: 2, len: 5 },
    { n: 9, len: 5 },
  ];
  const tag = (s: string, left: boolean) => (
    <div
      style={{
        position: "absolute",
        top: "6%",
        [left ? "left" : "right"]: "5%",
        font: `700 ${W * 0.034}px "Be Vietnam Pro"`,
        color: "#fff",
        background: "rgba(0,0,0,.5)",
        padding: `${W * 0.008}px ${W * 0.02}px`,
        borderRadius: 8,
      }}
    >
      {s}
    </div>
  );
  return (
    <AbsoluteFill>
      <Montage shots={shots} trans="dissolve" td={0.6} />
      <AbsoluteFill style={{ clipPath: `inset(0 0 0 ${x}%)` }}>
        <Graded id={item.id}>
          <Montage shots={shots} trans="dissolve" td={0.6} />
        </Graded>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          left: `${x}%`,
          width: 3,
          background: "#fff",
          boxShadow: "0 0 10px rgba(0,0,0,.6)",
        }}
      />
      {tag("GỐC", true)}
      {tag(item.name.toUpperCase(), false)}
      <Label text={`Màu · ${item.name}`} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- camera moves
const CameraPreview: React.FC<{ item: Item }> = ({ item }) => {
  const { durationInFrames, fps } = useVideoConfig();
  const r = CAM_RATE[item.id] ?? 1;
  const len = Math.min(4.9, 4.6 / r);
  const n = Math.ceil(durationInFrames / fps / len);
  return (
    <AbsoluteFill>
      <Montage
        shots={Array.from({ length: n }, (_, i) => ({
          n: [1, 9, 5, 10, 3][i % 5],
          len,
          cam: item.id,
        }))}
        trans="cut"
      />
      <Label text={`Máy quay · ${item.name}`} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- sound effects: cut on the sound's peak
const SFX_TRANS: Record<string, [string, number]> = {
  whoosh: ["whip_pan", 0.35],
  impact: ["shake_cut", 0.3],
  riser: ["glow_flash", 0.4],
  shimmer: ["dissolve", 0.4],
  glitch: ["glitch", 0.35],
  click: ["cut", 0.1],
  ui: ["cut", 0.1],
  pop: ["cut", 0.1],
};
const SfxPreview: React.FC<{ item: Item }> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width: W, durationInFrames } = useVideoConfig();
  const t = f / fps;
  const { file, len, role, peak } = item.params as {
    file: string;
    len: number;
    role: string;
    peak: number;
  };
  const end = durationInFrames / fps;
  const hit = Math.max(0.05, Math.min(peak, len));
  // a sound whose peak is late (riser) would cut after the clip ends: keep only plays that land inside it
  const plays = (len > 3.2 ? [0.6, 5.4] : [1.0, 4.3, 7.6]).filter(
    (a) => a + hit < end - 0.4,
  );
  const cuts = plays.map((a) => a + hit);
  const edges = [0, ...cuts, end];
  const [tr, td] = SFX_TRANS[role] ?? ["cut", 0.1];
  const shots = edges.slice(1).map((e2, i) => ({
    n: [2, 6, 9, 4][i % 4],
    len: e2 - edges[i],
    cam: "push_in_slow",
  }));
  const pulse = Math.max(
    0,
    ...cuts.map((c) => (t >= c - 0.05 ? Math.exp(-(t - c) * 4) : 0)),
  );
  return (
    <AbsoluteFill>
      <Montage shots={shots} trans={tr} td={td} />
      {plays.map((a, i) => (
        <At key={i} at={a} dur={Math.min(len, end - a)}>
          <Audio src={audio(file)} volume={0.9} />
        </At>
      ))}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            width: W * 0.3,
            height: W * 0.3,
            borderRadius: "50%",
            border: `${W * 0.008}px solid rgba(255,255,255,${0.9 * pulse})`,
            transform: `scale(${1 + (1 - pulse) * 0.8})`,
          }}
        />
      </AbsoluteFill>
      <Label text={`SFX · ${item.name}`} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- music: cut on the bar, spectrum bars
const Bars: React.FC<{ src: string }> = ({ src }) => {
  const f = useCurrentFrame();
  const { fps, width: W, height: H } = useVideoConfig();
  const data = useAudioData(src);
  if (!data) {
    return null;
  }
  const v = visualizeAudio({
    fps,
    frame: f,
    audioData: data,
    numberOfSamples: 32,
    optimizeFor: "speed",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: "8%",
        right: "8%",
        bottom: "8%",
        height: H * 0.08,
        display: "flex",
        alignItems: "flex-end",
        gap: W * 0.006,
      }}
    >
      {v.map((x, i) => (
        <div
          key={i}
          style={{
            flex: 1,
            height: `${Math.min(100, 8 + Math.sqrt(x) * 160)}%`,
            background: "rgba(255,255,255,.85)",
            borderRadius: 3,
          }}
        />
      ))}
    </div>
  );
};
const MusicPreview: React.FC<{ item: Item }> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width: W, durationInFrames } = useVideoConfig();
  const t = f / fps;
  const { file, bpm, dropAt } = item.params as {
    file: string;
    bpm?: number;
    dropAt?: number;
  };
  const end = durationInFrames / fps;
  let bar = bpm ? (60 / bpm) * 4 : 2;
  while (bar < 1.6) {
    bar *= 2;
  }
  const shots: MShot[] = [];
  for (let s = 0, i = 0; s < end; s += bar, i++) {
    shots.push({
      n: [1, 3, 5, 7, 9, 2, 4, 6, 8, 10][i % 10],
      len: Math.min(bar, end - s),
      cam: "push_in_slow",
    });
  }
  const vol = (fr: number) =>
    interpolate(fr / fps, [0, 0.4, end - 1.2, end], [0, 0.9, 0.9, 0], clampX);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "brightness(.7)" }}>
        <Montage shots={shots} trans="cut" />
      </AbsoluteFill>
      <Audio src={audio(file)} volume={vol} />
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: "0 8%",
        }}
      >
        <div
          style={{
            font: `800 ${W * 0.075}px "Be Vietnam Pro"`,
            color: "#fff",
            textAlign: "center",
            textShadow: "0 3px 14px rgba(0,0,0,.5)",
          }}
        >
          {item.name}
        </div>
        <div
          style={{
            font: `600 ${W * 0.036}px "Be Vietnam Pro"`,
            color: "rgba(255,255,255,.8)",
            marginTop: W * 0.02,
          }}
        >
          {bpm ? `${Math.round(bpm)} BPM · cắt theo nhịp` : "nhạc nền"}
          {dropAt != null ? ` · drop ở giây ${dropAt.toFixed(0)}` : ""}
        </div>
      </AbsoluteFill>
      {dropAt != null && t >= dropAt && t < dropAt + 0.5 ? (
        <AbsoluteFill
          style={{
            background: "#fff",
            opacity: 0.5 * (1 - (t - dropAt) / 0.5),
          }}
        />
      ) : null}
      <Bars src={audio(file)} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- edit styles: a whole mini edit
type EditP = {
  shots: [number, number, string?, number?, number?][]; // n, len, cam, rate, from
  trans?: string | string[];
  td?: number;
  grade?: string;
  music?: string;
  vol?: number;
  sfxCuts?: string;
  sfx?: [number, string][];
  titles?: [number, number, string, string, number?][]; // at, dur, fx, text, y
  accent?: string;
  layout?: string[];
  before?: number;
};
const EditPreview: React.FC<{ item: Item }> = ({ item }) => {
  const f = useCurrentFrame();
  const { fps, width: W, durationInFrames } = useVideoConfig();
  const t = f / fps;
  const p = item.params as EditP;
  const L = new Set(p.layout ?? []);
  const end = durationInFrames / fps;
  const shots: MShot[] = p.shots.map(([n, len, cam, rate, from]) => ({
    n,
    len,
    cam,
    rate,
    from,
  }));
  const cuts: number[] = [];
  shots.reduce((a, s) => (cuts.push(a + s.len), a + s.len), 0);
  cuts.pop();
  let body: React.ReactNode = (
    <Montage shots={shots} trans={p.trans ?? "cut"} td={p.td ?? 0.4} />
  );
  if (L.has("frame")) {
    body = (
      <AbsoluteFill>
        <AbsoluteFill
          style={{
            filter: "blur(28px) brightness(.6)",
            transform: "scale(1.2)",
          }}
        >
          {body}
        </AbsoluteFill>
        <AbsoluteFill
          style={{
            transform: "scale(.84)",
            borderRadius: W * 0.05,
            overflow: "hidden",
            boxShadow: "0 20px 60px rgba(0,0,0,.5)",
          }}
        >
          {body}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }
  if (L.has("split")) {
    body = (
      <AbsoluteFill style={{ background: "#000" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: "49.6%",
            overflow: "hidden",
          }}
        >
          <ShotView
            n={p.before ?? 6}
            len={end}
            rate={0.5}
            cam="push_in_slow"
            style={{ filter: "saturate(.7)" }}
          />
        </div>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: "49.6%",
            overflow: "hidden",
          }}
        >
          {body}
        </div>
      </AbsoluteFill>
    );
  }
  const x = iv(t, [1.5, end - 2], [12, 88]);
  const flash = L.has("flash")
    ? Math.max(
        0,
        ...cuts.map((c) => (t >= c ? Math.max(0, 1 - (t - c) / 0.15) : 0)),
      )
    : 0;
  const mv = (fr: number) =>
    interpolate(
      fr / fps,
      [0, 0.3, end - 1, end],
      [0, p.vol ?? 0.8, p.vol ?? 0.8, 0],
      clampX,
    );
  return (
    <AbsoluteFill>
      <Graded id={p.grade}>
        {body}
        {L.has("slider") ? (
          <AbsoluteFill style={{ clipPath: `inset(0 ${100 - x}% 0 0)` }}>
            <ShotView
              n={p.before ?? 6}
              len={end}
              rate={0.5}
              style={{ filter: "saturate(.6) brightness(.9)" }}
            />
          </AbsoluteFill>
        ) : null}
      </Graded>
      {L.has("slider") ? (
        <>
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: `${x}%`,
              width: 4,
              marginLeft: -2,
              background: "#fff",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: `${x}%`,
              width: W * 0.09,
              height: W * 0.09,
              margin: `-${W * 0.045}px 0 0 -${W * 0.045}px`,
              borderRadius: "50%",
              background: "#fff",
              boxShadow: "0 4px 16px rgba(0,0,0,.4)",
            }}
          />
        </>
      ) : null}
      {L.has("split") ? (
        <div
          style={{
            position: "absolute",
            top: "49.6%",
            left: 0,
            right: 0,
            height: "0.8%",
            background: p.accent ?? "#fff",
          }}
        />
      ) : null}
      {L.has("grain") ? <Grain opacity={0.18} /> : null}
      {L.has("bars") ? (
        <>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: "13%",
              background: "#000",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: "13%",
              background: "#000",
            }}
          />
        </>
      ) : null}
      {flash > 0 ? (
        <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.7 }} />
      ) : null}
      {L.has("progress") ? (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            height: W * 0.012,
            width: `${(t / end) * 100}%`,
            background: p.accent ?? "#ffb02e",
          }}
        />
      ) : null}
      {(p.titles ?? []).map(([at, dur, fx, text, y], i) => (
        <At key={i} at={at} dur={dur}>
          <TextFx id={fx} text={text} hold={dur} accent={p.accent} y={y} />
        </At>
      ))}
      {p.music ? (
        <Audio
          src={audio(
            p.music.startsWith("mk_") ? `${p.music}.mp3` : `m_${p.music}.mp3`,
          )}
          volume={mv}
        />
      ) : null}
      {p.sfxCuts
        ? cuts.map((c, i) => (
            <At key={`c${i}`} at={Math.max(0, c - 0.12)} dur={2}>
              <Audio src={audio(p.sfxCuts as string)} volume={0.55} />
            </At>
          ))
        : null}
      {(p.sfx ?? []).map(([at, file], i) => (
        <At key={`s${i}`} at={at} dur={Math.min(4.5, end - at)}>
          <Audio src={audio(file)} volume={0.6} />
        </At>
      ))}
    </AbsoluteFill>
  );
};

const BY_SECTION: Record<string, React.FC<{ item: Item }>> = {
  font: FontPreview,
  text: TextPreview,
  transition: TransitionPreview,
  grade: GradePreview,
  camera: CameraPreview,
  sfx: SfxPreview,
  music: MusicPreview,
  edit: EditPreview,
};

export const StylePreview: React.FC<PreviewProps> = ({ item }) => {
  waitForFonts();
  const C = BY_SECTION[item.section];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {C ? <C item={item} /> : null}
    </AbsoluteFill>
  );
};
