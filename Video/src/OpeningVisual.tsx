import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const colors = ["#39b99b", "#f2aa45", "#f2786b", "#7598d1", "#9b82c4"];

export const OpeningVisual: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const beat = Math.min(Math.floor(frame / (fps * 2)), 9);
  const localFrame = frame - beat * fps * 2;

  const entrance = spring({
    frame: localFrame,
    fps,
    config: { damping: 18, stiffness: 120 },
  });

  const opacity = Math.min(
    interpolate(localFrame, [0, 8], [0, 1], {
      extrapolateRight: "clamp",
    }),
    interpolate(localFrame, [52, 60], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );

  const rise = interpolate(entrance, [0, 1], [24, 0]);
  const barHeights = [85, 135, 185, 240, 295, 115];
  const steps = ["IDEA", "SCRIPT", "VOICE", "VISUALS", "DONE"];

  return (
    <svg
      width={790}
      height={390}
      viewBox="0 0 790 390"
      style={{ overflow: "visible" }}
    >
      <g opacity={opacity} transform={`translate(0 ${rise})`}>
        {beat === 0 && (
          <>
            <path
              d="M70 210 C180 90 270 300 390 190 S610 100 720 190"
              fill="none"
              stroke="#39b99b"
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray="1000"
              strokeDashoffset={interpolate(localFrame, [0, 48], [1000, 0], {
                extrapolateRight: "clamp",
              })}
            />
            <circle cx="112" cy="171" r="38" fill="#f2aa45" />
            <path
              d="M112 143 L120 163 L141 171 L120 179 L112 200 L104 179 L83 171 L104 163 Z"
              fill="white"
            />
            <text x="78" y="290" fontSize="27" fontWeight="700" fill="#24323a">
              ONE IDEA
            </text>
          </>
        )}

        {beat === 1 &&
          steps.map((label, i) => {
            const y = interpolate(localFrame - i * 5, [0, 15], [40, 0], {
              extrapolateRight: "clamp",
            });
            return (
              <g key={label} transform={`translate(${25 + i * 150} ${115 + y})`}>
                <rect width="130" height="150" rx="20" fill="white" />
                <circle cx="65" cy="48" r="25" fill={colors[i]} />
                <path
                  d={`M45 48h40 M65 28v40`}
                  stroke="white"
                  strokeWidth="6"
                  strokeLinecap="round"
                />
                <text
                  x="65"
                  y="112"
                  textAnchor="middle"
                  fontSize="17"
                  fontWeight="700"
                  fill="#24323a"
                >
                  {label}
                </text>
              </g>
            );
          })}

        {(beat === 2 || beat === 3 || beat === 4) && (
          <>
            <text x="65" y="55" fontSize="26" fontWeight="700" fill="#24323a">
              FIVE STEPS
            </text>
            <path d="M70 320 H700" stroke="#aab5b6" strokeWidth="3" />
            {barHeights.slice(0, beat === 4 ? 6 : 5).map((height, i) => {
              const progress = interpolate(localFrame - i * 5, [0, 24], [0, 1], {
                extrapolateRight: "clamp",
              });
              const extraPop =
                beat === 4 && i === 5
                  ? spring({
                      frame: localFrame - 10,
                      fps,
                      config: { damping: 10, stiffness: 180 },
                    })
                  : 1;
              const barHeight = height * progress * extraPop;
              return (
                <g key={i}>
                  <rect
                    x={85 + i * 100}
                    y={320 - barHeight}
                    width="62"
                    height={barHeight}
                    rx="12"
                    fill={i === 5 ? "#f2786b" : colors[i]}
                  />
                  {beat === 3 && (
                    <circle
                      cx={116 + i * 100}
                      cy={285 - barHeight}
                      r="21"
                      fill="#f2aa45"
                    />
                  )}
                  {beat === 4 && i === 5 && (
                    <text
                      x={116 + i * 100}
                      y={300 - barHeight}
                      textAnchor="middle"
                      fontSize="24"
                      fontWeight="700"
                      fill="white"
                    >
                      6?
                    </text>
                  )}
                </g>
              );
            })}
            {beat === 3 && (
              <text x="430" y="80" fontSize="22" fontWeight="700" fill="#68777e">
                CHECKED AGAIN…
              </text>
            )}
          </>
        )}

        {beat === 5 && (
          <>
            <circle cx="160" cy="205" r="78" fill="#f2aa45" opacity="0.9" />
            <circle cx="160" cy="205" r="48" fill="white" />
            <text x="160" y="225" textAnchor="middle" fontSize="58" fill="#24323a">
              ?
            </text>
            <path d="M260 205 H600" stroke="#39b99b" strokeWidth="8" />
            <circle cx="330" cy="205" r="25" fill="#7598d1" />
            <circle cx="450" cy="205" r="25" fill="#f2786b" />
            <circle cx="570" cy="205" r="25" fill="#9b82c4" />
            <text x="270" y="285" fontSize="24" fontWeight="700" fill="#24323a">
              WAIT… SIX?
            </text>
          </>
        )}

        {beat === 6 && (
          <>
            <path
              d="M80 210 C210 80 320 320 430 190 S600 95 710 190"
              fill="none"
              stroke="#7598d1"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {[100, 250, 400, 550, 700].map((x, i) => (
              <circle key={i} cx={x} cy={190 + (i % 2 ? 55 : 0)} r="20" fill={colors[i]} />
            ))}
            <circle
              cx={interpolate(localFrame, [0, 58], [100, 700], {
                extrapolateRight: "clamp",
              })}
              cy="190"
              r="13"
              fill="#f2aa45"
            />
          </>
        )}

        {beat === 7 &&
          steps.slice(0, 4).map((label, i) => (
            <g key={label} transform={`translate(${35 + i * 185} 110)`}>
              <rect width="160" height="180" rx="14" fill="white" />
              <rect x="14" y="14" width="132" height="95" rx="8" fill={colors[i]} />
              <circle cx={80 + (i % 2 ? 16 : -12)} cy="62" r="24" fill="#fff4d6" />
              <path d="M22 132 H138 M22 152 H112" stroke="#aab5b6" strokeWidth="7" strokeLinecap="round" />
              <text x="80" y="173" textAnchor="middle" fontSize="14" fontWeight="700" fill="#24323a">
                {label}
              </text>
            </g>
          ))}

        {(beat === 8 || beat === 9) && (
          <>
            <rect x="140" y="50" width="510" height="290" rx="28" fill="#24323a" />
            <rect x="158" y="68" width="474" height="250" rx="16" fill="#fff9ed" />
            <circle cx="395" cy="190" r="72" fill="#39b99b" />
            <path d="M380 150 L450 190 L380 230 Z" fill="white" />
            {beat === 9 && (
              <text
                x="395"
                y="375"
                textAnchor="middle"
                fontSize="29"
                fontWeight="700"
                fill="#24323a"
              >
                IDEA → VIDEO
              </text>
            )}
          </>
        )}
      </g>
    </svg>
  );
};