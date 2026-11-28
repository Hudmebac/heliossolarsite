"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ASSUMPTIONS,
  PANEL_SIZE,
  bestPanelRotation,
  PANEL_WATTAGES,
  ROOF_PROFILES,
  bearingLabel,
  estimateSystem,
  isPointInRing,
  panelRingAt,
  panelsOverlap,
  placePanels,
  placePanelsInRoof,
  polygonArea,
  rectangleLayout,
  roofEdgeBearing,
  roofEdgeRotation,
  squareRing,
  type LatLng,
  type Orientation,
  type PanelWattage,
  type RoofTypeId,
} from "@/lib/roof-design";
import { ENERGY } from "@/lib/energy";
import InstallDateBasis from "./InstallDateBasis";
import { geocode } from "@/lib/geocode";
import { findFootprints, findFootprintsInBounds, inferRoofType, type Footprint } from "@/lib/roofs";
import type { MapBounds } from "./RoofMap";
import SizedRoofPanel from "./SizedRoofPanel";
import KeyboardDraw from "./KeyboardDraw";
import CornerEditor from "./CornerEditor";

const RoofMap = dynamic(() => import("./RoofMap"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-helios-dark text-[11px] uppercase tracking-eyebrow text-helios-slate/60">
      Loading map
    </div>
  ),
});

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("en-GB");

const USAGE_FALLBACK = 30;
const DIRECTIONS = [0, 45, 90, 135, 180, 225, 270, 315];
const DETECT_MIN_ZOOM = 16;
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
const QUICK_COUNTS = [6, 10, 12, 16, 20];
const MAX_MANUAL_PANELS = 200;

function ringCentre(ring: LatLng[]): LatLng {
  return {
    lat: ring.reduce((sum, point) => sum + point.lat, 0) / ring.length,
    lng: ring.reduce((sum, point) => sum + point.lng, 0) / ring.length,
  };
}

type Step = "roof" | "area" | "direction" | "panels";
type Focus = { lat: number; lng: number; zoom: number; nonce: number };
type Target = "roof" | "zone";

const STEPS: { id: Step; label: string; title: string }[] = [
  { id: "roof", label: "Roof", title: "Select your roof" },
  { id: "area", label: "Panel area", title: "Choose where the panels go" },
  { id: "direction", label: "Facing", title: "Which way the panels face" },
  { id: "panels", label: "Panels", title: "Try panel types and counts" },
];

export default function RoofDesigner() {
  // location
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [focus, setFocus] = useState<Focus | null>(null);
  const [view, setView] = useState<MapBounds | null>(null);

  // geometry
  const [roof, setRoof] = useState<LatLng[]>([]);
  const [zone, setZone] = useState<LatLng[]>([]);
  const [editing, setEditing] = useState<Target | null>(null);
  // Where the keyboard crosshair sits while a shape is being drawn.
  const [cursor, setCursor] = useState<LatLng | null>(null);
  const [fitBounds, setFitBounds] = useState<{ ring: LatLng[]; nonce: number } | null>(null);

  // detection
  const [footprints, setFootprints] = useState<Footprint[]>([]);
  const [selectedFootprintId, setSelectedFootprintId] = useState<string | null>(null);
  const [detecting, setDetecting] = useState(false);
  const [detectError, setDetectError] = useState<string | null>(null);

  // configuration
  const [roofType, setRoofType] = useState<RoofTypeId>("gable");
  const [azimuth, setAzimuth] = useState(180);
  const [orientation, setOrientation] = useState<Orientation>("portrait");
  const [rotation, setRotation] = useState(0);
  const [wattage, setWattage] = useState<PanelWattage>(430);
  const [countOverride, setCountOverride] = useState<number | null>(null);
  const [manualArea, setManualArea] = useState(USAGE_FALLBACK);
  const [step, setStep] = useState<Step>("roof");
  const [paintMode, setPaintMode] = useState(false);
  const [painted, setPainted] = useState<LatLng[]>([]);
  const [paintNotice, setPaintNotice] = useState<string | null>(null);

  // manual design: the same model, without any roof geometry
  const [mode, setMode] = useState<"map" | "manual" | "size">("map");
  // Town and street names over the satellite imagery. On by default; a household
  // that finds them cluttered can turn them off for the session.
  const [showLabels, setShowLabels] = useState(true);
  const [manualCount, setManualCount] = useState(12);
  const [pitchOverride, setPitchOverride] = useState<number | null>(null);
  // a roof the user measures themselves, in metres
  const [roofWidth, setRoofWidth] = useState(10);
  const [roofDepth, setRoofDepth] = useState(4);

  const profile = useMemo(
    () => ROOF_PROFILES.find((candidate) => candidate.id === roofType) ?? ROOF_PROFILES[0],
    [roofType],
  );
  const pitch = pitchOverride ?? profile.pitch;

  // The made-up roof is laid out in metres, with the same module size, gap and
  // edge margin as the mapped design, so "how many fit" means the same thing.
  const planLayout = useMemo(
    () => rectangleLayout({ widthM: roofWidth, depthM: roofDepth, wattage, orientation }),
    [roofWidth, roofDepth, wattage, orientation],
  );

  const hasRoof = roof.length >= 3;
  const hasZone = zone.length >= 3;
  const areaRing = hasZone ? zone : roof;

  // A drawn panel area is already the usable plane: step 2 exists so the user
  // can cut out chimneys, dormers and awkward corners by hand. Applying the
  // roof type's usable share on top of that shrinks it twice and slices modules
  // off the end of the grid, so the share only applies to a whole outline.
  const usableShare = hasZone ? 1 : profile.usable;

  // Hand-painted modules keep only a centre; the outline is derived from the
  // current module, orientation and grid angle so a type change resizes them all.
  const paintedRings = useMemo(
    () => painted.map((centre) => panelRingAt(centre, { azimuth, rotation, wattage, orientation })),
    [painted, azimuth, rotation, wattage, orientation],
  );
  const stepIndex = STEPS.findIndex((entry) => entry.id === step);

  const layout = useMemo(() => {
    if (areaRing.length < 3) return null;
    return placePanelsInRoof(areaRing, roof, {
      orientation,
      azimuth,
      wattage,
      usable: usableShare,
      rotation,
    });
  }, [areaRing, roof, orientation, azimuth, wattage, usableShare, rotation]);

  const fitted = useMemo(() => {
    if (layout) return layout.fitted;
    return placePanels(squareRing(manualArea), {
      orientation,
      azimuth,
      wattage,
      usable: usableShare,
      rotation,
    }).fitted;
  }, [layout, manualArea, orientation, azimuth, wattage, usableShare, rotation]);

  const count =
    mode === "manual"
      ? manualCount
      : mode === "size"
        ? planLayout.fitted
        : paintMode
          ? painted.length
          : countOverride === null
            ? fitted
            : Math.min(countOverride, fitted);
  const panels = !paintMode && layout ? layout.panels.slice(0, count) : [];
  // The same install-date basis as the calculator and the simulator.
  const [postRelief, setPostRelief] = useState(false);
  const estimate = estimateSystem({
    count,
    wattage,
    azimuth,
    pitch,
    vatRate: postRelief ? ENERGY.vatAfterRelief : 0,
  });
  const moduleSize = PANEL_SIZE[wattage];

  // Every direction, priced by the same model, so "best light" is computed
  // rather than asserted.
  const directions = useMemo(() => {
    return DIRECTIONS.map((degrees) => {
      const ring = areaRing.length >= 3 ? areaRing : squareRing(manualArea);
      const placed = placePanelsInRoof(ring, roof, {
        orientation,
        azimuth: degrees,
        wattage,
        usable: usableShare,
        rotation,
      });
      const directionEstimate = estimateSystem({
        count: placed.fitted,
        wattage,
        azimuth: degrees,
        pitch,
      });
      return {
        degrees,
        label: bearingLabel(degrees),
        panels: placed.fitted,
        annualKwh: directionEstimate.annualKwh,
      };
    });
  }, [areaRing, roof, manualArea, orientation, wattage, usableShare, pitch, rotation]);

  const bestDirection = useMemo(
    () =>
      directions.reduce(
        (winner, option) => (option.annualKwh > winner.annualKwh ? option : winner),
        directions[0],
      ),
    [directions],
  );

  // Rotation that runs the grid parallel to the building's longest edge, so a
  // roof sitting at 20 degrees in the imagery gets a 20 degree grid.
  const edgeAlign = useMemo(
    () => (roof.length >= 3 ? roofEdgeRotation(roof, azimuth) : null),
    [roof, azimuth],
  );
  const edgeBearing = useMemo(() => (roof.length >= 3 ? roofEdgeBearing(roof) : null), [roof]);

  // The angle that squeezes in the most modules, found rather than guessed.
  const bestFit = useMemo(() => {
    const ring = areaRing.length >= 3 ? areaRing : squareRing(manualArea);
    if (ring.length < 3) return { rotation: 0, fitted: 0 };
    return bestPanelRotation(
      ring,
      roof,
      { orientation, azimuth, wattage, usable: usableShare },
      edgeAlign,
    );
  }, [areaRing, roof, manualArea, orientation, azimuth, wattage, usableShare, edgeAlign]);

  function resetCount() {
    setCountOverride(null);
  }

  function enterManual() {
    setMode("manual");
    setManualCount(hasRoof ? Math.max(1, count) : 12);
    setPitchOverride(profile.pitch);
  }

  function enterSize() {
    setMode("size");
    setPitchOverride(35);
    resetCount();
  }

  function enterMap() {
    setMode("map");
    setPitchOverride(null);
  }

  function setManualPanels(value: string) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return;
    setManualCount(Math.min(MAX_MANUAL_PANELS, Math.max(1, Math.round(parsed))));
  }

  // Opening a drawing starts the keyboard crosshair at the middle of the area
  // already drawn, or the middle of the current map view.
  function startDrawing(target: Target) {
    const ring = target === "roof" ? roof : zone;
    const start =
      ring.length >= 3
        ? ringCentre(ring)
        : view
          ? { lat: (view.north + view.south) / 2, lng: (view.east + view.west) / 2 }
          : { lat: 54.4, lng: -2.6 };
    setEditing(target);
    setCursor(start);
    setPaintNotice(null);
  }

  function nudgeCursor(northM: number, eastM: number) {
    setCursor((current) => {
      const base =
        current ??
        (view
          ? { lat: (view.north + view.south) / 2, lng: (view.east + view.west) / 2 }
          : { lat: 54.4, lng: -2.6 });
      return {
        lat: base.lat + northM / 110574,
        lng: base.lng + eastM / (111320 * Math.cos((base.lat * Math.PI) / 180)),
      };
    });
  }

  function addCursorPoint() {
    if (!editing || !cursor) return;
    addPoint(editing, cursor);
  }

  function stopDrawing() {
    setEditing(null);
    setCursor(null);
  }

  function rotateBy(delta: number) {
    setRotation((current) => Math.max(-45, Math.min(45, current + delta)));
    resetCount();
  }

  // Painting refuses clicks that would double-count capacity: a module that
  // hangs off the building, or one that lands on a module already there.
  function paintPanel(point: LatLng) {
    const ring = panelRingAt(point, { azimuth, rotation, wattage, orientation });

    if (roof.length >= 3 && !ring.every((corner) => isPointInRing(corner, roof))) {
      setPaintNotice("That module would hang off the roof. Click further inside the outline.");
      return;
    }

    if (paintedRings.some((existing) => panelsOverlap(existing, ring))) {
      setPaintNotice("There is already a module there. Click an empty part of the roof.");
      return;
    }

    setPainted((current) => [...current, point]);
    setPaintNotice(null);
  }

  function addPoint(target: Target, point: LatLng) {
    if (target === "roof") {
      setRoof((current) => [...current, point]);
      setZone([]);
      setSelectedFootprintId(null);
      setPainted([]);
    } else {
      setZone((current) => [...current, point]);
    }
    resetCount();
  }

  function movePoint(target: Target, index: number, point: LatLng) {
    const setter = target === "roof" ? setRoof : setZone;
    setter((current) => current.map((existing, i) => (i === index ? point : existing)));
    resetCount();
  }

  // Removing a corner keeps the rest of the outline where it is, so a detected
  // whole-building footprint can be trimmed to one roof plane.
  function removePoint(target: Target, index: number) {
    const setter = target === "roof" ? setRoof : setZone;
    setter((current) => current.filter((_, i) => i !== index));
    resetCount();
  }

  function undoPoint() {
    if (editing === "zone") setZone((current) => current.slice(0, -1));
    else if (editing === "roof") setRoof((current) => current.slice(0, -1));
    resetCount();
  }

  function finishDrawing() {
    const target = editing ?? (hasRoof ? "zone" : "roof");
    const ring = target === "roof" ? roof : zone;
    if (ring.length < 3) return;
    if (target === "roof") {
      const edge = roofEdgeRotation(ring, azimuth);
      if (edge !== null) setRotation(edge);
    }
    setEditing(null);
    setCursor(null);
    // A new outline starts from the automatic layout rather than an empty
    // hand-painted set, so the totals are never blank by accident.
    setPaintMode(false);
    setStep(target === "roof" ? "area" : "direction");
  }

  function clearGeometry() {
    if (editing === "zone") {
      setZone([]);
    } else {
      setRoof([]);
      setZone([]);
      setSelectedFootprintId(null);
      setPainted([]);
      setPaintMode(false);
    }
    resetCount();
  }

  function adoptFootprint(footprint: Footprint) {
    setRoof(footprint.ring);
    setZone([]);
    // Start with the grid parallel to the building rather than to north.
    const edge = roofEdgeRotation(footprint.ring, azimuth);
    if (edge !== null) setRotation(edge);
    setSelectedFootprintId(footprint.id);
    setEditing(null);
    setCountOverride(null);
    setPainted([]);
    setPaintMode(false);
    setFitBounds({ ring: footprint.ring, nonce: Date.now() });
    const guess = inferRoofType(footprint.roofShape);
    if (guess) setRoofType(guess);
    setStep("area");
    setDetectError(null);
  }

  async function detectInView(bounds: MapBounds | null) {
    if (!bounds) {
      setDetectError("Search a postcode first, or zoom the map onto the roof.");
      return;
    }
    if (bounds.zoom < DETECT_MIN_ZOOM) {
      setDetectError("Zoom in until the roof fills the view, then detect again.");
      return;
    }

    setDetecting(true);
    setDetectError(null);
    try {
      const found = await findFootprintsInBounds(bounds);
      if (found.length === 0) {
        setFootprints([]);
        setDetectError("No mapped building in view. Zoom out slightly, or draw the roof yourself.");
        return;
      }
      setFootprints(found);
      if (found.length === 1) adoptFootprint(found[0]);
      else {
        setSelectedFootprintId(null);
        setStep("roof");
      }
    } catch {
      setFootprints([]);
      setDetectError("OpenStreetMap building data did not respond. Draw the roof outline instead.");
    } finally {
      setDetecting(false);
    }
  }

  function onBoundsChange(bounds: MapBounds) {
    setView(bounds);
  }

  // Detection straight from the searched point, independent of whether the map
  // has finished panning. Viewport detection is the separate button.
  async function detectAround(centre: { lat: number; lng: number }) {
    setDetecting(true);
    setDetectError(null);
    try {
      const found = await findFootprints(centre, 120);
      if (found.length === 0) {
        setFootprints([]);
        setDetectError("No mapped building near that postcode. Zoom in and use detect in view, or draw the roof.");
        return;
      }
      setFootprints(found);
      if (found.length === 1) adoptFootprint(found[0]);
      else {
        setSelectedFootprintId(null);
        setStep("roof");
      }
    } catch {
      setFootprints([]);
      setDetectError("OpenStreetMap building data did not respond. Draw the roof outline instead.");
    } finally {
      setDetecting(false);
    }
  }

  async function onSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = query.trim();
    if (!value) return;

    setSearching(true);
    setSearchError(null);
    try {
      const hit = await geocode(value);
      if (!hit) {
        setSearchError("No UK match for that postcode or place. Try a full postcode.");
        return;
      }
      setPlace(hit.label);
      setFootprints([]);
      setSelectedFootprintId(null);
      setDetectError(null);
      setFocus({ lat: hit.lat, lng: hit.lng, zoom: Math.max(hit.zoom, 17), nonce: Date.now() });
      setStep("roof");
      void detectAround({ lat: hit.lat, lng: hit.lng });
    } catch {
      setSearchError("Lookup failed - check your connection and try again.");
    } finally {
      setSearching(false);
    }
  }

  const zoomedInEnough = (view?.zoom ?? 0) >= DETECT_MIN_ZOOM;
  const editingRing = editing === "zone" ? zone : editing === "roof" ? roof : [];

  return (
    <div className="space-y-6">
      <div
        role="group"
        aria-label="How to design"
        className="grid grid-cols-3 border border-helios-dark/15 sm:max-w-lg"
      >
        <button
          type="button"
          onClick={enterMap}
          aria-pressed={mode === "map"}
          className={`min-h-[44px] px-3 text-sm transition ${
            mode === "map"
              ? "bg-helios-dark text-helios-slate"
              : "text-helios-dark/70 hover:text-helios-gold"
          }`}
        >
          From the map
        </button>
        <button
          type="button"
          onClick={enterManual}
          aria-pressed={mode === "manual"}
          className={`min-h-[44px] border-l border-helios-dark/15 px-3 text-sm transition ${
            mode === "manual"
              ? "bg-helios-dark text-helios-slate"
              : "text-helios-dark/70 hover:text-helios-gold"
          }`}
        >
          Type the figures
        </button>
        <button
          type="button"
          onClick={enterSize}
          aria-pressed={mode === "size"}
          className={`min-h-[44px] border-l border-helios-dark/15 px-3 text-sm transition ${
            mode === "size"
              ? "bg-helios-dark text-helios-slate"
              : "text-helios-dark/70 hover:text-helios-gold"
          }`}
        >
          Size a roof
        </button>
      </div>

      <div className={mode === "map" ? "grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]" : "grid gap-6"}>
      {/* ---------- map and results ---------- */}
      <div className="space-y-6 lg:order-2">
        <div className="border border-helios-dark/10 bg-helios-surface">
          {mode === "map" && (
          <>
          <div className="border-b border-helios-dark/10 p-4 sm:p-5">
            <form onSubmit={onSearch} className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="roof-location"
                  className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60"
                >
                  Location
                </label>
                <input
                  id="roof-location"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Postcode or town, for example SW1A 1AA"
                  aria-describedby="roof-location-hint"
                  className="mt-2 h-11 w-full border border-helios-dark/15 bg-helios-surface px-3 text-base text-helios-dark outline-none placeholder:text-helios-dark/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark sm:text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="inline-flex h-11 items-center justify-center rounded-full bg-helios-dark px-5 text-sm font-medium text-helios-slate transition hover:bg-helios-dark/90 disabled:opacity-50"
              >
                {searching ? "Searching" : "Find roof"}
              </button>
            </form>
            <p id="roof-location-hint" aria-live="polite" className="mt-2 text-xs text-helios-dark/60">
              {detecting ? (
                "Looking for mapped buildings in view..."
              ) : searchError ? (
                <span className="text-red-700">{searchError}</span>
              ) : place ? (
                <>
                  Showing {place}. Zoom until the roof fills the view, then pick it below.
                </>
              ) : (
                "UK only. Detection reads OpenStreetMap building outlines, so zoom in first."
              )}
            </p>
          </div>

          <div className="relative h-[420px] sm:h-[500px]">
            <RoofMap
              roof={roof}
              zone={zone}
              panels={panels}
              paintedPanels={paintedRings}
              paintMode={paintMode}
              footprints={footprints}
              selectedFootprintId={selectedFootprintId}
              editing={editing}
              cursor={editing ? cursor : null}
              focus={focus}
              fitBounds={fitBounds}
              onAddPoint={addPoint}
              onMovePoint={movePoint}
              onRemovePoint={removePoint}
              onPaintPanel={paintPanel}
              onRemovePanel={(index) => {
                setPainted((current) => current.filter((_, indexToKeep) => indexToKeep !== index));
                setPaintNotice(null);
              }}
              onFinishDraw={finishDrawing}
              onSelectFootprint={(id) => {
                const found = footprints.find((footprint) => footprint.id === id);
                if (found) adoptFootprint(found);
              }}
              onBoundsChange={onBoundsChange}
              rotation={rotation}
              azimuth={azimuth}
              onRotate={(value) => {
                setRotation(value);
                resetCount();
              }}
              showLabels={showLabels}
            />

            <label
              title="Show town and street names on the map"
              className="absolute right-3 top-3 z-[500] inline-flex min-h-[36px] cursor-pointer items-center gap-2 border border-helios-slate/25 bg-helios-dark/85 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-helios-slate backdrop-blur-sm"
            >
              <input
                type="checkbox"
                checked={showLabels}
                onChange={(event) => setShowLabels(event.target.checked)}
                className="h-4 w-4 accent-helios-gold"
              />
              Labels
            </label>

            <div
              aria-hidden
              className="pointer-events-none absolute left-1/2 top-3 z-[500] -translate-x-1/2 text-[10px] font-semibold uppercase tracking-eyebrow text-helios-slate"
            >
              N
            </div>

            <div className="pointer-events-none absolute bottom-3 left-3 z-[500] border border-helios-slate/20 bg-helios-dark/85 px-3 py-2 text-[10px] uppercase tracking-wider text-helios-slate backdrop-blur-sm">
              <p className="font-semibold text-helios-gold">Live design</p>
              <p className="mt-1">
                {bearingLabel(azimuth)} · {orientation}
              </p>
              <p className="mt-0.5 text-helios-slate/60">
                {editing
                  ? `Drawing ${editing === "roof" ? "roof" : "area"} · ${editingRing.length} points`
                  : paintMode
                    ? "Click to paint · click a panel to remove"
                    : "Scroll to zoom · drag to pan"}
              </p>
              {paintNotice && (
                <p role="status" aria-live="polite" className="mt-1 text-helios-gold">
                  {paintNotice}
                </p>
              )}
            </div>
          </div>

          {/* The rotation control sits with the map and the count, because the
              angle is what decides how many modules fit. It appears once there
              is a roof to turn the grid against. */}
          {hasRoof && (
            <div className="border-t border-helios-dark/10 px-4 py-3 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                    Rotation on the roof
                  </p>
                  <p className="mt-0.5 text-xs text-helios-dark/60">
                    Turn the grid until it sits square with the roof.
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => rotateBy(-5)}
                    disabled={rotation <= -45}
                    aria-label="Rotate the grid 5 degrees anticlockwise"
                    className="grid h-11 w-11 place-items-center border border-helios-dark/20 text-xl transition hover:border-helios-gold disabled:opacity-30"
                  >
                    -
                  </button>
                  <output className="min-w-[104px] text-center font-serif tabular-nums leading-tight">
                    <span className="block text-xs text-helios-dark/60">{rotation}°</span>
                    <span className="block text-2xl">{count} panels</span>
                  </output>
                  <button
                    type="button"
                    onClick={() => rotateBy(5)}
                    disabled={rotation >= 45}
                    aria-label="Rotate the grid 5 degrees clockwise"
                    className="grid h-11 w-11 place-items-center border border-helios-dark/20 text-xl transition hover:border-helios-gold disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>
              <input
                id="rotation"
                type="range"
                min={-45}
                max={45}
                step={1}
                value={rotation}
                onChange={(event) => {
                  setRotation(Number(event.target.value));
                  resetCount();
                }}
                aria-label="Grid rotation in degrees"
                aria-describedby="rotation-hint"
                className="mt-3 h-10 w-full cursor-pointer accent-helios-dark"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {edgeAlign !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      setRotation(edgeAlign);
                      resetCount();
                    }}
                    aria-pressed={rotation === edgeAlign}
                    className={`min-h-[44px] border px-3 text-xs transition ${
                      rotation === edgeAlign
                        ? "border-helios-dark bg-helios-dark text-helios-slate"
                        : "border-helios-dark/20 hover:border-helios-gold"
                    }`}
                  >
                    Roof edge {edgeAlign}°
                  </button>
                )}
                {bestFit.rotation !== rotation && (
                  <button
                    type="button"
                    onClick={() => {
                      setRotation(bestFit.rotation);
                      resetCount();
                    }}
                    className="min-h-[44px] border border-helios-gold/70 bg-helios-gold/15 px-3 text-xs font-medium transition hover:border-helios-gold"
                  >
                    Best fit {bestFit.rotation}° · {bestFit.fitted} panels
                  </button>
                )}
              </div>
              <p className="mt-2 text-xs text-helios-dark/60">
                Or drag the gold handle on the map. It snaps to a roof edge within 5°.
              </p>
              {edgeBearing !== null && edgeAlign !== null && (
                <p id="rotation-hint" className="mt-1 text-xs text-helios-dark/60">
                  Long edge measures {Math.round(edgeBearing)}° from north; {edgeAlign}° is parallel to it.
                  Best fit searches 12° either side.
                </p>
              )}
            </div>
            )}
  
            {footprints.length > 0 && (
              <div className="border-t border-helios-dark/10 px-4 py-3 sm:px-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                  Buildings in view ({footprints.length})
                </p>
                <p className="mt-1 text-xs text-helios-dark/60">
                  Pick your roof. Outlines come from OpenStreetMap volunteers, not a survey.
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {footprints.map((footprint) => (
                    <button
                      key={footprint.id}
                      type="button"
                      onClick={() => adoptFootprint(footprint)}
                      aria-pressed={footprint.id === selectedFootprintId}
                      className={`min-h-[36px] border px-2.5 text-xs transition ${
                        footprint.id === selectedFootprintId
                          ? "border-helios-dark bg-helios-dark text-helios-slate"
                          : "border-helios-dark/15 text-helios-dark/70 hover:border-helios-gold"
                      }`}
                    >
                      {Math.round(footprint.areaM2)} m²
                      {footprint.levels ? ` · ${footprint.levels} storeys` : ""}
                    </button>
                  ))}
                </div>
              </div>
            )}
  
            {detectError && (
              <p role="alert" className="border-t border-helios-dark/10 px-4 py-3 text-xs leading-relaxed text-red-700 sm:px-5">
                {detectError}
              </p>
            )}
  
            <div className="flex flex-wrap items-center gap-2 border-t border-helios-dark/10 p-4 sm:p-5">
              <button
                type="button"
                onClick={() => void detectInView(view)}
                disabled={detecting}
                className="inline-flex min-h-[44px] items-center rounded-full border border-helios-gold/70 bg-helios-gold/15 px-4 text-sm font-medium transition hover:border-helios-gold disabled:opacity-40"
              >
                {detecting ? "Detecting" : "Detect roofs in view"}
              </button>
              <button
                type="button"
                onClick={() => startDrawing("roof")}
                className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-4 text-sm font-medium transition hover:border-helios-gold"
              >
                {hasRoof ? "Redraw roof" : "Draw roof"}
              </button>
              <button
                type="button"
                onClick={() => startDrawing("zone")}
                disabled={!hasRoof}
                className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-4 text-sm transition hover:border-helios-gold disabled:opacity-40"
              >
                Draw panel area
              </button>
              <button
                type="button"
                onClick={finishDrawing}
                disabled={!editing || editingRing.length < 3}
                className="inline-flex min-h-[44px] items-center rounded-full bg-helios-dark px-4 text-sm font-medium text-helios-slate transition hover:bg-helios-dark/90 disabled:opacity-40"
              >
                Finish
              </button>
              <button
                type="button"
                onClick={undoPoint}
                disabled={!editing || editingRing.length === 0}
                className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-4 text-sm transition hover:border-helios-gold disabled:opacity-40"
              >
                Undo point
              </button>
              <button
                type="button"
                onClick={clearGeometry}
                disabled={roof.length === 0 && zone.length === 0}
                className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-4 text-sm transition hover:border-helios-gold disabled:opacity-40"
              >
                Clear
              </button>
              <p className="w-full text-xs text-helios-dark/60" aria-live="polite">
                {editing
                  ? editingRing.length === 0
                    ? "Click each corner of the roof. Click the first corner again to finish."
                    : `${editingRing.length} corner${editingRing.length === 1 ? "" : "s"} placed${
                        editingRing.length >= 3 ? ` · ${polygonArea(editingRing).toFixed(1)} m²` : ""
                      }. Drag a corner to move it, remove one from the list below, or click the map to add another. Press Finish when the outline is the plane you want.`
                  : !zoomedInEnough
                    ? "Search a postcode, then zoom in - detection works on whatever is in view."
                    : "Detection works on the current view. Pick a building, or draw the roof."}
              </p>
            </div>

            {editing && editingRing.length > 0 && (
              <CornerEditor
                target={editing}
                ring={editingRing}
                onRemove={(index) => removePoint(editing, index)}
              />
            )}

            {editing && (
              <KeyboardDraw
                target={editing}
                count={editingRing.length}
                areaM2={editingRing.length >= 3 ? polygonArea(editingRing) : null}
                hasPlace={Boolean(place)}
                onNudge={nudgeCursor}
                onAdd={addCursorPoint}
                onFinish={finishDrawing}
                onUndo={undoPoint}
                onCancel={stopDrawing}
              />
            )}
          </>
          )}

          {mode === "manual" && (
            <div className="space-y-5 p-4 sm:p-5">
              <p className="text-sm leading-relaxed text-helios-dark/70">
                No roof image needed. Set the count, the direction and the pitch; the figures below come
                from the same model as the mapped design.
              </p>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="manual-count"
                    className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
                  >
                    Panels
                  </label>
                </div>
                <div className="mt-2 flex items-stretch border border-helios-dark/15">
                  <button
                    type="button"
                    onClick={() => setManualCount(Math.max(1, manualCount - 1))}
                    disabled={manualCount <= 1}
                    aria-label="One panel fewer"
                    className="grid h-11 w-11 place-items-center text-xl transition hover:text-helios-gold disabled:opacity-30"
                  >
                    -
                  </button>
                  <input
                    id="manual-count"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={MAX_MANUAL_PANELS}
                    value={manualCount}
                    onChange={(event) => setManualPanels(event.target.value)}
                    className="h-11 w-full min-w-0 border-x border-helios-dark/15 bg-helios-surface text-center font-serif text-lg outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark"
                  />
                  <button
                    type="button"
                    onClick={() => setManualCount(Math.min(MAX_MANUAL_PANELS, manualCount + 1))}
                    disabled={manualCount >= MAX_MANUAL_PANELS}
                    aria-label="One panel more"
                    className="grid h-11 w-11 place-items-center text-xl transition hover:text-helios-gold disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_COUNTS.map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setManualCount(value)}
                      aria-pressed={manualCount === value}
                      className={`min-h-[44px] border px-3 text-xs transition ${
                        manualCount === value
                          ? "border-helios-dark bg-helios-dark text-helios-slate"
                          : "border-helios-dark/20 hover:border-helios-gold"
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p
                  id="manual-direction-label"
                  className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
                >
                  Direction the panels face
                </p>
                <div
                  role="group"
                  aria-labelledby="manual-direction-label"
                  className="mt-2 grid grid-cols-4 gap-1.5"
                >
                  {COMPASS.map((point) => {
                    const active = azimuth === point.degrees;
                    return (
                      <button
                        key={point.label}
                        type="button"
                        onClick={() => setAzimuth(point.degrees)}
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
                  <label htmlFor="manual-azimuth" className="text-xs text-helios-dark/60">
                    Fine direction
                  </label>
                  <output htmlFor="manual-azimuth" className="font-serif text-base">
                    {azimuth}° {bearingLabel(azimuth)}
                  </output>
                </div>
                <input
                  id="manual-azimuth"
                  type="range"
                  min={0}
                  max={359}
                  step={1}
                  value={azimuth}
                  onChange={(event) => setAzimuth(Number(event.target.value))}
                  className="mt-1 h-10 w-full cursor-pointer accent-helios-dark"
                  aria-describedby="manual-azimuth-hint"
                />
                <p id="manual-azimuth-hint" className="mt-1 text-xs text-helios-dark/60">
                  180° is due south, 90° east, 270° west.
                </p>
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="manual-pitch"
                    className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
                  >
                    Roof pitch
                  </label>
                  <output htmlFor="manual-pitch" className="font-serif text-base">
                    {pitch}°
                  </output>
                </div>
                <input
                  id="manual-pitch"
                  type="range"
                  min={0}
                  max={60}
                  step={1}
                  value={pitch}
                  onChange={(event) => setPitchOverride(Number(event.target.value))}
                  className="mt-2 h-10 w-full cursor-pointer accent-helios-dark"
                  aria-describedby="manual-pitch-hint"
                />
                <p id="manual-pitch-hint" className="mt-1 text-xs text-helios-dark/60">
                  Most UK pitched roofs sit between 30° and 45°.
                </p>
              </div>

              <div>
                <p
                  id="manual-wattage-label"
                  className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
                >
                  Panel type
                </p>
                <div
                  role="group"
                  aria-labelledby="manual-wattage-label"
                  className="mt-2 grid grid-cols-4 gap-1.5"
                >
                  {PANEL_WATTAGES.map((value) => {
                    const active = value === wattage;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setWattage(value)}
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
                  {PANEL_SIZE[wattage].width.toFixed(2)}m × {PANEL_SIZE[wattage].height.toFixed(2)}m,{
                  " "}
                  {wattage}W each.
                </p>
              </div>
            </div>
          )}

          {mode === "size" && (
            <SizedRoofPanel
              widthM={roofWidth}
              depthM={roofDepth}
              onWidth={setRoofWidth}
              onDepth={setRoofDepth}
              pitch={pitch}
              onPitch={setPitchOverride}
              azimuth={azimuth}
              onAzimuth={setAzimuth}
              orientation={orientation}
              onOrientation={setOrientation}
              wattage={wattage}
              onWattage={setWattage}
              layout={planLayout}
            />
          )}
          </div>

          <dl className="grid grid-cols-2 gap-px border border-helios-dark/10 bg-helios-dark/10 sm:grid-cols-4">
            <div className="bg-helios-surface p-4">
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                Max power
              </dt>
              <dd className="mt-1 font-serif text-2xl">{estimate.kwp.toFixed(2)} kWp</dd>
            </div>
            <div className="bg-helios-surface p-4">
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                Annual output
              </dt>
              <dd className="mt-1 font-serif text-2xl">{number.format(estimate.annualKwh)} kWh</dd>
            </div>
            <div className="bg-helios-surface p-4">
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                Return per year
              </dt>
              <dd className="mt-1 font-serif text-2xl">
                {estimate.annualReturnPct > 0 ? `${estimate.annualReturnPct.toFixed(1)}%` : "-"}
              </dd>
            </div>
            <div className="bg-helios-surface p-4">
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                Payback
              </dt>
              <dd className="mt-1 font-serif text-2xl">
                {Number.isFinite(estimate.paybackYears) && estimate.paybackYears > 0
                  ? `${estimate.paybackYears.toFixed(1)} yrs`
                  : "never"}
              </dd>
            </div>
          </dl>
  
          <div className="px-1 pb-1 pt-3">
            <InstallDateBasis checked={postRelief} onChange={setPostRelief} />
          </div>

          <p role="status" aria-live="polite" className="sr-only">
            {`${count} panels, ${estimate.kwp.toFixed(2)} kilowatt peak, ${number.format(
              estimate.annualKwh,
            )} kilowatt hours a year, facing ${bearingLabel(azimuth)}.`}
          </p>
  
          <details className="border border-helios-dark/10 bg-helios-surface p-4 text-xs text-helios-dark/70 sm:p-5">
            <summary className="cursor-pointer font-medium text-helios-dark">
              Assumptions behind these figures
            </summary>
            <ul className="mt-3 space-y-1.5">
              <li>
                Yield: {ASSUMPTIONS.specificYield} kWh per kWp per year at due south and 35° pitch, scaled
                for the direction and the {pitch}° pitch in play. Shading is not modelled.
              </li>
              {mode === "map" && (
                <li>
                  Panels are placed inside the panel area you selected, not the whole roof outline, with a{" "}
                  3 cm gap and a 40 cm margin from the edge of that area.
                </li>
              )}
              {mode === "size" && (
                <li>
                  Panels are placed on the {roofWidth.toFixed(1)} m by {roofDepth.toFixed(1)} m plane you
                  entered, with a 3 cm gap and a 40 cm margin from its edge. No roof-type share is applied,
                  because you gave the plane itself.
                </li>
              )}
              <li>
                Cost: {gbp.format(ASSUMPTIONS.costPerKwp)} per kWp installed, with a{" "}
                {gbp.format(ASSUMPTIONS.minimumCost)} floor, before any grant. VAT is 0% while the
                relief runs to {ENERGY.vatReliefEnds}, and the{" "}
                {Math.round(ENERGY.vatAfterRelief * 100)}% after it is applied when you set the install
                date from {ENERGY.vatRateFrom}.
              </li>
              <li>
                Savings: a half-hourly year modelled at {number.format(ASSUMPTIONS.defaultUsage)} kWh of
                household use, no battery, and a {(ASSUMPTIONS.importRate * 100).toFixed(1)}p import rate
                with {(ASSUMPTIONS.exportRate * 100).toFixed(1)}p for export. The solar calculator and
                the simulator run this same model, so the same array gives the same payback.
              </li>
              <li>
                Module: {wattage}W, {moduleSize.width.toFixed(2)}m by {moduleSize.height.toFixed(2)}m
                {mode === "map"
                  ? `, in ${orientation} orientation, rotated ${rotation}° against the roof grid.`
                  : mode === "size"
                    ? `, ${count} of them in ${orientation} orientation on the plane you sized.`
                    : `, ${count} of them at the count you set.`}
              </li>
              {mode === "map" &&
                (hasZone ? (
                  <li>
                    The panel area you drew ({polygonArea(zone).toFixed(1)} m²) is used as it stands.
                    Every module that fits inside it counts, less the 40 cm margin and the 3 cm gaps.
                  </li>
                ) : (
                  <li>
                    Usable share of the pitched area for a {profile.label.toLowerCase()} roof:{" "}
                    {Math.round(profile.usable * 100)}%, which is why a fit against the whole outline
                    comes out below what the roof area suggests.
                  </li>
                ))}
            </ul>
            <p className="mt-3">
              These are arithmetic on your inputs and published assumptions, not a quote. Prices, tariffs
              and installers vary by region and by roof.
            </p>
          </details>
  
          <div className="border border-helios-dark/10 bg-helios-dark p-5 text-helios-slate sm:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-gold">Next step</p>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-helios-slate/80">
              A layout tells you what could fit. A quote tells you what you will be asked to sign. Check the
              quote before comparing installers.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href={`/ecosystem/?kwp=${estimate.kwp.toFixed(2)}&azimuth=${azimuth}&pitch=${pitch}&usage=${ASSUMPTIONS.defaultUsage}`}
                className="inline-flex min-h-[44px] items-center rounded-full bg-helios-gold px-5 text-sm font-medium text-helios-dark transition hover:bg-helios-gold/90"
              >
                Model it with a battery and EV
              </Link>
              <Link
                href="/quote-checker/"
                className="inline-flex min-h-[44px] items-center rounded-full border border-helios-slate/30 px-5 text-sm font-medium transition hover:border-helios-gold hover:text-helios-gold"
              >
                Check the quote
              </Link>
            </div>
          </div>
        </div>
  
        {/* ---------- guided steps ---------- */}
        {mode === "map" && (
        <div className="space-y-6 lg:order-1">
          <nav aria-label="Design steps" className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {STEPS.map((entry, index) => {
              const active = entry.id === step;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setStep(entry.id)}
                  aria-current={active ? "step" : undefined}
                  className={`min-h-[44px] border px-2 text-xs transition ${
                    active
                      ? "border-helios-dark bg-helios-dark text-helios-slate"
                      : "border-helios-dark/15 text-helios-dark/70 hover:border-helios-gold"
                  }`}
                >
                  <span className="mr-1.5 opacity-60">{index + 1}</span>
                  {entry.label}
                </button>
              );
            })}
          </nav>
  
          <section aria-labelledby="step-heading" className="border border-helios-dark/10 bg-helios-surface">
            <h2
              id="step-heading"
              className="border-b border-helios-dark/10 px-4 py-3 text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60 sm:px-5"
            >
              {STEPS[stepIndex].title}
            </h2>
  
            <div className="space-y-5 p-4 sm:p-5">
              {step === "roof" && (
                <>
                  <p className="text-sm leading-relaxed text-helios-dark/70">
                    Search a postcode, zoom until the roof you want fills the map, then detect. Every mapped
                    building in view is listed - pick yours.
                  </p>
                  <button
                    type="button"
                    onClick={() => void detectInView(view)}
                    disabled={detecting}
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-helios-dark px-4 text-sm font-medium text-helios-slate transition hover:bg-helios-dark/90 disabled:opacity-40"
                  >
                    {detecting ? "Detecting..." : "Detect roofs in view"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRoof([]);
                      setZone([]);
                      setPainted([]);
                      setSelectedFootprintId(null);
                      startDrawing("roof");
                      resetCount();
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-helios-dark/20 px-4 text-sm transition hover:border-helios-gold"
                  >
                    Draw it by hand
                  </button>
                  <p className="text-xs text-helios-dark/60">
                    {view
                      ? `Current view is at zoom ${Math.round(view.zoom)}. Detection needs zoom ${DETECT_MIN_ZOOM} or closer.`
                      : "Search a postcode to start."}
                  </p>
  
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                      Detected buildings
                    </p>
                    {footprints.length === 0 ? (
                      <p className="mt-2 text-xs text-helios-dark/60">
                        Nothing detected yet. Zoom in and detect, or draw the roof by hand.
                      </p>
                    ) : (
                      <ul className="mt-2 divide-y divide-helios-dark/10">
                        {footprints.map((footprint) => (
                          <li key={footprint.id} className="flex items-center justify-between gap-2 py-2">
                            <span className="text-sm">
                              {Math.round(footprint.areaM2)} m²
                              {footprint.levels ? (
                                <span className="text-helios-dark/60"> · {footprint.levels} storeys</span>
                              ) : null}
                            </span>
                            <button
                              type="button"
                              onClick={() => adoptFootprint(footprint)}
                              aria-pressed={footprint.id === selectedFootprintId}
                              className={`min-h-[36px] border px-3 text-xs transition ${
                                footprint.id === selectedFootprintId
                                  ? "border-helios-dark bg-helios-dark text-helios-slate"
                                  : "border-helios-dark/20 hover:border-helios-gold"
                              }`}
                            >
                              {footprint.id === selectedFootprintId ? "Selected" : "Use this roof"}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
  
                  <div className="border-t border-helios-dark/10 pt-4">
                    <p id="roof-type-label" className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                      Roof type (sets pitch)
                    </p>
                    <div role="group" aria-labelledby="roof-type-label" className="mt-2 grid grid-cols-3 gap-1.5">
                      {ROOF_PROFILES.map((option) => {
                        const active = option.id === roofType;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => {
                              setRoofType(option.id);
                              resetCount();
                            }}
                            aria-pressed={active}
                            className={`min-h-[44px] border px-1 text-xs transition ${
                              active
                                ? "border-helios-dark bg-helios-dark text-helios-slate"
                                : "border-helios-dark/15 text-helios-dark/70 hover:border-helios-gold"
                            }`}
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2 text-xs text-helios-dark/60">
                      {profile.label}: {profile.pitch}° pitch, {Math.round(profile.usable * 100)}% of the
                      plane usable.
                    </p>
                  </div>
                </>
              )}
  
              {step === "area" && (
                <>
                  <p className="text-sm leading-relaxed text-helios-dark/70">
                    The whole roof is rarely usable. Mark the plane you would actually mount on - clear of
                    chimneys, dormers, velux windows and anything that shades.
                  </p>
  
                  {!hasRoof ? (
                    <>
                      <p className="border border-helios-dark/15 bg-helios-slate p-3 text-xs text-helios-dark/70">
                        Select a roof first. Go back to step 1, detect and pick your building, or draw the
                        outline.
                      </p>
                      <div>
                        <label
                          htmlFor="roof-area"
                          className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
                        >
                          No map? Type the area (m²)
                        </label>
                        <input
                          id="roof-area"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={1000}
                          step={1}
                          value={manualArea}
                          onChange={(event) => {
                            setManualArea(Math.max(0, Math.min(1000, Number(event.target.value) || 0)));
                            setCountOverride(null);
                          }}
                          aria-describedby="roof-area-hint"
                          className="mt-2 h-11 w-full border border-helios-dark/15 bg-helios-surface px-3 text-base text-helios-dark outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark sm:text-sm"
                        />
                        <p id="roof-area-hint" className="mt-1 text-xs text-helios-dark/60">
                          Treated as a square of that area, with the same edge margins as a drawn roof.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <dl className="grid grid-cols-2 gap-px border border-helios-dark/10 bg-helios-dark/10 text-sm">
                        <div className="bg-helios-surface p-3">
                          <dt className="text-[10px] uppercase tracking-wider text-helios-dark/60">Roof</dt>
                          <dd className="mt-1 font-serif text-lg">
                                                       {polygonArea(roof).toFixed(1)} m²
                          </dd>
                        </div>
                        <div className="bg-helios-surface p-3">
                          <dt className="text-[10px] uppercase tracking-wider text-helios-dark/60">
                            Panel area
                          </dt>
                          <dd className="mt-1 font-serif text-lg">
                            {zone.length >= 3
                              ? `${polygonArea(zone).toFixed(1)} m²`
                              : "Whole roof"}
                          </dd>
                        </div>
                      </dl>
  
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditing("zone");
                            setZone([]);
                            resetCount();
                          }}
                          className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-4 text-sm transition hover:border-helios-gold"
                        >
                          Draw panel area
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setZone([]);
                            setEditing(null);
                            resetCount();
                          }}
                          className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-4 text-sm transition hover:border-helios-gold"
                        >
                          Use whole roof
                        </button>
                      </div>
  
                      <p className="text-xs leading-relaxed text-helios-dark/60">
                        {zone.length > 0
                          ? "Corners you place are draggable. Finish the area when the outline closes."
                          : "With no separate area, panels fill the roof outline less the edge margin."}
                      </p>
                    </>
                  )}
                </>
              )}
  
              {step === "direction" && (
                <>
                  <p className="text-sm leading-relaxed text-helios-dark/70">
                    Each direction is priced by the same model at the pitch of a{" "}
                    {profile.label.toLowerCase()} roof. Best light is calculated, not assumed.
                  </p>
  
                  <div role="group" aria-label="Panel direction" className="grid grid-cols-2 gap-1.5">
                    {directions.map((option) => {
                      const active = option.degrees === azimuth;
                      const best = option.degrees === bestDirection.degrees;
                      return (
                        <button
                          key={option.degrees}
                          type="button"
                          onClick={() => {
                            setAzimuth(option.degrees);
                            resetCount();
                          }}
                          aria-pressed={active}
                          className={`border px-2 py-2 text-left text-xs transition ${
                            active
                              ? "border-helios-dark bg-helios-dark text-helios-slate"
                              : "border-helios-dark/15 text-helios-dark/70 hover:border-helios-gold"
                          }`}
                        >
                          <span className="flex items-center justify-between gap-1">
                            <span className="font-medium">{option.label}</span>
                            {best ? (
                              <span
                                className={`text-[9px] uppercase tracking-wider ${
                                  active ? "text-helios-gold" : "text-helios-gold"
                                }`}
                              >
                                Best
                              </span>
                            ) : null}
                          </span>
                          <span className="mt-0.5 block opacity-70">
                            {option.degrees}° · {number.format(option.annualKwh)} kWh
                          </span>
                          <span className="block opacity-60">{option.panels} panels</span>
                        </button>
                      );
                    })}
                  </div>
  
                  <button
                    type="button"
                    onClick={() => {
                      setAzimuth(bestDirection.degrees);
                      resetCount();
                    }}
                    className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-helios-gold/70 bg-helios-gold/15 px-4 text-sm font-medium transition hover:border-helios-gold"
                  >
                    Use best light ({bestDirection.label}, {number.format(bestDirection.annualKwh)} kWh)
                  </button>
  
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <label
                        htmlFor="azimuth"
                        className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
                      >
                        Fine direction
                      </label>
                      <output htmlFor="azimuth" className="font-serif text-base">
                        {azimuth}° {bearingLabel(azimuth)}
                      </output>
                    </div>
                    <input
                      id="azimuth"
                      type="range"
                      min={0}
                      max={359}
                      step={1}
                      value={azimuth}
                      onChange={(event) => {
                        setAzimuth(Number(event.target.value));
                        resetCount();
                      }}
                      className="mt-3 h-6 w-full cursor-pointer accent-helios-dark"
                      aria-describedby="azimuth-hint"
                    />
                    <p id="azimuth-hint" className="mt-1 text-xs text-helios-dark/60">
                      180° is due south, 90° east, 270° west.
                    </p>
                  </div>
                </>
              )}
  
              {step === "panels" && (
                <>
                  <div>
                    <p id="layout-mode-label" className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                      Layout mode
                    </p>
                    <div role="group" aria-labelledby="layout-mode-label" className="mt-2 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPaintMode(false);
                          setPaintNotice(null);
                        }}
                        aria-pressed={!paintMode}
                        className={`min-h-[44px] border px-2 text-xs transition ${
                          !paintMode
                            ? "border-helios-dark bg-helios-dark text-helios-slate"
                            : "border-helios-dark/15 text-helios-dark/70 hover:border-helios-gold"
                        }`}
                      >
                        Auto layout
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPaintMode(true);
                          setEditing(null);
                          setPaintNotice(null);
                          resetCount();
                        }}
                        aria-pressed={paintMode}
                        className={`min-h-[44px] border px-2 text-xs transition ${
                          paintMode
                            ? "border-helios-dark bg-helios-dark text-helios-slate"
                            : "border-helios-dark/15 text-helios-dark/70 hover:border-helios-gold"
                        }`}
                      >
                        Paint panels
                      </button>
                    </div>
                    <p className="mt-2 text-xs text-helios-dark/60">
                      {paintMode
                        ? "Click the roof to drop a module at true scale. Click a painted module to remove it."
                        : "Fill the area you selected automatically, then adjust the count."}
                    </p>
                  </div>
  
                  <div>
                    <p id="orientation-label" className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                      Panel orientation
                    </p>
                    <div role="group" aria-labelledby="orientation-label" className="mt-2 grid grid-cols-2 gap-1.5">
                      {(["portrait", "landscape"] as Orientation[]).map((option) => {
                        const active = option === orientation;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => {
                              setOrientation(option);
                              resetCount();
                            }}
                            aria-pressed={active}
                            className={`min-h-[44px] border px-2 text-xs capitalize transition ${
                              active
                                ? "border-helios-dark bg-helios-dark text-helios-slate"
                                : "border-helios-dark/15 text-helios-dark/70 hover:border-helios-gold"
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                  </div>
  
                  <div>
                    <p id="wattage-label" className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                      Panel type
                    </p>
                    <div role="group" aria-labelledby="wattage-label" className="mt-2 grid grid-cols-4 gap-1.5">
                      {PANEL_WATTAGES.map((value) => {
                        const active = value === wattage;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => {
                              setWattage(value);
                              resetCount();
                            }}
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
                      {PANEL_SIZE[wattage].width.toFixed(2)}m × {PANEL_SIZE[wattage].height.toFixed(2)}m,{" "}
                      {wattage}W each.
                    </p>
                    <p className="mt-2 text-xs text-helios-dark/60">
                      Rotation is under the map, next to the panel count.
                    </p>
                  </div>
  
                  {!paintMode && (
                  <div>
                    <span id="panel-count-label" className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                      Panel count
                    </span>
                    <div
                      role="group"
                      aria-labelledby="panel-count-label"
                      className="mt-2 flex items-center justify-between border border-helios-dark/15"
                    >
                      <button
                        type="button"
                        onClick={() => setCountOverride(Math.max(0, count - 1))}
                        disabled={count <= 0}
                        aria-label="Remove one panel"
                        className="grid h-11 w-11 place-items-center text-lg transition hover:text-helios-gold disabled:opacity-30"
                      >
                        -
                      </button>
                      <span className="font-serif text-lg" aria-live="polite">
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCountOverride(Math.min(fitted, count + 1))}
                        disabled={count >= fitted}
                        aria-label="Add one panel"
                        className="grid h-11 w-11 place-items-center text-lg transition hover:text-helios-gold disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>
                    <p className="mt-1 text-xs text-helios-dark/60">
                      {fitted === 0
                        ? "No module fits that area at this size. Try landscape, a smaller module, or a larger area."
                        : `${fitted} fit inside the area you selected.`}
                    </p>
                  </div>
                  )}
  
                  {paintMode && (
                    <div className="border-t border-helios-dark/10 pt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                          Painted panels
                        </span>
                        <span className="font-serif text-lg">{painted.length}</span>
                      </div>
                      <p className="mt-2 text-xs text-helios-dark/60">
                        {painted.length === 0
                          ? "Nothing painted yet. Click once on the roof to place your first module."
                          : `${painted.length} modules at ${wattage}W, ${estimate.kwp.toFixed(
                              2,
                            )} kWp, about ${number.format(estimate.annualKwh)} kWh a year.`}
                      </p>
                      <p className="mt-1 text-xs text-helios-dark/60">
                        A module has to sit fully on the roof, and no two can share the same spot.
                      </p>
                      <button
                        type="button"
                        onClick={() => setPainted([])}
                        disabled={painted.length === 0}
                        className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center rounded-full border border-helios-dark/20 px-4 text-sm transition hover:border-helios-gold disabled:opacity-40"
                      >
                        Clear painted panels
                      </button>
                    </div>
                  )}
  
                </>
              )}
            </div>
  
            <div className="flex items-center justify-between gap-2 border-t border-helios-dark/10 p-4 sm:px-5">
              <button
                type="button"
                onClick={() => setStep(STEPS[Math.max(0, stepIndex - 1)].id)}
                disabled={stepIndex === 0}
                className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-4 text-sm transition hover:border-helios-gold disabled:opacity-30"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(STEPS[Math.min(STEPS.length - 1, stepIndex + 1)].id)}
                disabled={stepIndex === STEPS.length - 1}
                className="inline-flex min-h-[44px] items-center rounded-full bg-helios-dark px-4 text-sm font-medium text-helios-slate transition hover:bg-helios-dark/90 disabled:opacity-30"
              >
                Next
              </button>
            </div>
          </section>
  
          <section aria-labelledby="roof-profile" className="border border-helios-dark/10 bg-helios-surface p-4 sm:p-5">
            <h2 id="roof-profile" className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
              {profile.label} profile
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-helios-dark/75">{profile.description}</p>
  
            <div className="mt-4 flex items-center justify-between border-t border-helios-dark/10 pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">Pitch</p>
              <p className="text-sm font-medium">{profile.pitch}°</p>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-helios-dark/10 pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                Suitability
              </p>
              <p className="text-sm font-medium">{profile.suitability}</p>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-helios-dark/10 pt-3">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                Usable plane
              </p>
              <p className="text-sm font-medium">{Math.round(profile.usable * 100)}%</p>
            </div>
  
            <p className="mt-4 border-l-2 border-helios-gold pl-3 text-sm leading-relaxed text-helios-dark/70">
              <span className="font-medium text-helios-dark">Note: </span>
              {profile.note}
            </p>
          </section>
        </div>
        )}
      </div>
    </div>
    );
  }
