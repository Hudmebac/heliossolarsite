"use client";

import { distanceMetres, type LatLng } from "@/lib/roof-design";

type Props = {
  target: "roof" | "zone";
  ring: LatLng[];
  onRemove: (index: number) => void;
};

// A detected building is the whole footprint, including the plane on the far
// side of the ridge. Listing the corners with an edge length and a remove
// button means an outline can be trimmed back to the plane in use without
// starting the drawing again.
export default function CornerEditor({ target, ring, onRemove }: Props) {
  const label = target === "roof" ? "roof outline" : "panel area";

  return (
    <section
      aria-labelledby="corner-list-heading"
      className="border-t border-helios-dark/10 p-4 sm:p-5"
    >
      <h3
        id="corner-list-heading"
        className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60"
      >
        Corners
      </h3>
      <p className="mt-2 text-xs leading-relaxed text-helios-dark/70">
        {ring.length} placed on the {label}. Drag a corner on the map to move it, or remove one here.
        Removing a corner leaves the others where they are, so a whole-footprint outline can be trimmed
        back to the single plane you will use. Add corners by clicking the map, or with the keyboard
        controls below.
      </p>

      <ul className="mt-3 divide-y divide-helios-dark/10">
        {ring.map((point, index) => {
          const previous = (index + ring.length - 1) % ring.length;
          const edge = distanceMetres(point, ring[previous]);
          return (
            <li key={index} className="flex items-center justify-between gap-3 py-1.5">
              <span className="text-xs text-helios-dark/80">
                Corner {index + 1}
                <span className="text-helios-dark/60">
                  {" "}
                  · {edge.toFixed(1)} m from corner {previous + 1}
                </span>
              </span>
              <button
                type="button"
                onClick={() => onRemove(index)}
                aria-label={`Remove corner ${index + 1}`}
                className="min-h-[44px] border border-helios-dark/20 px-3 text-xs transition hover:border-red-700 hover:text-red-800"
              >
                Remove
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
