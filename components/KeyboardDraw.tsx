"use client";

import { useRef, type KeyboardEvent } from "react";

type Target = "roof" | "zone";

type Props = {
  target: Target;
  count: number;
  areaM2: number | null;
  hasPlace: boolean;
  onNudge: (northM: number, eastM: number) => void;
  onAdd: () => void;
  onFinish: () => void;
  onUndo: () => void;
  onCancel: () => void;
};

// The pad is a 3 by 3 grid. Each button is at least 44px, and the same moves
// are available from the arrow keys when the grid itself has focus.
const MOVES: Array<{ glyph: string; north: number; east: number; name: string }> = [
  { glyph: "↖", north: 0.5, east: -0.5, name: "north west" },
  { glyph: "↑", north: 0.5, east: 0, name: "north" },
  { glyph: "↗", north: 0.5, east: 0.5, name: "north east" },
  { glyph: "←", north: 0, east: -0.5, name: "west" },
  { glyph: "→", north: 0, east: 0.5, name: "east" },
  { glyph: "↙", north: -0.5, east: -0.5, name: "south west" },
  { glyph: "↓", north: -0.5, east: 0, name: "south" },
  { glyph: "↘", north: -0.5, east: 0.5, name: "south east" },
];

export default function KeyboardDraw({
  target,
  count,
  areaM2,
  hasPlace,
  onNudge,
  onAdd,
  onFinish,
  onUndo,
  onCancel,
}: Props) {
  const label = target === "roof" ? "roof outline" : "panel area";
  const padRef = useRef<HTMLDivElement>(null);

  function onPadKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 2 : 0.5;
    const moves: Record<string, [number, number]> = {
      ArrowUp: [step, 0],
      ArrowDown: [-step, 0],
      ArrowRight: [0, step],
      ArrowLeft: [0, -step],
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      onNudge(move[0], move[1]);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      onAdd();
    }
  }

  return (
    <section
      aria-labelledby="keyboard-draw-heading"
      className="border-t border-helios-dark/10 p-4 sm:p-5"
    >
      <h3
        id="keyboard-draw-heading"
        className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60"
      >
        Draw with the keyboard
      </h3>
      <p id="keyboard-draw-help" className="mt-2 text-xs leading-relaxed text-helios-dark/70">
        The crosshair on the map is the corner that will be added. Arrow keys move it half a metre, or
        two metres with Shift. Enter adds a corner. The same moves are on the buttons if you prefer.
        {!hasPlace && " Search a postcode first so the map sits over your roof."}
      </p>

      <div
        ref={padRef}
        role="group"
        aria-label={`Crosshair for the ${label}`}
        aria-describedby="keyboard-draw-help"
        tabIndex={0}
        onKeyDown={onPadKeyDown}
        onClick={(event) => {
          // Clicking the empty middle cell should hand the arrow keys to the
          // pad, not leave focus on the page. Buttons keep their own focus.
          const clicked = event.target as HTMLElement;
          if (!clicked.closest("button")) padRef.current?.focus();
        }}
        className="mt-3 grid w-[168px] grid-cols-3 gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-helios-dark"
      >
        {[0, 1, 2, 3, -1, 4, 5, 6, 7].map((index) =>
          index === -1 ? (
            <span
              key="step"
              aria-hidden
              className="grid h-11 w-11 place-items-center text-[10px] uppercase tracking-wider text-helios-dark/60"
            >
              0.5 m
            </span>
          ) : (
            <button
              key={MOVES[index].glyph}
              type="button"
              aria-label={`Move crosshair ${MOVES[index].name}`}
              onClick={() => onNudge(MOVES[index].north, MOVES[index].east)}
              className="grid h-11 w-11 place-items-center border border-helios-dark/20 text-lg transition hover:border-helios-gold"
            >
              <span aria-hidden>{MOVES[index].glyph}</span>
            </button>
          ),
        )}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={onAdd}
          className="inline-flex min-h-[44px] items-center rounded-full bg-helios-dark px-4 text-sm font-medium text-helios-slate transition hover:bg-helios-dark/90"
        >
          Add corner
        </button>
        <button
          type="button"
          onClick={onFinish}
          disabled={count < 3}
          className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-4 text-sm transition hover:border-helios-gold disabled:opacity-40"
        >
          Finish shape
        </button>
        <button
          type="button"
          onClick={onUndo}
          disabled={count === 0}
          className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-4 text-sm transition hover:border-helios-gold disabled:opacity-40"
        >
          Undo corner
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex min-h-[44px] items-center rounded-full border border-helios-dark/20 px-4 text-sm transition hover:border-helios-gold"
        >
          Stop drawing
        </button>
      </div>

      <p className="mt-2 text-xs text-helios-dark/60">
        {count === 0
          ? "No corners placed yet."
          : `${count} corner${count === 1 ? "" : "s"} placed${
              areaM2 !== null ? `, ${areaM2.toFixed(1)} m²` : ""
            }.`}
      </p>
    </section>
  );
}
