import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Composition,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame, 
  Audio
} from "remotion";

import videoData from "./video-data.json";

import {
  useAudioData,
  visualizeAudioWaveform,
} from "@remotion/media-utils";

type Props = {};

const calculateMetadata: CalculateMetadataFunction<Props> = () => ({});



export const MyComposition = () => (
  <Composition
    id="MyComp"
    component={MyComponent}
    durationInFrames={360}
    fps={30}
    width={1280}
    height={720}
    calculateMetadata={calculateMetadata}
  />
);

export const MyComponent: React.FC<Props> = () => {
  const frame = useCurrentFrame();
  const audioData = useAudioData(staticFile("narration.wav"));
  const waveform = audioData
    ? visualizeAudioWaveform({
        audioData,
        frame,
        fps: 30,
        numberOfSamples: 16,
        windowInSeconds: 0.12,
      })
    : [];

  const mouthActivity =
    waveform.reduce((total, value) => total + Math.abs(value), 0) /
    Math.max(waveform.length, 1);
  const mouthOpen = mouthActivity > 0.04;
  const sadMouth = videoData.emotion === "sad";

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#f5f4ef",
        fontFamily: "Arial, sans-serif",
        color: "#24323a",
      }}
    >
      <div style={{ position: "absolute", top: 42, left: 65 }}>
        <div style={{ fontSize: 38, fontWeight: 700 }}>
          {videoData.title}
        </div>
        <div style={{ marginTop: 10, fontSize: 19, color: "#68777e" }}>
          Five steps. Several opportunities to overthink them.
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 55,
          top: 190,
          width: 800,
          height: 390,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 15,
            right: 25,
            bottom: 50,
            borderTop: "2px solid #aab5b6",
          }}
        />

        {videoData.bars.map((stage, index) => {
          const progress = interpolate(
            frame - index * 8,
            [0, 28],
            [0, 1],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          );
          const barHeight = stage.value * 2.5 * progress;

          return (
            <div key={stage.label}>
              <div
                style={{
                  position: "absolute",
                  left: 28 + index * 150,
                  bottom: 50,
                  width: 96,
                  height: barHeight,
                  borderRadius: "12px 12px 0 0",
                  backgroundColor: index === 4 ? "#f2a541" : "#36a995",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 28 + index * 150,
                  bottom: 58 + barHeight,
                  width: 96,
                  textAlign: "center",
                  fontSize: 20,
                  fontWeight: 700,
                }}
              >
                {stage.value}
              </div>
              <div
                style={{
                  position: "absolute",
                  left: 18 + index * 150,
                  bottom: 8,
                  width: 116,
                  textAlign: "center",
                  fontSize: 17,
                }}
              >
                {stage.label}
              </div>
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          right: 55,
          top: 125,
          width: 275,
          padding: "18px 20px",
          borderRadius: 18,
          backgroundColor: "white",
          boxShadow: "0 4px 18px #24323a22",
          fontSize: 18,
          lineHeight: 1.35,
        }}
      >
        “I can finish this fast.
        <br />
        After I check one thing…”
      </div>

      

	<Audio src={staticFile("narration.wav")} />
    </AbsoluteFill>
  );
};