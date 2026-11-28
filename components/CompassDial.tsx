// A compass the user can tap. The eight points set the bearing; the slider
// beside it handles anything between them. Degrees are clockwise from north.

const POINTS = [
  { label: "N", name: "North", degrees: 0 },
  { label: "NE", name: "North-east", degrees: 45 },
  { label: "E", name: "East", degrees: 90 },
  { label: "SE", name: "South-east", degrees: 135 },
  { label: "S", name: "South", degrees: 180 },
  { label: "SW", name: "South-west", degrees: 225 },
  { label: "W", name: "West", degrees: 270 },
  { label: "NW", name: "North-west", degrees: 315 },
];

const DIAL = 176;
const CENTRE = DIAL / 2;
const BUTTON_RADIUS_PCT = 34;

export default function CompassDial({
  azimuth,
  onChange,
}: {
  azimuth: number;
  onChange: (degrees: number) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Compass direction"
      className="relative mx-auto mt-3 h-[176px] w-[176px]"
    >
      <svg
        viewBox={`0 0 ${DIAL} ${DIAL}`}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full text-helios-dark/25"
      >
        <circle cx={CENTRE} cy={CENTRE} r="48" fill="none" stroke="currentColor" strokeWidth="1" />
        {Array.from({ length: 24 }, (_, index) => (
          <line
            key={index}
            x1={CENTRE}
            y1={CENTRE - 48}
            x2={CENTRE}
            y2={CENTRE - (index % 3 === 0 ? 42 : 45)}
            stroke="currentColor"
            strokeWidth={index % 3 === 0 ? 1.4 : 0.8}
            transform={`rotate(${index * 15} ${CENTRE} ${CENTRE})`}
          />
        ))}
        <g transform={`rotate(${azimuth} ${CENTRE} ${CENTRE})`}>
          <path
            d={`M ${CENTRE} ${CENTRE - 38} L ${CENTRE - 6} ${CENTRE} L ${CENTRE + 6} ${CENTRE} Z`}
            className="text-helios-gold"
            fill="currentColor"
          />
          <path
            d={`M ${CENTRE} ${CENTRE + 30} L ${CENTRE - 5} ${CENTRE} L ${CENTRE + 5} ${CENTRE} Z`}
            className="text-helios-dark/15"
            fill="currentColor"
          />
        </g>
        <circle cx={CENTRE} cy={CENTRE} r="3" className="text-helios-dark" fill="currentColor" />
      </svg>

      {POINTS.map((point) => {
        const radians = (point.degrees * Math.PI) / 180;
        const left = 50 + BUTTON_RADIUS_PCT * Math.sin(radians);
        const top = 50 - BUTTON_RADIUS_PCT * Math.cos(radians);
        const active = azimuth === point.degrees;
        return (
          <button
            key={point.label}
            type="button"
            onClick={() => onChange(point.degrees)}
            aria-pressed={active}
            aria-label={point.name}
            style={{ left: `${left}%`, top: `${top}%` }}
            className={`absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-[10px] font-medium transition ${
              active
                ? "border-helios-dark bg-helios-dark text-helios-slate"
                : "border-helios-dark/20 bg-helios-surface text-helios-dark/75 hover:border-helios-gold"
            }`}
          >
            {point.label}
          </button>
        );
      })}
    </div>
  );
}
