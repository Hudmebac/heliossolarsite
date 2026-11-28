// Side view of the roof at the selected pitch. The shape changes as the pitch
// slider moves, and a dashed 35 degree line stays on screen for comparison.

import { pitchFactor } from "@/lib/energy";

const EAVE_X = 56;
const EAVE_Y = 84;
const GROUND_Y = 100;
const RAFTER = 86;
const ARC = 24;

function point(degrees: number, length: number) {
  const radians = (degrees * Math.PI) / 180;
  return {
    x: EAVE_X + length * Math.cos(radians),
    y: EAVE_Y - length * Math.sin(radians),
  };
}

export default function PitchDiagram({ pitch }: { pitch: number }) {
  const ridge = point(pitch, RAFTER);
  const reference = point(35, RAFTER);
  const arcStart = point(0, ARC);
  const arcEnd = point(pitch, ARC);
  const arcLabel = point(pitch / 2, ARC + 12);
  const nearReference = Math.abs(pitch - 35) < 2;

  return (
    <figure className="mt-3">
      <svg
        viewBox="0 0 260 120"
        role="img"
        aria-label={`Side view of a roof at ${pitch} degrees${
          nearReference ? ", the model's best pitch" : ", against a dashed 35 degree line"
        }.`}
        className="h-auto w-full"
      >
        <g className="text-helios-dark/25">
          <line
            x1="20"
            y1={GROUND_Y}
            x2="240"
            y2={GROUND_Y}
            stroke="currentColor"
            strokeWidth="1"
          />
        </g>

        <g className="text-helios-dark/5">
          <path
            d={`M ${EAVE_X} ${EAVE_Y} L ${ridge.x} ${ridge.y} L ${ridge.x} ${GROUND_Y} L ${EAVE_X} ${GROUND_Y} Z`}
            fill="currentColor"
          />
        </g>
        <g className="text-helios-dark/30">
          <line
            x1={EAVE_X}
            y1={EAVE_Y}
            x2={EAVE_X}
            y2={GROUND_Y}
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <line
            x1={ridge.x}
            y1={ridge.y}
            x2={ridge.x}
            y2={GROUND_Y}
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
        </g>

        {!nearReference && (
          <g className="text-helios-dark/30">
            <line
              x1={EAVE_X}
              y1={EAVE_Y}
              x2={reference.x}
              y2={reference.y}
              stroke="currentColor"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
            <text
              x={reference.x + 6}
              y={reference.y - 4}
              fontSize="9"
              fill="currentColor"
              className="text-helios-dark/50"
            >
              35°
            </text>
          </g>
        )}

        <g className="text-helios-dark/15">
          <line
            x1={EAVE_X}
            y1={EAVE_Y}
            x2={ridge.x}
            y2={ridge.y}
            stroke="currentColor"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </g>
        <g className="text-helios-gold">
          <line
            x1={EAVE_X}
            y1={EAVE_Y}
            x2={ridge.x}
            y2={ridge.y}
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {pitch >= 3 && (
          <g className="text-helios-dark/40">
            <path
              d={`M ${arcStart.x} ${arcStart.y} A ${ARC} ${ARC} 0 0 0 ${arcEnd.x} ${arcEnd.y}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
            />
            <text
              x={arcLabel.x}
              y={arcLabel.y}
              fontSize="10"
              textAnchor="middle"
              fill="currentColor"
              className="text-helios-dark/70"
            >
              {pitch}°
            </text>
          </g>
        )}
      </svg>

      <figcaption className="mt-1.5 text-xs leading-relaxed text-helios-dark/60">
        Side view. The gold line is the array; the dashed line is 35°.
        {nearReference
          ? " This roof is at the model's best pitch."
          : ` At ${pitch}°, the model gives about ${Math.round(pitchFactor(pitch) * 100)}% of the 35° yield.`}
      </figcaption>
    </figure>
  );
}
