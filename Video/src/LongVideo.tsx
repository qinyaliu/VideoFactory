import { OpeningVisual } from "./OpeningVisual";
import {
  AbsoluteFill,
  Audio,
  Composition,
  Img,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { useAudioData, visualizeAudioWaveform } from "@remotion/media-utils";
import longVideo from "./long-video-template.json";

const FPS = 30;
const seconds = [19.14, 32.63, 33.91, 33.12, 42.23, 23.30];
const lengths = seconds.map((value) => Math.ceil(value * FPS));
const totalFrames = lengths.reduce((sum, value) => sum + value, 0);

type SceneData = (typeof longVideo.scenes)[number];

export const LongVideoComposition = () => (
  <Composition
    id="LongVideo"
    component={LongVideo}
    durationInFrames={totalFrames}
    fps={FPS}
    width={1280}
    height={720}
  />
);

const LongVideo: React.FC = () => {
  let start = 0;

  return (
    <AbsoluteFill>
      {longVideo.scenes.map((scene, index) => {
        const from = start;
        start += lengths[index];

        return (
          <Sequence
            key={scene.id}
            from={from}
            durationInFrames={lengths[index]}
          >
            <Scene scene={scene} index={index} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const Scene: React.FC<{ scene: SceneData; index: number }> = ({
  scene,
  index,
}) => {
  const frame = useCurrentFrame();
  const rise = interpolate(frame, [0, 24], [35, 0], {
    extrapolateRight: "clamp",
  });
  const audioFile = `scenes/scene-${String(index + 1).padStart(2, "0")}.wav`;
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

    const mouthActivity =
        waveform.reduce((sum, value) => sum + Math.abs(value), 0) /
        Math.max(waveform.length, 1);
        const mouthIsOpen = mouthActivity > 0.045;        
        const visual = scene.visual;


  return (
    <AbsoluteFill
      style={{
        background: index === 4 ? "#e9e9f4" : "#f5f4ef",
        color: "#24323a",
        fontFamily: "Arial, sans-serif",
        padding: 70,
      }}
    >
      <div style={{ fontSize: 42, fontWeight: 700 }}>{longVideo.title}</div>
      <div
        style={{
          marginTop: 12,
          color: "#68777e",
          fontSize: 24,
          opacity: 0.9,
        }}
      >
        {scene.id.toUpperCase()}
      </div>

      <div
        style={{
          position: "absolute",
          left: 90,
          top: 210,
          width: 790,
          transform: `translateY(${rise}px)`,
        }}
      >
        {visual.type === "ideaCloud" && <OpeningVisual />}

        {visual.type === "promptCard" && (
          <div style={cardStyle}>
            <div style={{ fontSize: 34, fontWeight: 700 }}>The prompt</div>
            {visual.lines.map((line, i) => (
              <div key={line} style={rowStyle}>
                <span style={numberStyle}>{i + 1}</span>
                {line}
              </div>
            ))}
          </div>
        )}

        {visual.type === "storyboard" && (
          <div style={{ display: "flex", gap: 14, marginTop: 60 }}>
            {visual.cards.map((card, i) => (
              <div key={card} style={{ ...cardStyle, width: 170 }}>
                <div style={{ fontSize: 20, color: "#36a995" }}>SCENE {i + 1}</div>
                <div style={{ marginTop: 22, fontSize: 26, fontWeight: 700 }}>
                  {card}
                </div>
              </div>
            ))}
          </div>
        )}

        {visual.type === "voiceWaveform" && (
          <div style={{ ...cardStyle, textAlign: "center", fontSize: 34 }}>
            The narrator is speaking…
            <div style={{ display: "flex", gap: 9, justifyContent: "center", marginTop: 35 }}>
              {Array.from({ length: 22 }, (_, i) => (
                <div
                  key={i}
                  style={{
                    width: 12,
                    height: 25 + Math.abs(Math.sin((frame + i * 7) / 8)) * 100,
                    borderRadius: 8,
                    background: "#36a995",
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {"bars" in visual && (
          <div style={{ ...cardStyle, width: 700 }}>
            <div style={{ fontSize: 30, fontWeight: 700 }}>{visual.title}</div>
            <div style={{ display: "flex", alignItems: "end", gap: 24, height: 300, marginTop: 25 }}>
              {visual.bars.map((bar, i) => {
                const height = bar.value * 2 * interpolate(
                  frame - i * 8,
                  [0, 25],
                  [0, 1],
                  { extrapolateRight: "clamp" },
                );
                return (
                  <div key={bar.label} style={{ flex: 1, textAlign: "center" }}>
                    <div
                      style={{
                        height,
                        background: i === 4 ? "#f2a541" : "#36a995",
                        borderRadius: "12px 12px 0 0",
                      }}
                    />
                    <div style={{ marginTop: 8, fontSize: 18 }}>{bar.label}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 16, color: "#68777e", fontSize: 16 }}>
              {visual.dataNote}
            </div>
          </div>
        )}

        {visual.type === "videoAssembly" && (
          <div style={{ display: "flex", gap: 16, marginTop: 70 }}>
            {visual.cards.map((card, i) => (
              <div key={card} style={{ ...cardStyle, width: 165, textAlign: "center" }}>
                <div style={{ fontSize: 44 }}>{["📝", "🔊", "🎨", "🎬"][i]}</div>
                <div style={{ marginTop: 15, fontSize: 24 }}>{card}</div>
              </div>
            ))}
          </div>
        )}
      </div>



      
      <Audio src={staticFile(audioFile)} />
    </AbsoluteFill>
  );
};

const cardStyle: React.CSSProperties = {
  background: "white",
  borderRadius: 22,
  padding: 28,
  boxShadow: "0 8px 24px #24323a18",
};

const rowStyle: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 18,
  marginTop: 22,
  fontSize: 28,
};

const numberStyle: React.CSSProperties = {
  display: "grid",
  placeItems: "center",
  width: 42,
  height: 42,
  borderRadius: 21,
  background: "#36a995",
  color: "white",
  fontWeight: 700,
};