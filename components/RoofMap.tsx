"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type * as LeafletNS from "leaflet";
import type { LatLng } from "@/lib/roof-design";
import type { Footprint } from "@/lib/roofs";

export type MapBounds = { south: number; west: number; north: number; east: number; zoom: number };
type Focus = { lat: number; lng: number; zoom: number; nonce: number };
type Target = "roof" | "zone";

type Props = {
  roof: LatLng[];
  zone: LatLng[];
  panels: LatLng[][];
  paintedPanels: LatLng[][];
  paintMode: boolean;
  footprints: Footprint[];
  selectedFootprintId: string | null;
  editing: Target | null;
  // Position of the keyboard crosshair while a shape is being drawn.
  cursor?: LatLng | null;
  focus: Focus | null;
  fitBounds: { ring: LatLng[]; nonce: number } | null;
  onAddPoint: (target: Target, point: LatLng) => void;
  onMovePoint: (target: Target, index: number, point: LatLng) => void;
  onRemovePoint: (target: Target, index: number) => void;
  onPaintPanel: (point: LatLng) => void;
  onRemovePanel: (index: number) => void;
  onFinishDraw: () => void;
  onSelectFootprint: (id: string) => void;
  onBoundsChange: (bounds: MapBounds) => void;
  rotation: number;
  azimuth: number;
  onRotate: (rotation: number) => void;
  // Place and street names drawn over the imagery. On by default, because a
  // satellite view alone leaves a household guessing which town they are in.
  showLabels: boolean;
};

const M_PER_DEG_LAT = 110574;

function centroidOf(ring: LatLng[]): LatLng {
  return {
    lat: ring.reduce((sum, point) => sum + point.lat, 0) / ring.length,
    lng: ring.reduce((sum, point) => sum + point.lng, 0) / ring.length,
  };
}

function bearingBetween(a: LatLng, b: LatLng): number {
  const dx = (b.lng - a.lng) * 111320 * Math.cos((a.lat * Math.PI) / 180);
  const dy = (b.lat - a.lat) * M_PER_DEG_LAT;
  return ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
}

function offsetMetres(origin: LatLng, bearing: number, distance: number): LatLng {
  const rad = (bearing * Math.PI) / 180;
  return {
    lat: origin.lat + (Math.cos(rad) * distance) / M_PER_DEG_LAT,
    lng:
      origin.lng + (Math.sin(rad) * distance) / (111320 * Math.cos((origin.lat * Math.PI) / 180)),
  };
}

// A grid repeats every 90 degrees, so the offset to the nearest edge is folded
// into -45 to 45.
function foldRotation(degrees: number): number {
  const folded = ((degrees % 90) + 90) % 90;
  return Math.round(folded > 45 ? folded - 90 : folded);
}

function angleApart(a: number, b: number): number {
  const diff = Math.abs((((a - b) % 90) + 90) % 90);
  return Math.min(diff, 90 - diff);
}

const TILE_URL =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
// Esri's reference layers draw place and street names as transparent tiles over
// the imagery. They stay separate layers so the household can turn them off.
const LABEL_TILE_URLS = [
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}",
  "https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}",
];
const GOLD = "#D4AF37";
const ZONE_COLOUR = "#7dd3a0";

const icon = (colour: string) =>
  `display:block;width:16px;height:16px;border-radius:9999px;background:${colour};border:2px solid #0A0A0A;box-shadow:0 0 0 1px rgba(245,245,245,0.85)`;

export default function RoofMap({
  roof,
  zone,
  panels,
  paintedPanels,
  paintMode,
  footprints,
  selectedFootprintId,
  editing,
  cursor = null,
  focus,
  fitBounds,
  onAddPoint,
  onMovePoint,
  onRemovePoint,
  onPaintPanel,
  onRemovePanel,
  onFinishDraw,
  onSelectFootprint,
  onBoundsChange,
  rotation,
  azimuth,
  onRotate,
  showLabels,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [leaflet, setLeaflet] = useState<typeof LeafletNS | null>(null);
  const mapRef = useRef<LeafletNS.Map | null>(null);
  const roofRef = useRef<LeafletNS.LayerGroup | null>(null);
  const zoneRef = useRef<LeafletNS.LayerGroup | null>(null);
  const panelRef = useRef<LeafletNS.LayerGroup | null>(null);
  const paintedRef = useRef<LeafletNS.LayerGroup | null>(null);
  const cursorRef = useRef<LeafletNS.LayerGroup | null>(null);
  const footprintRef = useRef<LeafletNS.LayerGroup | null>(null);
  const rotateRef = useRef<LeafletNS.LayerGroup | null>(null);
  const handleRef = useRef<LeafletNS.Marker | null>(null);
  const handleLineRef = useRef<LeafletNS.Polyline | null>(null);
  const labelLayersRef = useRef<LeafletNS.TileLayer[]>([]);
  const placeHandleRef = useRef<(() => void) | null>(null);
  const draggingHandle = useRef(false);

  const rotateStateRef = useRef({ azimuth, rotation });
  useEffect(() => {
    rotateStateRef.current = { azimuth, rotation };
  }, [azimuth, rotation]);

  const rotateHandler = useRef(onRotate);
  useEffect(() => {
    rotateHandler.current = onRotate;
  }, [onRotate]);

  // Callbacks live in a ref so the map never needs rebinding on re-render.
  const handlers = useRef({
    onAddPoint,
    onMovePoint,
    onRemovePoint,
    onPaintPanel,
    onRemovePanel,
    onFinishDraw,
    onSelectFootprint,
    onBoundsChange,
  });
  useEffect(() => {
    handlers.current = {
      onAddPoint,
      onMovePoint,
      onRemovePoint,
      onPaintPanel,
      onRemovePanel,
      onFinishDraw,
      onSelectFootprint,
      onBoundsChange,
    };
  });

  // Current outlines, so the click handler can tell whether a click lands back
  // on the first corner and should close the shape.
  const pointsRef = useRef({ roof, zone });
  useEffect(() => {
    pointsRef.current = { roof, zone };
  }, [roof, zone]);

  const paintRef = useRef(paintMode);
  useEffect(() => {
    paintRef.current = paintMode;
  }, [paintMode]);

  const editingRef = useRef(editing);
  useEffect(() => {
    editingRef.current = editing;
  }, [editing]);

  useEffect(() => {
    let disposed = false;
    let map: LeafletNS.Map | null = null;

    (async () => {
      const module = (await import("leaflet")) as unknown as { default: typeof LeafletNS };
      const L = module.default;
      if (disposed || !containerRef.current) return;

      map = L.map(containerRef.current, {
        center: [54.4, -2.6],
        zoom: 6,
        scrollWheelZoom: true,
        // Instant zoom: a wheel notch lands on the new level straight away
        // instead of easing through tiles.
        zoomAnimation: false,
        zoomControl: true,
      });

      L.tileLayer(TILE_URL, {
        maxZoom: 20,
        maxNativeZoom: 19,
        attribution:
          '&copy; <a href="https://www.esri.com/" target="_blank" rel="noreferrer">ESRI</a> imagery and labels | &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors | Helios UK',
      }).addTo(map);

      // Built here and added by the visibility effect below, which also runs
      // once on mount.
      labelLayersRef.current = LABEL_TILE_URLS.map((url) =>
        L.tileLayer(url, { maxZoom: 20, maxNativeZoom: 19 }),
      );

      L.control.scale({ imperial: false, position: "bottomright" }).addTo(map);

      footprintRef.current = L.layerGroup().addTo(map);
      roofRef.current = L.layerGroup().addTo(map);
      zoneRef.current = L.layerGroup().addTo(map);
      panelRef.current = L.layerGroup().addTo(map);
      paintedRef.current = L.layerGroup().addTo(map);
      cursorRef.current = L.layerGroup().addTo(map);
      rotateRef.current = L.layerGroup().addTo(map);

      map.on("click", (event: LeafletNS.LeafletMouseEvent) => {
        // Zoom buttons, the scale bar and corner handles are not map clicks.
        // Without this, zooming while drawing drops a corner under the button.
        const origin = event.originalEvent?.target as Element | null;
        if (origin?.closest?.(".leaflet-control, .leaflet-marker-icon")) return;

        const target = editingRef.current;
        if (target) {
          const ring = target === "roof" ? pointsRef.current.roof : pointsRef.current.zone;
          if (ring.length >= 3) {
            const first = map!.latLngToContainerPoint([ring[0].lat, ring[0].lng]);
            if (first.distanceTo(event.containerPoint) <= 14) {
              handlers.current.onFinishDraw();
              return;
            }
          }
          handlers.current.onAddPoint(target, { lat: event.latlng.lat, lng: event.latlng.lng });
          return;
        }
        if (paintRef.current) {
          handlers.current.onPaintPanel({ lat: event.latlng.lat, lng: event.latlng.lng });
        }
      });

      map.on("moveend", () => {
        if (!map) return;
        const bounds = map.getBounds();
        handlers.current.onBoundsChange({
          south: bounds.getSouth(),
          west: bounds.getWest(),
          north: bounds.getNorth(),
          east: bounds.getEast(),
          zoom: map.getZoom(),
        });
      });

      mapRef.current = map;
      setLeaflet(L);
      window.setTimeout(() => map?.invalidateSize(), 200);
    })();

    return () => {
      disposed = true;
      map?.remove();
      mapRef.current = null;
      roofRef.current = null;
      zoneRef.current = null;
      panelRef.current = null;
      paintedRef.current = null;
      cursorRef.current = null;
      footprintRef.current = null;
      rotateRef.current = null;
      handleRef.current = null;
      handleLineRef.current = null;
      placeHandleRef.current = null;
      labelLayersRef.current = [];
    };
  }, []);

  // Labels belong over the imagery but under the roof outlines, so a street name
  // can never cover a panel.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || labelLayersRef.current.length === 0) return;
    for (const layer of labelLayersRef.current) {
      if (showLabels) layer.addTo(map);
      else map.removeLayer(layer);
    }
  }, [showLabels, leaflet]);

  // Detected building outlines.
  useEffect(() => {
    if (!leaflet || !footprintRef.current) return;
    const group = footprintRef.current;
    group.clearLayers();

    footprints.forEach((footprint) => {
      const selected = footprint.id === selectedFootprintId;
      const polygon = leaflet.polygon(
        footprint.ring.map((point) => [point.lat, point.lng] as [number, number]),
        {
          color: selected ? GOLD : "#F5F5F5",
          weight: selected ? 3 : 1.5,
          dashArray: selected ? undefined : "5 5",
          fillColor: GOLD,
          fillOpacity: selected ? 0.16 : 0.06,
          interactive: !editing,
        },
      );
      if (!editing) {
        polygon.on("click", () => handlers.current.onSelectFootprint(footprint.id));
      }
      polygon.addTo(group);
    });
  }, [leaflet, footprints, selectedFootprintId, editing]);

  // Roof outline plus corner handles when it is the thing being edited.
  useEffect(() => {
    if (!leaflet || !roofRef.current) return;
    const group = roofRef.current;
    group.clearLayers();
    if (roof.length === 0) return;

    const latlngs = roof.map((point) => [point.lat, point.lng] as [number, number]);

    if (roof.length >= 3) {
      leaflet
        .polygon(latlngs, {
          color: GOLD,
          weight: 2,
          dashArray: "6 4",
          fillColor: GOLD,
          fillOpacity: 0.06,
        })
        .addTo(group);
    } else {
      leaflet.polyline(latlngs, { color: GOLD, weight: 2, dashArray: "6 4" }).addTo(group);
    }

    if (editing !== "roof") return;

    const handle = leaflet.divIcon({
      className: "",
      html: `<span style="${icon("#F5F5F5")}"></span>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    roof.forEach((point, index) => {
      const marker = leaflet.marker([point.lat, point.lng], {
        icon: handle,
        draggable: true,
        keyboard: true,
        title: `Roof corner ${index + 1}. Drag to move, right-click to remove.`,
        alt: `Roof corner ${index + 1}`,
        zIndexOffset: 900,
      });
      marker.on("dragend", () => {
        const moved = marker.getLatLng();
        handlers.current.onMovePoint("roof", index, { lat: moved.lat, lng: moved.lng });
      });
      marker.on("contextmenu", () => handlers.current.onRemovePoint("roof", index));
      marker.addTo(group);
    });
  }, [leaflet, roof, editing]);

  // Panel zone: the part of the roof the array may occupy.
  useEffect(() => {
    if (!leaflet || !zoneRef.current) return;
    const group = zoneRef.current;
    group.clearLayers();
    if (zone.length === 0) return;

    const latlngs = zone.map((point) => [point.lat, point.lng] as [number, number]);

    if (zone.length >= 3) {
      leaflet
        .polygon(latlngs, {
          color: ZONE_COLOUR,
          weight: 2,
          fillColor: ZONE_COLOUR,
          fillOpacity: 0.1,
        })
        .addTo(group);
    } else {
      leaflet.polyline(latlngs, { color: ZONE_COLOUR, weight: 2 }).addTo(group);
    }

    if (editing !== "zone") return;

    const handle = leaflet.divIcon({
      className: "",
      html: `<span style="${icon(GOLD)}"></span>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    zone.forEach((point, index) => {
      const marker = leaflet.marker([point.lat, point.lng], {
        icon: handle,
        draggable: true,
        keyboard: true,
        title: `Area corner ${index + 1}. Drag to move, right-click to remove.`,
        alt: `Area corner ${index + 1}`,
        zIndexOffset: 1000,
      });
      marker.on("dragend", () => {
        const moved = marker.getLatLng();
        handlers.current.onMovePoint("zone", index, { lat: moved.lat, lng: moved.lng });
      });
      marker.on("contextmenu", () => handlers.current.onRemovePoint("zone", index));
      marker.addTo(group);
    });
  }, [leaflet, zone, editing]);

  // Panel rectangles.
  useEffect(() => {
    if (!leaflet || !panelRef.current) return;
    const group = panelRef.current;
    group.clearLayers();

    panels.forEach((panel) => {
      leaflet
        .polygon(
          panel.map((point) => [point.lat, point.lng] as [number, number]),
          { color: "#0A0A0A", weight: 1, fillColor: GOLD, fillOpacity: 0.62 },
        )
        .addTo(group);
    });
  }, [leaflet, panels]);

  // Manually painted modules. Clicking one removes it, so the click must not
  // bubble to the map or it would paint a fresh panel on the same spot.
  useEffect(() => {
    if (!leaflet || !paintedRef.current) return;
    const group = paintedRef.current;
    group.clearLayers();

    paintedPanels.forEach((ring, index) => {
      leaflet
        .polygon(
          ring.map((point) => [point.lat, point.lng] as [number, number]),
          {
            color: "#0A0A0A",
            weight: 1,
            fillColor: GOLD,
            fillOpacity: 0.72,
            bubblingMouseEvents: false,
          },
        )
        .on("click", () => handlers.current.onRemovePanel(index))
        .addTo(group);
    });
  }, [leaflet, paintedPanels]);

  // Crosshair for keyboard drawing. It is not interactive: the arrow keys and
  // the buttons in the drawing panel move it, never the pointer.
  useEffect(() => {
    if (!leaflet || !cursorRef.current) return;
    const group = cursorRef.current;
    group.clearLayers();
    if (!cursor) return;

    const crosshair = leaflet.divIcon({
      className: "",
      html: `<span style="display:block;width:26px;height:26px;border-radius:9999px;border:2px solid #0A0A0A;background:radial-gradient(circle,${GOLD} 0 4px,rgba(212,175,55,0.35) 5px 100%);box-shadow:0 0 0 2px rgba(245,245,245,0.9)"></span>`,
      iconSize: [26, 26],
      iconAnchor: [13, 13],
    });

    leaflet
      .marker([cursor.lat, cursor.lng], {
        icon: crosshair,
        interactive: false,
        keyboard: false,
        zIndexOffset: 1200,
      })
      .addTo(group);

    // Keep the crosshair in view, but only move the map when it nears an edge,
    // so the corners already placed stay where the user left them.
    const map = mapRef.current;
    if (!map) return;
    const point = map.latLngToContainerPoint([cursor.lat, cursor.lng]);
    const size = map.getSize();
    const margin = 70;
    if (
      point.x < margin ||
      point.y < margin ||
      point.x > size.x - margin ||
      point.y > size.y - margin
    ) {
      map.panTo([cursor.lat, cursor.lng], { animate: false });
    }
  }, [leaflet, cursor]);

  // Drag handle for turning the array. It sits on the axis the rows run along,
  // so the line on the map is the line the panels follow, and on release it
  // snaps to a roof edge when it is within five degrees of one.
  useEffect(() => {
    if (!leaflet || !rotateRef.current) return;
    const group = rotateRef.current;
    group.clearLayers();
    handleRef.current = null;
    handleLineRef.current = null;
    placeHandleRef.current = null;

    const ring = zone.length >= 3 ? zone : roof;
    if (ring.length < 3 || editing) return;

    const centre = centroidOf(ring);
    const reach = Math.max(
      6,
      ...ring.map((point) => {
        const dx = (point.lng - centre.lng) * 111320 * Math.cos((centre.lat * Math.PI) / 180);
        const dy = (point.lat - centre.lat) * M_PER_DEG_LAT;
        return Math.hypot(dx, dy) * 1.05;
      }),
    );

    const handleIcon = leaflet.divIcon({
      className: "",
      html: `<span style="display:grid;place-items:center;width:30px;height:30px;border-radius:9999px;background:${GOLD};border:2px solid #0A0A0A;box-shadow:0 0 0 2px rgba(245,245,245,0.9)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0A0A0A" stroke-width="2.5" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/></svg></span>`,
      iconSize: [30, 30],
      iconAnchor: [15, 15],
    });

    const marker = leaflet.marker([centre.lat, centre.lng], {
      icon: handleIcon,
      draggable: true,
      keyboard: false,
      title: "Drag to turn the array",
      alt: "Drag to turn the array",
      zIndexOffset: 1400,
    });

    const line = leaflet.polyline(
      [
        [centre.lat, centre.lng],
        [centre.lat, centre.lng],
      ],
      { color: GOLD, weight: 1.5, dashArray: "4 4", interactive: false },
    );

    const place = () => {
      const { azimuth: current, rotation: currentRotation } = rotateStateRef.current;
      const point = offsetMetres(centre, current + currentRotation, reach);
      marker.setLatLng([point.lat, point.lng]);
      line.setLatLngs([
        [centre.lat, centre.lng],
        [point.lat, point.lng],
      ]);
    };

    placeHandleRef.current = place;
    place();

    marker.on("dragstart", () => {
      draggingHandle.current = true;
    });
    marker.on("drag", () => {
      const moved = marker.getLatLng();
      const bearing = bearingBetween(centre, moved);
      rotateHandler.current(foldRotation(bearing - rotateStateRef.current.azimuth));
    });
    marker.on("dragend", () => {
      const moved = marker.getLatLng();
      let target = bearingBetween(centre, moved);
      let nearest = 5;
      ring.forEach((point, index) => {
        const edge = bearingBetween(point, ring[(index + 1) % ring.length]);
        const apart = angleApart(target, edge);
        if (apart < nearest) {
          nearest = apart;
          target = edge;
        }
      });
      rotateHandler.current(foldRotation(target - rotateStateRef.current.azimuth));
      draggingHandle.current = false;
      place();
    });

    marker.addTo(group);
    line.addTo(group);
    handleRef.current = marker;
    handleLineRef.current = line;
  }, [leaflet, roof, zone, editing]);

  // Keep the handle on the grid axis as the angle changes from the buttons or
  // the slider, but never while the handle itself is being dragged.
  useEffect(() => {
    if (draggingHandle.current) return;
    placeHandleRef.current?.();
  }, [azimuth, rotation]);

  // `leaflet` is a dependency on purpose: on a cold load the map does not exist
  // yet when a search sets focus, and without this the move would be skipped
  // and never retried.
  useEffect(() => {
    if (!focus || !leaflet || !mapRef.current) return;
    mapRef.current.setView([focus.lat, focus.lng], focus.zoom, { animate: false });
  }, [focus, leaflet]);

  useEffect(() => {
    if (!fitBounds || !leaflet || !mapRef.current || fitBounds.ring.length < 3) return;
    const bounds = leaflet.latLngBounds(
      fitBounds.ring.map((point) => [point.lat, point.lng] as [number, number]),
    );
    mapRef.current.fitBounds(bounds, { padding: [48, 48], maxZoom: 19, animate: false });
  }, [fitBounds, leaflet]);

  return (
    <div className={`h-full w-full ${editing || paintMode ? "cursor-crosshair" : ""}`}>
      <div ref={containerRef} className="h-full w-full" aria-label="Roof map" role="region" />
    </div>
  );
}
