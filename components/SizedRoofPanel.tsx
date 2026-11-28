"use client";

import {
  PANEL_SIZE,
  PANEL_WATTAGES,
  bearingLabel,
  rectangleLayout,
  type Orientation,
  type PanelWattage,
  type PlanLayout,
} from "@/lib/roof-design";

const COMPASS = [
  { label: "N", degrees: 0 },
  { label: "NE", degrees: 45 },
  { label: "E", degrees: 90 },
  { label: "SE", degrees: 135 },
  { label: "S", degrees: 180 },
  { label: "SW", degrees: 225 },
  { label: "W", degrees: 270 },
  { label: "NW", degrees: 315 },
];

const INK = "rgb(var(--helios-ink))";
const INK_SOFT = "rgb(var(--helios-ink) / 0.45)";
const INK_FAINT = "rgb(var(--helios-ink) / 0.22)";
const ACCENT = "rgb(var(--helios-accent))";
const PAPER = "rgb(var(--helios-paper))";

type Props = {
  widthM: number;
  depthM: number;
  onWidth: (value: number) => void;
  onDepth: (value: number) => void;
  pitch: number;
  onPitch: (value: number) => void;
  azimuth: number;
  onAzimuth: (value: number) => void;
  orientation: Orientation;
  onOrientation: (value: Orientation) => void;
  wattage: PanelWattage;
  onWattage: (value: PanelWattage) => void;
  layout: PlanLayout;
};

function clampSize(value: string): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return 1;
  return Math.max(1, Math.min(30, Math.round(parsed * 10) / 10));
}

function RoofPlan({
  layout,
  azimuth,
  pitch,
}: {
  layout: PlanLayout;
  azimuth: number;
  pitch: number;
}) {
  const pad = 1.4;
  const padRight = 1.8;
  const width = Math.max(layout.widthM, 0.5);
  const depth = Math.max(layout.depthM, 0.5);
  const viewWidth = width + pad + padRight;
  const viewHeight = depth + pad * 2;

  // The compass sits in the right-hand margin, clear of the modules.
  const compassX = pad + width + 0.85;
  const compassY = pad + 0.5;
  const bottomY = pad + depth + 0.55;
  const leftX = pad - 0.55;
  const centreY = pad + depth / 2;

  return (
    <figure className="mt-4">
      <svg
        viewBox={`0 0 ${viewWidth} ${viewHeight}`}
        className="h-auto w-full"
        role="img"
        aria-label={`Plan of a ${width.toFixed(1)} metre by ${depth.toFixed(
          1,
        )} metre roof plane facing ${bearingLabel(azimuth)} at ${pitch} degrees, with ${
          layout.fitted
        } panels arranged ${layout.cols} across and ${layout.rows} up.`}
      >
        {/* the plane itself */}
        <rect
          x={pad}
          y={pad}
          width={width}
          height={depth}
          style={{ fill: PAPER, stroke: INK_SOFT }}
          strokeWidth={0.045}
        />

        {/* the 40 cm margin the modules keep clear */}
        <rect
          x={pad + layout.marginM}
          y={pad + layout.marginM}
          width={Math.max(0, width - layout.marginM * 2)}
          height={Math.max(0, depth - layout.marginM * 2)}
          fill="none"
          style={{ stroke: INK_FAINT }}
          strokeWidth={0.03}
          strokeDasharray="0.16 0.12"
        />

        {layout.cells.map((cell, index) => (
          <rect
            key={index}
            x={pad + cell.x}
            y={pad + cell.y}
            width={cell.width}
            height={cell.height}
            style={{ fill: ACCENT, stroke: "rgb(var(--helios-ink) / 0.55)" }}
            fillOpacity={0.82}
            strokeWidth={0.028}
          />
        ))}

        {/* width dimension */}
        <line x1={pad} y1={bottomY} x2={pad + width} y2={bottomY} style={{ stroke: INK_SOFT }} strokeWidth={0.03} />
        <line x1={pad} y1={bottomY - 0.12} x2={pad} y2={bottomY + 0.12} style={{ stroke: INK_SOFT }} strokeWidth={0.03} />
        <line
          x1={pad + width}
          y1={bottomY - 0.12}
          x2={pad + width}
          y2={bottomY + 0.12}
          style={{ stroke: INK_SOFT }}
          strokeWidth={0.03}
        />
        <text
          x={pad + width / 2}
          y={bottomY + 0.5}
          textAnchor="middle"
          fontSize={0.34}
          style={{ fill: INK_SOFT }}
        >
          {width.toFixed(1)} m
        </text>

        {/* depth dimension */}
        <line x1={leftX} y1={pad} x2={leftX} y2={pad + depth} style={{ stroke: INK_SOFT }} strokeWidth={0.03} />
        <line x1={leftX - 0.12} y1={pad} x2={leftX + 0.12} y2={pad} style={{ stroke: INK_SOFT }} strokeWidth={0.03} />
        <line
          x1={leftX - 0.12}
          y1={pad + depth}
          x2={leftX + 0.12}
          y2={pad + depth}
          style={{ stroke: INK_SOFT }}
          strokeWidth={0.03}
        />
        <text
          x={leftX - 0.28}
          y={centreY}
          textAnchor="middle"
          fontSize={0.34}
          style={{ fill: INK_SOFT }}
          transform={`rotate(-90 ${leftX - 0.28} ${centreY})`}
        >
          {depth.toFixed(1)} m
        </text>

        {/* compass: north is up, the arrow points the way the plane faces */}
        <g transform={`translate(${compassX} ${compassY})`}>
          <circle r={0.46} fill="none" style={{ stroke: INK_FAINT }} strokeWidth={0.03} />
          <text y={-0.62} textAnchor="middle" fontSize={0.26} style={{ fill: INK_SOFT }}>
            N
          </text>
          <g transform={`rotate(${azimuth})`}>
            <path d="M0 -0.34 L0.11 0.02 L0 0 L-0.11 0.02 Z" style={{ fill: ACCENT }} />
          </g>
        </g>
      </svg>

      <figcaption className="mt-2 text-xs leading-relaxed text-helios-dark/60">
        {layout.fitted > 0
          ? `${layout.cols} across and ${layout.rows} up: ${layout.fitted} panels. Facing ${bearingLabel(
              azimuth,
            )} at ${pitch}°.`
          : "No panel fits that plane at this size and orientation. Try landscape, a smaller module, or a larger plane."}
      </figcaption>
    </figure>
  );
}

export default function SizedRoofPanel({
  widthM,
  depthM,
  onWidth,
  onDepth,
  pitch,
  onPitch,
  azimuth,
  onAzimuth,
  orientation,
  onOrientation,
  wattage,
  onWattage,
  layout,
}: Props) {
  const other: Orientation = orientation === "portrait" ? "landscape" : "portrait";
  const alternate = rectangleLayout({ widthM, depthM, wattage, orientation: other });
  const better = alternate.fitted > layout.fitted;

  return (
    <div className="space-y-5 p-4 sm:p-5">
      <p className="text-sm leading-relaxed text-helios-dark/70">
        No roof image needed either. Enter the plane you have, in metres, and the designer lays the panels
        out and draws the result. A wall 10 m long with 4 m up the slope is a typical semi; a bungalow is
        wider and shallower.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="sized-width"
            className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
          >
            Width along the wall
          </label>
          <div className="mt-2 flex items-stretch border border-helios-dark/15">
            <input
              id="sized-width"
              type="number"
              inputMode="decimal"
              min={1}
              max={30}
              step={0.1}
              value={widthM}
              onChange={(event) => onWidth(clampSize(event.target.value))}
              className="h-11 w-full min-w-0 border-r border-helios-dark/15 bg-helios-surface px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark"
            />
            <span className="grid w-10 place-items-center text-xs text-helios-dark/60">m</span>
          </div>
        </div>
        <div>
          <label
            htmlFor="sized-depth"
            className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
          >
            Height up the slope
          </label>
          <div className="mt-2 flex items-stretch border border-helios-dark/15">
            <input
              id="sized-depth"
              type="number"
              inputMode="decimal"
              min={1}
              max={30}
              step={0.1}
              value={depthM}
              onChange={(event) => onDepth(clampSize(event.target.value))}
              className="h-11 w-full min-w-0 border-r border-helios-dark/15 bg-helios-surface px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark"
            />
            <span className="grid w-10 place-items-center text-xs text-helios-dark/60">m</span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { label: "Bungalow 12 × 4", width: 12, depth: 4 },
          { label: "Semi 10 × 4", width: 10, depth: 4 },
          { label: "Extension 6 × 3", width: 6, depth: 3 },
          { label: "Large 14 × 6", width: 14, depth: 6 },
        ].map((preset) => {
          const active = widthM === preset.width && depthM === preset.depth;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                onWidth(preset.width);
                onDepth(preset.depth);
              }}
              aria-pressed={active}
              className={`min-h-[44px] border px-3 text-xs transition ${
                active
                  ? "border-helios-dark bg-helios-dark text-helios-slate"
                  : "border-helios-dark/20 hover:border-helios-gold"
              }`}
            >
              {preset.label}
            </button>
          );
        })}
      </div>

      <RoofPlan layout={layout} azimuth={azimuth} pitch={pitch} />

      {better && (
        <button
          type="button"
          onClick={() => onOrientation(other)}
          className="inline-flex min-h-[44px] items-center gap-2 border border-helios-gold/60 bg-helios-gold/10 px-4 text-sm transition hover:border-helios-gold"
        >
          {other === "landscape" ? "Landscape" : "Portrait"} fits {alternate.fitted} panels here. Switch
          orientation
        </button>
      )}

      <div>
        <p
          id="sized-orientation-label"
          className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
        >
          Panel orientation
        </p>
        <div
          role="group"
          aria-labelledby="sized-orientation-label"
          className="mt-2 grid grid-cols-2 gap-1.5"
        >
          {(["portrait", "landscape"] as Orientation[]).map((option) => {
            const active = orientation === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onOrientation(option)}
                aria-pressed={active}
                className={`min-h-[44px] border text-xs capitalize transition ${
                  active
                    ? "border-helios-dark bg-helios-dark text-helios-slate"
                    : "border-helios-dark/20 hover:border-helios-gold"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p
          id="sized-wattage-label"
          className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
        >
          Panel type
        </p>
        <div role="group" aria-labelledby="sized-wattage-label" className="mt-2 grid grid-cols-4 gap-1.5">
          {PANEL_WATTAGES.map((value) => {
            const active = value === wattage;
            return (
              <button
                key={value}
                type="button"
                onClick={() => onWattage(value)}
                aria-pressed={active}
                className={`min-h-[44px] border px-1 text-xs transition ${
                  active
                    ? "border-helios-dark bg-helios-dark text-helios-slate"
                    : "border-helios-dark/15 text-helios-dark/70 hover:border-helios-gold"
                }`}
              >
                {value}W
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-helios-dark/60">
          {PANEL_SIZE[wattage].width.toFixed(2)} m × {PANEL_SIZE[wattage].height.toFixed(2)} m, {wattage} W
          each.
        </p>
      </div>

      <div>
        <p
          id="sized-direction-label"
          className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
        >
          Direction the plane faces
        </p>
        <div
          role="group"
          aria-labelledby="sized-direction-label"
          className="mt-2 grid grid-cols-4 gap-1.5"
        >
          {COMPASS.map((point) => {
            const active = azimuth === point.degrees;
            return (
              <button
                key={point.label}
                type="button"
                onClick={() => onAzimuth(point.degrees)}
                aria-pressed={active}
                className={`min-h-[44px] border text-xs transition ${
                  active
                    ? "border-helios-dark bg-helios-dark text-helios-slate"
                    : "border-helios-dark/20 hover:border-helios-gold"
                }`}
              >
                {point.label}
              </button>
            );
          })}
        </div>
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <label htmlFor="sized-azimuth" className="text-xs text-helios-dark/60">
            Fine direction
          </label>
          <output htmlFor="sized-azimuth" className="font-serif text-base">
            {azimuth}° {bearingLabel(azimuth)}
          </output>
        </div>
        <input
          id="sized-azimuth"
          type="range"
          min={0}
          max={359}
          step={1}
          value={azimuth}
          onChange={(event) => onAzimuth(Number(event.target.value))}
          className="mt-1 h-10 w-full cursor-pointer accent-helios-dark"
        />
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-2">
          <label
            htmlFor="sized-pitch"
            className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
          >
            Roof pitch
          </label>
          <output htmlFor="sized-pitch" className="font-serif text-base">
            {pitch}°
          </output>
        </div>
        <input
          id="sized-pitch"
          type="range"
          min={0}
          max={60}
          step={1}
          value={pitch}
          onChange={(event) => onPitch(Number(event.target.value))}
          className="mt-2 h-10 w-full cursor-pointer accent-helios-dark"
          aria-describedby="sized-pitch-hint"
        />
        <p id="sized-pitch-hint" className="mt-1 text-xs text-helios-dark/60">
          Most UK pitched roofs sit between 30° and 45°. Pitch changes the yield, not the plan.
        </p>
      </div>
    </div>
  );
}
