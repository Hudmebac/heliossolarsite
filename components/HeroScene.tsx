// The hero's background: one day in a loop, drawn as SVG and animated in CSS.
//
// There is no image request and no script, so nothing here can hold up the copy
// above it. The cycle is the site's own story: the sun climbs, the panels are
// fitted to the roof, the outline of the home sharpens as the day brightens,
// then dusk brings a moon and the outline goes from bold to a quiet orange
// overnight before the next morning builds it again.

// The roof is drawn as a front face in slight perspective: the ridge is shorter
// than the eaves, so the panels sit on a surface rather than floating in an
// elevation. u runs across the roof, v from the eave (0) to the ridge (1).
const ROOF = {
  eaveLeft: 336,
  eaveRight: 584,
  ridgeLeft: 415,
  ridgeRight: 505,
  eaveY: 344,
  ridgeY: 232,
};

function roofPoint(u: number, v: number): [number, number] {
  const left = ROOF.eaveLeft + (ROOF.ridgeLeft - ROOF.eaveLeft) * v;
  const right = ROOF.eaveRight + (ROOF.ridgeRight - ROOF.eaveRight) * v;
  return [left + (right - left) * u, ROOF.eaveY + (ROOF.ridgeY - ROOF.eaveY) * v];
}

const PANEL_COLUMNS = [0.06, 0.285, 0.51, 0.735];
const PANEL_ROWS: [number, number][] = [
  [0.13, 0.5],
  [0.55, 0.92],
];

// Eight modules, four across and two down, covering the roof from eave to ridge.
const PANELS = PANEL_ROWS.flatMap(([v0, v1]) =>
  PANEL_COLUMNS.map((u0) => {
    const u1 = u0 + 0.205;
    return [roofPoint(u0, v0), roofPoint(u1, v0), roofPoint(u1, v1), roofPoint(u0, v1)]
      .map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .join(" ");
  }),
);

const WIRE = [
  "M352 470 L352 344",
  "M568 344 L568 470",
  "M352 470 L568 470",
  // The roof edge, ridge included, so the ridge is not stroked twice.
  "M336 344 L415 232 L505 232 L584 344",
];

export default function HeroScene({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="140 0 520 620"
      preserveAspectRatio="xMidYMax slice"
      className={className}
      role="presentation"
      focusable="false"
    >
      <defs>
        <linearGradient id="hero-sky-day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BFDCF2" />
          <stop offset="52%" stopColor="#E6F0F7" />
          <stop offset="100%" stopColor="#FAF3E2" />
        </linearGradient>
        <linearGradient id="hero-sky-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7C6FA8" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#E08A5F" stopOpacity="0.75" />
          <stop offset="100%" stopColor="#F7C978" stopOpacity="0.95" />
        </linearGradient>
        <radialGradient id="hero-sun-glow">
          <stop offset="0%" stopColor="#FBD37A" stopOpacity="0.85" />
          <stop offset="60%" stopColor="#FBD37A" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FBD37A" stopOpacity="0" />
        </radialGradient>
        <mask id="hero-moon-cut">
          <rect x="140" y="0" width="520" height="620" fill="#000" />
          <circle cx="424" cy="188" r="25" fill="#fff" />
          <circle cx="438" cy="179" r="22" fill="#000" />
        </mask>
      </defs>

      {/* Night sky is the base; daylight and the warm horizon are laid over it. */}
      <rect width="800" height="620" fill="#1D2A43" />
      <rect width="800" height="620" fill="url(#hero-sky-day)" className="hero-sky-day" />
      <rect width="800" height="620" fill="url(#hero-sky-dusk)" className="hero-sky-dusk" />

      <g className="hero-stars" fill="#F4F1E4">
        <circle cx="236" cy="150" r="1.8" />
        <circle cx="284" cy="106" r="1.4" />
        <circle cx="330" cy="168" r="1.6" />
        <circle cx="380" cy="120" r="1.3" />
        <circle cx="522" cy="150" r="1.7" />
        <circle cx="566" cy="104" r="1.4" />
        <circle cx="602" cy="176" r="1.6" />
        <circle cx="470" cy="92" r="1.3" />
      </g>

      <g className="hero-moon">
        <rect x="140" y="0" width="520" height="620" fill="#F6EFD8" mask="url(#hero-moon-cut)" />
      </g>

      <g className="hero-sun">
        <circle cx="200" cy="470" r="86" fill="url(#hero-sun-glow)" />
        <circle cx="200" cy="470" r="27" fill="#F9C765" />
      </g>

      {/* Ground: a shallow rise, so the house sits in a landscape. */}
      <path d="M140 474 Q 300 462 430 470 T 660 466 L660 620 L140 620 Z" fill="#D9E3D0" />
      <path d="M140 474 Q 300 462 430 470 T 660 466" fill="none" stroke="#BCC9AE" strokeWidth="2" />
      <ellipse cx="460" cy="474" rx="138" ry="9" fill="#1B2740" opacity="0.12" />

      {/* Chimney sits behind the roof face. */}
      <rect x="522" y="196" width="26" height="62" fill="#8C7159" stroke="#3F382F" strokeWidth="2" />
      <rect x="518" y="190" width="34" height="8" fill="#6E5945" stroke="#3F382F" strokeWidth="2" />

      {/* Walls, eaves, roof face. */}
      <rect x="352" y="344" width="216" height="126" fill="#F8F0E2" stroke="#3F382F" strokeWidth="2" />
      <polygon
        points="330,350 408,222 512,222 590,350"
        fill="#5E4C3C"
        stroke="#3F382F"
        strokeWidth="2"
      />
      <polygon
        points="336,344 415,232 505,232 584,344"
        fill="#7C6651"
        stroke="#3F382F"
        strokeWidth="2"
      />

      {/* The array, laid on that face. */}
      <g className="hero-panels">
        {PANELS.map((points, index) => (
          <polygon
            key={index}
            points={points}
            fill="#16233A"
            stroke="#A9B9C8"
            strokeWidth="1.2"
          />
        ))}
      </g>

      {/* Windows and door. */}
      <g stroke="#3F382F" strokeWidth="2">
        <rect x="372" y="372" width="44" height="40" fill="#CFE1EA" />
        <path d="M394 372 L394 412 M372 392 L416 392" strokeWidth="1.4" />
        <rect x="504" y="372" width="44" height="40" fill="#CFE1EA" />
        <path d="M526 372 L526 412 M504 392 L548 392" strokeWidth="1.4" />
        <rect x="440" y="392" width="40" height="78" fill="#4B3B2C" />
        <path d="M444 398 L476 398 L476 464 L444 464 Z" fill="none" strokeWidth="1.2" />
      </g>
      <circle cx="472" cy="432" r="2.4" fill="#D4AF37" />
      <rect x="430" y="470" width="60" height="7" fill="#CFC6B6" stroke="#3F382F" strokeWidth="2" />

      {/* A path and two shrubs keep the house from looking cut out. */}
      <polygon points="452,477 488,477 496,538 444,538" fill="#E9E3D5" />
      <circle cx="330" cy="462" r="15" fill="#B4C79C" stroke="#8FA37C" strokeWidth="2" />
      <circle cx="606" cy="460" r="18" fill="#B4C79C" stroke="#8FA37C" strokeWidth="2" />

      {/* Dusk and night veil. The wireframe is drawn above it so it stays lit. */}
      <rect width="800" height="620" fill="#0F1A2E" className="hero-veil" />

      <g
        className="hero-wire"
        fill="none"
        stroke="#E8A33D"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {WIRE.map((d) => (
          <path key={d} d={d} />
        ))}
        <rect x="372" y="372" width="44" height="40" />
        <rect x="504" y="372" width="44" height="40" />
        <rect x="440" y="392" width="40" height="78" />
      </g>
    </svg>
  );
}
