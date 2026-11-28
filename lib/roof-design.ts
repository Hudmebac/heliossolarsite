// Roof and panel design model.
//
// Everything here is arithmetic on values the user supplies plus constants
// stated below and shown in the UI. Nothing is a market claim: the specific
// yield and the unit rates are labelled assumptions, not published findings.
//
// Geometry note: a roof drawn on a map is small enough that a local
// equirectangular projection is accurate to centimetres, so panels can be laid
// out as a true rectangle grid in metres and projected back to lat/lng.

import { ENERGY, modelSystem, roundKwh } from "./energy";

export type LatLng = { lat: number; lng: number };
export type XY = { x: number; y: number };
export type Orientation = "portrait" | "landscape";

export type RoofTypeId =
  | "gable"
  | "hip"
  | "mansard"
  | "flat"
  | "skillion"
  | "gambrel"
  | "dormer"
  | "butterfly"
  | "m-shaped";

export type RoofProfile = {
  id: RoofTypeId;
  label: string;
  pitch: number;
  usable: number;
  suitability: "Excellent" | "Good" | "Moderate" | "Limited";
  description: string;
  note: string;
};

export const ROOF_PROFILES: RoofProfile[] = [
  {
    id: "gable",
    label: "Gable",
    pitch: 35,
    usable: 0.85,
    suitability: "Excellent",
    description: "Classic triangular roof with two pitched planes meeting at a ridge.",
    note: "A south-facing gable gives the largest uninterrupted plane: simple, rectangular layouts and the least waste at the edges.",
  },
  {
    id: "hip",
    label: "Hip",
    pitch: 30,
    usable: 0.62,
    suitability: "Good",
    description: "Four sloping planes with no gable ends.",
    note: "The two hip ends cut into the south plane, so expect a smaller rectangle and more cut panels at the corners.",
  },
  {
    id: "mansard",
    label: "Mansard",
    pitch: 55,
    usable: 0.5,
    suitability: "Moderate",
    description: "A steep lower face with a shallower upper face behind it.",
    note: "The steep face catches less midday sun and is harder to access. The break in slope limits the usable rectangle.",
  },
  {
    id: "flat",
    label: "Flat",
    pitch: 10,
    usable: 0.8,
    suitability: "Good",
    description: "A single near-horizontal plane, usually with a parapet.",
    note: "Tilted frames give the best yield. Keep the array clear of parapet shadow and anything already mounted on the roof.",
  },
  {
    id: "skillion",
    label: "Skillion",
    pitch: 20,
    usable: 0.85,
    suitability: "Excellent",
    description: "A single plane sloping one way, common on extensions and modern builds.",
    note: "One clean plane and no ridge means a full rectangle. Check which way it actually falls before assuming south.",
  },
  {
    id: "gambrel",
    label: "Gambrel",
    pitch: 45,
    usable: 0.65,
    suitability: "Moderate",
    description: "Two slopes per side: steep below, shallow above.",
    note: "The lower face is steep enough to lose winter yield. Panels on the upper face sit flatter but are harder to reach.",
  },
  {
    id: "dormer",
    label: "Dormer",
    pitch: 35,
    usable: 0.55,
    suitability: "Moderate",
    description: "A main slope broken by roof windows or a projecting dormer.",
    note: "Dormers cast hard shadows that cannot be designed around panel by panel. Leave a clear margin around each one.",
  },
  {
    id: "butterfly",
    label: "Butterfly",
    pitch: 15,
    usable: 0.6,
    suitability: "Limited",
    description: "Two planes falling towards a central valley.",
    note: "The valley collects debris and water. Keep the array out of the centre and off the shallowest part.",
  },
  {
    id: "m-shaped",
    label: "M-Shaped",
    pitch: 35,
    usable: 0.68,
    suitability: "Good",
    description: "Two gables meeting in a central valley.",
    note: "Treat it as two separate rectangles, one per gable. The valley shadow means each array needs its own setback.",
  },
];

export const PANEL_WATTAGES = [400, 430, 450, 500] as const;
export type PanelWattage = (typeof PANEL_WATTAGES)[number];

// Module size in metres (width x height in portrait) per power class.
export const PANEL_SIZE: Record<PanelWattage, { width: number; height: number }> = {
  400: { width: 1.134, height: 1.722 },
  430: { width: 1.134, height: 1.762 },
  450: { width: 1.134, height: 1.862 },
  500: { width: 1.134, height: 1.953 },
};

// Exported so the evidence panel describes the margins the layout code actually
// uses, rather than a copy of them.
export const PANEL_GAP = 0.03; // metres between modules, for clamps and expansion
export const EDGE_MARGIN = 0.4; // metres kept clear of the drawn outline

export type Layout = {
  areaM2: number;
  fitted: number;
  panels: LatLng[][];
};

// Most grid offsets tried along each axis. A placement only changes when a
// module edge crosses a corner of the outline, so the offsets worth testing are
// the ones that put a module edge on a vertex. The cap keeps a layout on a
// many-cornered outline under a millisecond.
const MAX_GRID_OFFSETS = 8;

// Offsets, in metres from the edge margin, worth testing. Zero is the pack that
// starts flush with the margin, which is the tightest fit along a straight edge.
// The rest line a module edge up with a vertex, which is where an irregular
// outline gains or loses a row or column. Deduplicated, and thinned if many.
function gridOffsets(coordinates: number[], min: number, pitch: number): number[] {
  const offsets: number[] = [0];
  for (const coordinate of coordinates) {
    const offset = (((coordinate - min) % pitch) + pitch) % pitch;
    if (!offsets.some((existing) => Math.abs(existing - offset) < 1e-6)) offsets.push(offset);
  }
  offsets.sort((a, b) => a - b);
  if (offsets.length <= MAX_GRID_OFFSETS) return offsets;
  const step = offsets.length / MAX_GRID_OFFSETS;
  return Array.from(
    { length: MAX_GRID_OFFSETS },
    (_, index) => offsets[Math.floor(index * step)],
  );
}

const M_PER_DEG_LAT = 110574;
const metresPerDegLng = (lat: number) => 111320 * Math.cos((lat * Math.PI) / 180);

function centroid(ring: LatLng[]): LatLng {
  const lat = ring.reduce((sum, p) => sum + p.lat, 0) / ring.length;
  const lng = ring.reduce((sum, p) => sum + p.lng, 0) / ring.length;
  return { lat, lng };
}

function toLocal(point: LatLng, origin: LatLng): XY {
  return {
    x: (point.lng - origin.lng) * metresPerDegLng(origin.lat),
    y: (point.lat - origin.lat) * M_PER_DEG_LAT,
  };
}

function toLatLng(point: XY, origin: LatLng): LatLng {
  return {
    lat: origin.lat + point.y / M_PER_DEG_LAT,
    lng: origin.lng + point.x / metresPerDegLng(origin.lat),
  };
}

function rotate(point: XY, degrees: number): XY {
  const rad = (degrees * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return { x: point.x * cos - point.y * sin, y: point.x * sin + point.y * cos };
}

function isInside(point: XY, ring: XY[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    const straddles = a.y > point.y !== b.y > point.y;
    if (straddles && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

// Straight-line distance in metres on the local plane. Good to centimetres at
// roof scale, and used for the edge lengths shown beside each corner.
export function distanceMetres(a: LatLng, b: LatLng): number {
  const meanLat = (((a.lat + b.lat) / 2) * Math.PI) / 180;
  const dx = (b.lng - a.lng) * 111320 * Math.cos(meanLat);
  const dy = (b.lat - a.lat) * 110574;
  return Math.hypot(dx, dy);
}

export function polygonArea(ring: LatLng[]): number {
  if (ring.length < 3) return 0;
  const origin = centroid(ring);
  const local = ring.map((p) => toLocal(p, origin));
  let sum = 0;
  for (let i = 0, j = local.length - 1; i < local.length; j = i++) {
    sum += local[j].x * local[i].y - local[i].x * local[j].y;
  }
  return Math.abs(sum) / 2;
}

export function panelBox(wattage: PanelWattage, orientation: Orientation): { width: number; height: number } {
  const size = PANEL_SIZE[wattage];
  return orientation === "portrait"
    ? { width: size.width, height: size.height }
    : { width: size.height, height: size.width };
}

// A typed area has no shape, so it is modelled as a square of that area. It
// goes through the same placement maths as a drawn roof, which keeps the two
// paths consistent instead of letting the typed figure ignore edge margins.
export function squareRing(areaM2: number): LatLng[] {
  const side = Math.sqrt(Math.max(0, areaM2));
  const lat = 51.5;
  const lng = -0.12;
  const halfLat = side / 2 / M_PER_DEG_LAT;
  const halfLng = side / 2 / metresPerDegLng(lat);
  return [
    { lat: lat - halfLat, lng: lng - halfLng },
    { lat: lat - halfLat, lng: lng + halfLng },
    { lat: lat + halfLat, lng: lng + halfLng },
    { lat: lat + halfLat, lng: lng - halfLng },
  ];
}

// ---------- a roof the user sizes by hand ----------

// A made-up roof is a rectangle the user measures, not a polygon in the world,
// so the layout can be done in metres and drawn as a plan. It uses the same
// module size, gap and edge margin as the mapped design, so the two agree on
// what fits.

export type PlanCell = { x: number; y: number; width: number; height: number };

export type PlanLayout = {
  widthM: number;
  depthM: number;
  usableWidthM: number;
  usableDepthM: number;
  panelWidthM: number;
  panelDepthM: number;
  marginM: number;
  gapM: number;
  cols: number;
  rows: number;
  fitted: number;
  cells: PlanCell[];
};

export function rectangleLayout(input: {
  widthM: number;
  depthM: number;
  wattage: PanelWattage;
  orientation: Orientation;
}): PlanLayout {
  const widthM = Math.max(0, Math.min(40, input.widthM));
  const depthM = Math.max(0, Math.min(40, input.depthM));
  const { width: panelWidthM, height: panelDepthM } = panelBox(input.wattage, input.orientation);

  const usableWidthM = Math.max(0, widthM - EDGE_MARGIN * 2);
  const usableDepthM = Math.max(0, depthM - EDGE_MARGIN * 2);

  const cols = usableWidthM >= panelWidthM ? Math.floor((usableWidthM + PANEL_GAP) / (panelWidthM + PANEL_GAP)) : 0;
  const rows = usableDepthM >= panelDepthM ? Math.floor((usableDepthM + PANEL_GAP) / (panelDepthM + PANEL_GAP)) : 0;

  // Centre the grid on the plane instead of leaving all the waste at one edge.
  const gridWidth = cols * panelWidthM + Math.max(0, cols - 1) * PANEL_GAP;
  const gridDepth = rows * panelDepthM + Math.max(0, rows - 1) * PANEL_GAP;
  const originX = (widthM - gridWidth) / 2;
  const originY = (depthM - gridDepth) / 2;

  const cells: PlanCell[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      cells.push({
        x: originX + col * (panelWidthM + PANEL_GAP),
        y: originY + row * (panelDepthM + PANEL_GAP),
        width: panelWidthM,
        height: panelDepthM,
      });
    }
  }

  return {
    widthM,
    depthM,
    usableWidthM,
    usableDepthM,
    panelWidthM,
    panelDepthM,
    marginM: EDGE_MARGIN,
    gapM: PANEL_GAP,
    cols,
    rows,
    fitted: cols * rows,
    cells,
  };
}

export function placePanels(
  ring: LatLng[],
  options: {
    orientation: Orientation;
    azimuth: number;
    wattage: PanelWattage;
    usable: number;
    // Extra rotation of the panel grid on the plane, in degrees. It changes how
    // the array is laid out, not which way it faces, so yield is unaffected.
    rotation?: number;
  },
): Layout {
  const areaM2 = polygonArea(ring);
  if (ring.length < 3) return { areaM2, fitted: 0, panels: [] };

  // Bearings run clockwise from north; the rotation helper is the mathematical
  // convention, which runs the other way. Negating here is what keeps the grid
  // parallel to the roof edge instead of mirroring it about 45 degrees.
  const gridAngle = -(options.azimuth + (options.rotation ?? 0));
  const origin = centroid(ring);
  const alongRoof = ring.map((p) => rotate(toLocal(p, origin), -gridAngle));

  const { width, height } = panelBox(options.wattage, options.orientation);
  const xs = alongRoof.map((p) => p.x);
  const ys = alongRoof.map((p) => p.y);
  const minX = Math.min(...xs) + EDGE_MARGIN;
  const maxX = Math.max(...xs) - EDGE_MARGIN;
  const minY = Math.min(...ys) + EDGE_MARGIN;
  const maxY = Math.max(...ys) - EDGE_MARGIN;

  // Shift the grid origin along both axes and keep the densest result. An
  // irregular roof often gains a row or column depending on where the grid
  // starts, and this fills it without turning panels away from the walls. The
  // offsets come from the vertices, which is where a row or column is won.
  const pitchX = width + PANEL_GAP;
  const pitchY = height + PANEL_GAP;
  const offsetsX = gridOffsets(
    alongRoof.map((point) => point.x),
    minX,
    pitchX,
  );
  const offsetsY = gridOffsets(
    alongRoof.map((point) => point.y),
    minY,
    pitchY,
  );

  let cells: XY[][] = [];
  for (const offsetY of offsetsY) {
    for (const offsetX of offsetsX) {
      const attempt: XY[][] = [];
      for (let y = minY + offsetY; y + height <= maxY; y += pitchY) {
        for (let x = minX + offsetX; x + width <= maxX; x += pitchX) {
          const corners: XY[] = [
            { x, y },
            { x: x + width, y },
            { x: x + width, y: y + height },
            { x, y: y + height },
          ];
          if (corners.every((corner) => isInside(corner, alongRoof))) attempt.push(corners);
        }
      }
      if (attempt.length > cells.length) cells = attempt;
    }
  }

  const fitted = Math.max(0, Math.floor(cells.length * options.usable));
  const panels = cells
    .slice(0, fitted)
    .map((cell) => cell.map((corner) => toLatLng(rotate(corner, gridAngle), origin)));

  return { areaM2, fitted, panels };
}

// Ray casting on lat/lng. Used only to keep an array inside the building, so the
// small planar error over a roof-sized polygon does not matter here.
export function isPointInRing(point: LatLng, ring: LatLng[]): boolean {
  if (ring.length < 3) return false;
  return insideLatLng(point, ring);
}

function insideLatLng(point: LatLng, ring: LatLng[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i];
    const b = ring[j];
    if (
      a.lat > point.lat !== b.lat > point.lat &&
      point.lng < ((b.lng - a.lng) * (point.lat - a.lat)) / (b.lat - a.lat) + a.lng
    ) {
      inside = !inside;
    }
  }
  return inside;
}

// A drawn panel area must not push modules past the building outline, so when a
// roof and a separate area both exist the array is clipped to the roof.
export function placePanelsInRoof(
  zone: LatLng[],
  roof: LatLng[],
  options: Parameters<typeof placePanels>[1],
): Layout {
  const placed = placePanels(zone, options);
  if (roof.length < 3) return placed;
  const panels = placed.panels.filter((panel) => insideLatLng(centroid(panel), roof));
  return { ...placed, panels, fitted: panels.length };
}

// A small turn of the grid often squeezes an extra column into an awkward edge,
// so sweep the range instead of making the user hunt for the angle by hand.
// `aroundRotation` keeps the search to a few degrees either side of the roof's
// own edge, so the result stays parallel to the walls instead of finding a
// diagonal grid that only works as an artefact of the bounding box.
export function bestPanelRotation(
  zone: LatLng[],
  roof: LatLng[],
  options: Omit<Parameters<typeof placePanels>[1], "rotation">,
  aroundRotation?: number | null,
): { rotation: number; fitted: number } {
  const centre =
    aroundRotation == null ? 0 : Math.max(-45, Math.min(45, Math.round(aroundRotation)));
  const from = aroundRotation == null ? -45 : Math.max(-45, centre - 12);
  const to = aroundRotation == null ? 45 : Math.min(45, centre + 12);

  let best = {
    rotation: centre,
    fitted: placePanelsInRoof(zone, roof, { ...options, rotation: centre }).fitted,
  };

  for (let rotation = from; rotation <= to; rotation += 1) {
    if (rotation === centre) continue;
    const fitted = placePanelsInRoof(zone, roof, { ...options, rotation }).fitted;
    if (fitted > best.fitted) best = { rotation, fitted };
  }

  return best;
}

// Compass bearing of the longest outline edge, which is usually the ridge or the
// long wall. Used so a panel grid can run parallel to a roof that sits at an
// awkward angle in the imagery.
export function roofEdgeBearing(ring: LatLng[]): number | null {
  if (ring.length < 3) return null;

  let longest = 0;
  let bearing = 0;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    const dx = (b.lng - a.lng) * metresPerDegLng(a.lat);
    const dy = (b.lat - a.lat) * M_PER_DEG_LAT;
    const length = Math.hypot(dx, dy);
    if (length > longest) {
      longest = length;
      bearing = (Math.atan2(dx, dy) * 180) / Math.PI;
    }
  }

  if (longest < 2) return null;
  return ((bearing % 360) + 360) % 360;
}

// Rotation to apply so the grid runs parallel to that edge. A rectangular grid
// repeats every 90 degrees, so the answer is folded into -45 to 45.
export function roofEdgeRotation(ring: LatLng[], azimuth: number): number | null {
  const bearing = roofEdgeBearing(ring);
  if (bearing === null) return null;
  const folded = (((bearing - azimuth) % 90) + 90) % 90;
  return Math.round(folded > 45 ? folded - 90 : folded);
}

// One module painted at a chosen point, at true ground size for the current
// module and grid angle. The size comes from the map's real scale, not from
// screen pixels, so it stays correct at every zoom level.
export function panelRingAt(
  centre: LatLng,
  options: {
    azimuth: number;
    wattage: PanelWattage;
    orientation: Orientation;
    rotation?: number;
  },
): LatLng[] {
  const { width, height } = panelBox(options.wattage, options.orientation);
  const angle = -(options.azimuth + (options.rotation ?? 0));
  const corners: XY[] = [
    { x: -width / 2, y: -height / 2 },
    { x: width / 2, y: -height / 2 },
    { x: width / 2, y: height / 2 },
    { x: -width / 2, y: height / 2 },
  ];
  return corners.map((corner) => toLatLng(rotate(corner, angle), centre));
}

function projectOnto(poly: XY[], axis: XY): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (const point of poly) {
    const value = point.x * axis.x + point.y * axis.y;
    if (value < min) min = value;
    if (value > max) max = value;
  }
  return { min, max };
}

// Separating axis test for two convex quads in metres. Panels count as
// overlapping when they are closer than the gap, so a painted module cannot be
// stacked on a neighbour and quietly add capacity.
export function panelsOverlap(a: LatLng[], b: LatLng[], gapM = 0.05): boolean {
  if (a.length < 3 || b.length < 3) return false;
  const origin = centroid(a);
  const polyA = a.map((point) => toLocal(point, origin));
  const polyB = b.map((point) => toLocal(point, origin));

  for (const poly of [polyA, polyB]) {
    for (let i = 0; i < poly.length; i += 1) {
      const next = poly[(i + 1) % poly.length];
      const edge = { x: next.x - poly[i].x, y: next.y - poly[i].y };
      const length = Math.hypot(edge.x, edge.y);
      if (length === 0) continue;
      const axis = { x: -edge.y / length, y: edge.x / length };
      const aSpan = projectOnto(polyA, axis);
      const bSpan = projectOnto(polyB, axis);
      if (aSpan.max - bSpan.min <= gapM || bSpan.max - aSpan.min <= gapM) return false;
    }
  }

  return true;
}

// ---------- yield and economics ----------

// The economics come from the shared model in lib/energy.ts, which the
// calculator and the simulator also run. One array produces one payback.
export { azimuthFactor, pitchFactor } from "./energy";

export const ASSUMPTIONS = {
  specificYield: ENERGY.specificYield, // kWh per kWp per year, due south, 35 degree pitch
  importRate: ENERGY.importRateP / 100, // GBP per kWh avoided, before export
  exportRate: ENERGY.exportRateP / 100, // GBP per kWh exported
  costPerKwp: ENERGY.costPerKwp, // GBP installed, before any grant
  minimumCost: ENERGY.minimumCost, // GBP, small systems do not scale down linearly
  lifetimeYears: ENERGY.lifetimeYears,
  // The designer has no usage or battery input, so it models the shared default.
  defaultUsage: ENERGY.defaultAnnualUsage,
};

export type SystemEstimate = {
  kwp: number;
  annualKwh: number;
  cost: number;
  annualSaving: number;
  annualReturnPct: number;
  paybackYears: number;
};

export function estimateSystem(input: {
  count: number;
  wattage: PanelWattage;
  azimuth: number;
  pitch: number;
  // The install-date VAT basis, shared with the calculator and the simulator.
  vatRate?: number;
}): SystemEstimate {
  const kwp = (input.count * input.wattage) / 1000;
  if (kwp <= 0) {
    return { kwp: 0, annualKwh: 0, cost: 0, annualSaving: 0, annualReturnPct: 0, paybackYears: 0 };
  }

  // The same half-hourly model as the calculator and the simulator, at the
  // shared defaults: 3,500 kWh of use, no battery, standard tariff.
  const model = modelSystem({
    kwp,
    azimuth: input.azimuth,
    pitch: input.pitch,
    vatRate: input.vatRate,
  });

  return {
    kwp,
    annualKwh: roundKwh(model.year.generationKwh),
    cost: model.cost.total,
    annualSaving: model.annualSaving,
    annualReturnPct: model.returnPct,
    paybackYears: model.paybackYears,
  };
}

const CARDINALS = [
  "North",
  "North-east",
  "East",
  "South-east",
  "South",
  "South-west",
  "West",
  "North-west",
];

export function bearingLabel(degrees: number): string {
  const normalised = ((degrees % 360) + 360) % 360;
  return CARDINALS[Math.round(normalised / 45) % 8];
}
