"use client";

import { useEffect, useId, useState } from "react";

// Electricity use is quoted in kWh a year, but bills show a month or a day, and
// a smart meter shows a day. The model stays annual; this control converts at
// the edge so the number inside behaves exactly as before.

type Unit = "year" | "month" | "day";

const FACTORS: Record<Unit, number> = { year: 1, month: 12, day: 365 };
const UNITS: { id: Unit; label: string; suffix: string }[] = [
  { id: "year", label: "Year", suffix: "kWh a year" },
  { id: "month", label: "Month", suffix: "kWh a month" },
  { id: "day", label: "Day", suffix: "kWh a day" },
];

const MIN_ANNUAL = 100;
const MAX_ANNUAL = 30000;

function displayValue(annualKwh: number, factor: number): string {
  return String(Math.round((annualKwh / factor) * 10) / 10);
}

const plain = new Intl.NumberFormat("en-GB");

export type UsagePreset = { kwh: number; label: string };

export default function UsageEntry({
  id,
  label = "Electricity use",
  annualKwh,
  onChange,
  presets,
  hint,
  className = "",
}: {
  id: string;
  label?: string;
  annualKwh: number;
  onChange: (annualKwh: number) => void;
  presets?: UsagePreset[];
  hint?: React.ReactNode;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const inputId = `${id}-${uid}`;
  const [unit, setUnit] = useState<Unit>("year");
  const factor = FACTORS[unit];
  const [draft, setDraft] = useState(() => displayValue(annualKwh, FACTORS.year));
  const unitInfo = UNITS.find((option) => option.id === unit) ?? UNITS[0];

  // Rewrite the field only when the annual figure no longer matches what the
  // field says, so a value set elsewhere (a preset, the URL) shows up, while
  // half-typed text such as "0." is left alone.
  useEffect(() => {
    const parsed = Number(draft.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const implied = Math.round(parsed * factor);
    if (implied !== annualKwh) setDraft(displayValue(annualKwh, factor));
  }, [annualKwh, factor, draft]);

  function typeValue(next: string) {
    setDraft(next);
    const parsed = Number(next.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const annual = Math.min(MAX_ANNUAL, Math.max(MIN_ANNUAL, Math.round(parsed * factor)));
    onChange(annual);
  }

  function restore() {
    const parsed = Number(draft.replace(",", "."));
    if (!Number.isFinite(parsed) || parsed <= 0) setDraft(displayValue(annualKwh, factor));
  }

  const matchingPreset = presets?.find((preset) => preset.kwh === annualKwh);

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={inputId} className="text-xs text-helios-dark/70">
          {label}
        </label>
        <output htmlFor={inputId} className="font-serif text-base">
          {plain.format(annualKwh)} kWh a year
        </output>
      </div>

      {presets && presets.length > 0 ? (
        <div className="mt-2">
          <label htmlFor={`${inputId}-preset`} className="text-[11px] text-helios-dark/60">
            Typical household
          </label>
          <select
            id={`${inputId}-preset`}
            value={matchingPreset ? String(matchingPreset.kwh) : "custom"}
            onChange={(event) => {
              if (event.target.value !== "custom") onChange(Number(event.target.value));
            }}
            className="mt-1 h-11 w-full border border-helios-dark/15 bg-helios-surface px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark sm:text-sm"
          >
            {presets.map((preset) => (
              <option key={preset.kwh} value={preset.kwh}>
                {preset.label}
              </option>
            ))}
            <option value="custom">Custom figure</option>
          </select>
        </div>
      ) : null}

      <div
        role="group"
        aria-label="Enter usage as"
        className="mt-2 grid grid-cols-3 border border-helios-dark/15"
      >
        {UNITS.map((option, index) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={unit === option.id}
            onClick={() => setUnit(option.id)}
            className={`h-11 text-xs transition ${
              index > 0 ? "border-l border-helios-dark/15" : ""
            } ${
              unit === option.id
                ? "bg-helios-dark text-helios-slate"
                : "text-helios-dark/70 hover:bg-helios-dark/5"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="mt-2 flex items-stretch border border-helios-dark/15">
        <input
          id={inputId}
          type="text"
          inputMode="decimal"
          value={draft}
          onChange={(event) => typeValue(event.target.value)}
          onBlur={restore}
          aria-describedby={hint ? `${inputId}-hint` : undefined}
          className="h-11 w-full min-w-0 bg-helios-surface px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark sm:text-sm"
        />
        <span className="grid place-items-center whitespace-nowrap border-l border-helios-dark/15 px-3 text-xs text-helios-dark/60">
          {unitInfo.suffix}
        </span>
      </div>

      {hint ? (
        <p id={`${inputId}-hint`} className="mt-1 text-xs leading-relaxed text-helios-dark/60">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
