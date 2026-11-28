import type { RoofTypeId } from "@/lib/roof-design";

// Small side or front elevations, one per profile in lib/roof-design.ts. They
// are deliberately plain line drawings: the point is to show the shape of the
// roof and where the planes fall, not to be a surveyor's drawing.
type Drawing = {
  roof: string;
  walls?: string;
  extras?: string;
};

const DRAWINGS: Record<RoofTypeId, Drawing> = {
  // Triangle over a box.
  gable: {
    walls: "M12 35V21h40v14",
    roof: "M8 21 32 7l24 14",
  },
  // Trapezoid front, the short ridge is the hip.
  hip: {
    walls: "M12 35V23h40v12",
    roof: "M6 23 18 9h28l12 14",
  },
  // Steep lower face, shallow upper face, flat ridge.
  mansard: {
    walls: "M12 35V25h40v10",
    roof: "M7 25 13 11 24 8h16l11 3 6 14",
  },
  // One horizontal plane with a parapet at each end.
  flat: {
    walls: "M12 35V17h40v18",
    roof: "M7 17h50",
    extras: "M7 17v5 M57 17v5",
  },
  // A single plane falling one way.
  skillion: {
    walls: "M7 12v23 M57 23v12",
    roof: "M7 12 57 23",
  },
  // Two slopes per side, meeting at a point: a barn profile.
  gambrel: {
    walls: "M12 35V23h40v12",
    roof: "M7 23 15 11 32 4 49 11 57 23",
  },
  // Main gable with a dormer breaking the slope.
  dormer: {
    walls: "M12 35V22h40v13",
    roof: "M6 22 32 7l26 15",
    extras: "M21 19v-6h8v6 M20 13 25 9l5 4",
  },
  // Two planes falling to a central valley.
  butterfly: {
    walls: "M7 10v25 M57 10v25",
    roof: "M7 10 32 24 57 10",
    extras: "M32 24v11",
  },
  // Two gables with a valley between them.
  "m-shaped": {
    walls: "M8 35V24h48v11",
    roof: "M8 24 16 7 24 24 32 18 40 24 48 7 56 24",
  },
};

export default function RoofTypeDiagram({
  type,
  className = "",
}: {
  type: RoofTypeId;
  className?: string;
}) {
  const drawing = DRAWINGS[type];
  return (
    <svg
      viewBox="0 0 64 40"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M4 35h56" strokeWidth={1} opacity={0.3} />
      {drawing.walls ? <path d={drawing.walls} strokeWidth={1.2} opacity={0.55} /> : null}
      {drawing.extras ? <path d={drawing.extras} strokeWidth={1.2} opacity={0.55} /> : null}
      <path d={drawing.roof} strokeWidth={1.8} />
    </svg>
  );
}
