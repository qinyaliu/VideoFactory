import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { useAudioData, visualizeAudioWaveform } from "@remotion/media-utils";
import rawPlan from "./preview-plan.json";
import rawDurations from "./preview-audio-durations.json";

type VisualData = {
  title?: string;
  labels?: string[];
  bars?: Array<{ label: string; value: number }>;
  focusLabel?: string;
};

type Beat = {
  id: string;
  narration: string;
  visualType: string;
  description?: string;
  visualData?: VisualData;
};

type SceneData = {
  id: string;
  mood?: string;
  beats: Beat[];
};

type Plan = {
  title: string;
  fps?: number;
  scenes: SceneData[];
};

const plan = rawPlan as unknown as Plan;
const durations = rawDurations as unknown as Record<string, number>;
const FPS = plan.fps || 30;

const timeline: Array<{
  scene: SceneData;
  beat: Beat;
  from: number;
  duration: number;
  visualStart: number;
}> = [];

let cursor = 0;
let visualStart = 0;

for (const scene of plan.scenes) {
  let previousVisualType = "";

  for (const beat of scene.beats) {
    const duration = Math.max(
      1,
      Math.ceil((durations[beat.id] || 2) * FPS),
    );

    if (beat.visualType !== previousVisualType) {
      visualStart = cursor;
    }

    timeline.push({ scene, beat, from: cursor, duration, visualStart });
    cursor += duration;
    previousVisualType = beat.visualType;
  }
}

const totalFrames = Math.max(1, cursor);

export const SentencePreviewComposition: React.FC = () => (
  <Composition
    id="SentencePreview"
    component={SentencePreview}
    durationInFrames={totalFrames}
    fps={FPS}
    width={1280}
    height={720}
  />
);

const SentencePreview: React.FC = () => (
  <AbsoluteFill>
    {timeline.map(({ scene, beat, from, duration, visualStart }) => (
    <Sequence key={beat.id} from={from} durationInFrames={duration}>
      <SentenceBeat
          scene={scene}
          beat={beat}
          from={from}
          visualStart={visualStart}
        />
      </Sequence>
    ))}
  </AbsoluteFill>
);

const SentenceBeat: React.FC<{
  scene: SceneData;
  beat: Beat;
  from: number;
  visualStart: number;
}> = ({ scene, beat, from, visualStart }) => {
  const frame = useCurrentFrame();
  const visualFrame = frame + from - visualStart;
  const audioFile = `preview-audio/${beat.id.replace(/[^A-Za-z0-9_-]/g, "-")}.wav`;
  const audioData = useAudioData(staticFile(audioFile));

  const waveform = audioData
    ? visualizeAudioWaveform({
        audioData,
        frame,
        fps: FPS,
        numberOfSamples: 16,
        windowInSeconds: 0.06,
      })
    : [];

  const activity =
    waveform.reduce((sum, value) => sum + Math.abs(value), 0) /
    Math.max(waveform.length, 1);
  const mouthIsOpen = activity > 0.045;

  return (
    <AbsoluteFill
      style={{
        background: "#050706",
        color: "#f4f0e8",
        fontFamily: '"Comic Sans MS", "Comic Sans", cursive',
      }}
    >
      <div style={{ position: "absolute", left: 64, top: 42 }}>
        <div style={{ fontSize: 34, fontWeight: 700 }}>{plan.title}</div>
        <div style={{ marginTop: 8, fontSize: 19, color: "#a8b5b3" }}>
          {scene.id.toUpperCase()}
        </div>
      </div>

      <Visual beat={beat} frame={visualFrame} />



      <Audio src={staticFile(audioFile)} />
    </AbsoluteFill>
  );
};

const Visual: React.FC<{ beat: Beat; frame: number }> = ({ beat, frame }) => {
  
  const data = beat.visualData || {};
  const labels = data.labels || ["Idea", "Plan", "Voice", "Video"];
  

  return (
    <svg
      viewBox="0 0 850 430"
      style={{
        position: "absolute",
        left: 45,
        top: 145,
        width: 850,
        height: 430,
        overflow: "visible",
      }}
    >
  <defs>
    <filter id="softGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="5" result="blur" />
      <feMerge>
        <feMergeNode in="blur" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
 <g filter="url(#softGlow)">
        {beat.visualType === "barChart" ? (
          <Chart frame={frame} data={data} />
        ) : beat.visualType === "promptFields" ? (
          <PromptFields
            frame={frame}
            labels={labels}
            focusLabel={data.focusLabel}
          />
        ) : beat.visualType === "plantGrowth" ? (
          <Plant frame={frame} />
        ) : beat.visualType === "storyboard" ? (
          <Storyboard
            frame={frame}
            labels={labels}
            focusLabel={data.focusLabel}
          />
        ) : beat.visualType === "voiceWave" ? (
          <Wave frame={frame} />
        ) : beat.visualType === "checks" ? (
          <Checks frame={frame} labels={labels} />
        ) : beat.visualType === "elevatorScene" ? (
          <ElevatorScene frame={frame} />
        ) : (
          <ProcessFlow
            frame={frame}
            labels={labels}
            focusLabel={data.focusLabel}
          />
        )}
      </g>
    </svg>
  );
};

const ElevatorScene: React.FC<{ frame: number }> = ({ frame }) => {
  const doorsOpen = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const personEnters = interpolate(frame, [18, 48], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const otherPersonAppears = interpolate(frame, [8, 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const step = frame < 48 ? Math.sin(frame * 0.8) * 7 : 0;
  const personX = interpolate(personEnters, [0, 1], [12, 350]);

  return (
    <>
      <rect
        x="185"
        y="38"
        width="500"
        height="355"
        rx="22"
        fill="#101719"
        stroke="#53e5f3"
        strokeWidth="5"
      />
      <rect x="210" y="60" width="450" height="315" fill="#050706" />

      <g opacity={otherPersonAppears}>
        <circle cx="530" cy="195" r="22" fill="#a7e59e" />
        <path
          d="M530 220 V300 M530 245 L505 275 M530 245 L555 275 M530 300 L510 350 M530 300 L550 350"
          fill="none"
          stroke="#a7e59e"
          strokeWidth="14"
          strokeLinecap="round"
        />
      </g>

      <rect
        x={210 - doorsOpen * 115}
        y="60"
        width="225"
        height="315"
        fill="#101719"
        stroke="#53e5f3"
        strokeWidth="3"
      />
      <rect
        x={435 + doorsOpen * 115}
        y="60"
        width="225"
        height="315"
        fill="#101719"
        stroke="#53e5f3"
        strokeWidth="3"
      />

      <g transform={`translate(${personX} 0)`}>
        <circle cx="30" cy="195" r="21" fill="#ff9f24" />
        <circle cx="23" cy="192" r="2.5" fill="#050706" />
        <circle cx="37" cy="192" r="2.5" fill="#050706" />
        <path
          d="M24 202 Q30 207 36 202"
          fill="none"
          stroke="#050706"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d={`M30 220 V300 M30 245 L${13 + step} 275 M30 245 L${47 - step} 275 M30 300 L${17 + step} 350 M30 300 L${43 - step} 350`}
          fill="none"
          stroke="#ff9f24"
          strokeWidth="14"
          strokeLinecap="round"
        />
      </g>

      <rect
        x="412"
        y="4"
        width="46"
        height="30"
        rx="8"
        fill="#101719"
        stroke="#ff9f24"
        strokeWidth="3"
      />
      <text
        x="435"
        y="25"
        textAnchor="middle"
        fontSize="18"
        fontWeight="700"
        fill="#f4f0e8"
      >
        3
      </text>
    </>
  );
};

const ProcessFlow: React.FC<{
  frame: number;
  labels: string[];
  focusLabel?: string;
}> = ({ frame, labels, focusLabel }) => {
  const pulse = 0.5 + 0.5 * Math.sin(frame / 8);

  return (
    <>
      {labels.slice(0, 5).map((label, i) => {
        const progress = interpolate(frame - i * 5, [0, 18], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const x = interpolate(progress, [0, 1], [-45, 0]);
        const focused = focusLabel === "all" || focusLabel === label;
        const dimmed = Boolean(focusLabel) && !focused;
        const splitAt = label.lastIndexOf(" ");
        const wrapLabel = label.length > 10 && splitAt > 0;

        return (
          <g
            key={label}
            transform={`translate(${60 + i * 145 + x} 145)`}
            opacity={progress * (dimmed ? 0.28 : 1)}
          >
            <rect
              width="118"
              height="150"
              rx="22"
              fill="#101719"
              stroke={focused ? "#53e5f3" : palette[i % palette.length]}
              strokeWidth={focused ? 2 + 2 * pulse : 2}
            />
            <circle
              cx="59"
              cy="48"
              r="24"
              fill={palette[i % palette.length]}
            />
            <text
              x="59"
              y={wrapLabel ? 105 : 105}
              textAnchor="middle"
              fontSize="16"
              fontWeight="700"
              fill="#f4f0e8"
            >
              {wrapLabel ? (
                <>
                  <tspan x="59">{label.slice(0, splitAt)}</tspan>
                  <tspan x="59" dy="18">
                    {label.slice(splitAt + 1)}
                  </tspan>
                </>
              ) : (
                label
              )}
            </text>
          </g>
        );
      })}
    </>
  );
};

const Chart: React.FC<{ frame: number; data: VisualData }> = ({
  frame,
  data,
}) => {
  const bars = data.bars || [
    { label: "Idea", value: 45 },
    { label: "Script", value: 90 },
    { label: "Voice", value: 135 },
    { label: "Visuals", value: 185 },
    { label: "Done", value: 235 },
  ];
  const max = Math.max(...bars.map((bar) => bar.value), 1);
  const pulse = 0.55 + 0.45 * Math.sin(frame / 8);

  return (
    <>
      <text x="70" y="56" fontSize="26" fontWeight="700" fill="#f4f0e8">
        {data.title || "Five steps"}
      </text>
      <path d="M70 340 H780" stroke="#9eaaa8" strokeWidth="3" />
      {bars.map((bar, i) => {
        const amount = interpolate(frame - i * 5, [0, 24], [0, 1], {
          extrapolateRight: "clamp",
        });
        const height = (bar.value / max) * 235 * amount;
        const focused =
          data.focusLabel === "all" || data.focusLabel === bar.label;
        const dimmed = Boolean(data.focusLabel) && !focused;

        return (
          <g key={bar.label} opacity={dimmed ? 0.28 : 1}>
            <rect
              x={95 + i * 130}
              y={340 - height}
              width="76"
              height={height}
              rx="12"
              fill={palette[i % palette.length]}
              stroke={focused ? "#f4f0e8" : "none"}
              strokeWidth={focused ? 2 + 3 * pulse : 0}
            />
            <text
              x={133 + i * 130}
              y="375"
              textAnchor="middle"
              fontSize="17"
              fill="#f4f0e8"
            >
              {bar.label}
            </text>
          </g>
        );
      })}
    </>
  );
};

const PromptFields: React.FC<{
  frame: number;
  labels: string[];
  focusLabel?: string;
}> = ({ frame, labels, focusLabel }) => {
  const pulse = 0.5 + 0.5 * Math.sin(frame / 8);

  return (
    <>
      {labels.slice(0, 4).map((label, i) => {
        const progress = interpolate(frame - i * 5, [0, 18], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const x = interpolate(progress, [0, 1], [-80, 0]);
        const focused = focusLabel === "all" || focusLabel === label;
        const dimmed = Boolean(focusLabel) && !focused;

        return (
          <g
            key={label}
            transform={`translate(${115 + x} ${70 + i * 82})`}
            opacity={progress * (dimmed ? 0.28 : 1)}
          >
            <rect
              width="570"
              height="62"
              rx="16"
              fill="#101719"
              stroke={focused ? "#53e5f3" : "none"}
              strokeWidth={focused ? 2 + 2 * pulse : 0}
            />
            <circle
              cx="34"
              cy="31"
              r="17"
              fill={palette[i % palette.length]}
            />
            <text
              x="70"
              y="40"
              fontSize="24"
              fontWeight="700"
              fill="#f4f0e8"
            >
              {label}
            </text>
          </g>
        );
      })}
    </>
  );
};

const Plant: React.FC<{ frame: number }> = ({ frame }) => {
  const grow = interpolate(frame, [0, 36], [0, 1], {
    extrapolateRight: "clamp",
  });
  const pulse = 0.5 + 0.5 * Math.sin(frame / 10);
  return (
    <>
      <circle
  cx="650"
  cy="90"
  r={56 + pulse * 4}
  fill="none"
  stroke="#ff9f24"
  strokeWidth="3"
  opacity={0.25 + pulse * 0.45}
/>
      <circle cx="650" cy="90" r="48" fill="#ff9f24" />
      <path
        d={`M410 320 Q410 ${320 - 175 * grow} 420 ${320 - 210 * grow}`}
        fill="none"
        stroke="#a7e59e"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <ellipse
        cx="370"
        cy="205"
        rx={72 * grow}
        ry={29 * grow}
        transform="rotate(25 370 205)"
        fill="#a7e59e"
      />
      <ellipse
        cx="465"
        cy="155"
        rx={70 * grow}
        ry={27 * grow}
        transform="rotate(-25 465 155)"
        fill="#a7e59e"
      />
      <path d="M330 320 H500 L478 390 H350 Z" fill="#ff8064" />
    </>
  );
};

const Storyboard: React.FC<{
  frame: number;
  labels: string[];
  focusLabel?: string;
}> = ({ frame, labels, focusLabel }) => {
  const pulse = 0.5 + 0.5 * Math.sin(frame / 8);

  return (
    <>
      {labels.slice(0, 3).map((label, i) => {
        const progress = interpolate(frame - i * 6, [0, 18], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const y = interpolate(progress, [0, 1], [50, 0]);
        const focused = focusLabel === "all" || focusLabel === label;
        const dimmed = Boolean(focusLabel) && !focused;

        return (
          <g
            key={label}
            transform={`translate(${60 + i * 250} ${105 + y})`}
            opacity={progress * (dimmed ? 0.28 : 1)}
          >
            <rect
              width="215"
              height="220"
              rx="17"
              fill="#101719"
              stroke={focused ? "#53e5f3" : "none"}
              strokeWidth={focused ? 2 + 2 * pulse : 0}
            />
            <rect
              x="14"
              y="14"
              width="187"
              height="120"
              rx="12"
              fill={palette[i % palette.length]}
            />
            <circle cx="108" cy="72" r="29" fill="#fff4d6" />
            <path
              d="M24 158 H190 M24 184 H190"
              stroke="#aab5b6"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <text
              x="108"
              y="210"
              textAnchor="middle"
              fontSize="16"
              fontWeight="700"
              fill="#f4f0e8"
            >
              {label}
            </text>
          </g>
        );
      })}
    </>
  );
};

const Wave: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    <rect x="80" y="120" width="160" height="200" rx="28" fill="#f4f0e8" />
    <rect x="125" y="80" width="70" height="85" rx="32" fill="#f2aa45" />
    <path d="M160 320 V365 M115 365 H205" stroke="#24323a" strokeWidth="12" strokeLinecap="round" />
    {Array.from({ length: 24 }, (_, i) => {
      const height = 24 + Math.abs(Math.sin((frame + i * 7) / 8)) * 145;
      const active = Math.floor(frame / 8) % 24 === i;
      return (
        <rect
          key={i}
          x={290 + i * 20}
          y={215 - height / 2}
          width="11"
          height={height}
          rx="6"
          fill={active ? "#53e5f3" : palette[i % palette.length]}
          opacity={active ? 1 : 0.65}
        />
      );
    })}
  </>
);

const Checks: React.FC<{ frame: number; labels: string[] }> = ({
  frame,
  labels,
}) => (
  <>
    {labels.slice(0, 4).map((label, i) => {
      const progress = interpolate(frame - i * 7, [0, 16], [0, 1], {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
});
      return (
        <g key={label} transform={`translate(170 ${55 + i * 82})`}>
          <circle cx="34" cy="28" r={26 * progress} fill={palette[i % palette.length]} opacity={progress}/>
          <path
            d="M20 28 L30 38 L49 17"
            transform={`translate(34 28) scale(${progress}) translate(-34 -28)`}
            fill="none"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={progress}
          />
          <text x="82" y="37" fontSize="23" fill="#f4f0e8" opacity={progress}>
            {label}
          </text>
        </g>
      );
    })}
  </>
);

const palette = ["#ff9f24", "#53e5f3", "#ff8064", "#a7e59e", "#ffd54a"];