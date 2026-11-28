"use client";

import { useEffect, useId, useRef, useState } from "react";
import { focusSelected, trapTab } from "@/lib/focus-trap";
import { DEFAULT_THEME, THEME_IDS, THEME_STORAGE_KEY, type ThemeId } from "@/lib/theme";

const THEMES: Array<{
  id: ThemeId;
  label: string;
  note: string;
  swatch: [string, string, string];
}> = [
  {
    id: "helios",
    label: "Helios",
    note: "Black and gold on soft grey, the house default",
    swatch: ["#0A0A0A", "#D4AF37", "#E7E7E7"],
  },
  { id: "light", label: "Light", note: "White paper, stronger gold", swatch: ["#111111", "#B08018", "#FFFFFF"] },
  { id: "dark", label: "Dark", note: "Night reading", swatch: ["#F0EEE8", "#E4BE50", "#0C0C0D"] },
  {
    id: "contrast",
    label: "Accessibility",
    note: "High contrast, larger text, underlined links",
    swatch: ["#000000", "#663E00", "#FFFFFF"],
  },
  { id: "future", label: "Future", note: "Teal light on deep navy", swatch: ["#E2FCFF", "#40E8D0", "#06141A"] },
  { id: "ember", label: "Ember", note: "Black and orange", swatch: ["#FAF3EC", "#F05A00", "#0E0A08"] },
];

export default function ThemeSwitcher() {
  const id = useId();
  const panelId = `${id}-themes`;
  const [theme, setTheme] = useState<ThemeId>(DEFAULT_THEME);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Apply the saved choice on mount and follow a change made in another tab.
  // localStorage is read first: a failed hydration can restart the client
  // render and drop the attribute the boot script applied, so the attribute
  // alone is not a reliable record of the choice.
  useEffect(() => {
    function apply(next: string | null) {
      if (next && (THEME_IDS as readonly string[]).includes(next)) {
        document.documentElement.setAttribute("data-theme", next);
        setTheme(next as ThemeId);
      }
    }
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      // Storage disabled: fall back to whatever the boot script applied.
    }
    apply(stored ?? document.documentElement.getAttribute("data-theme"));
    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY) apply(event.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Focus lands on the theme in use, so a keyboard user starts from the tick
  // rather than the top of the list. Tab stays inside the panel.
  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() =>
      focusSelected(panelRef.current, 'button[aria-pressed="true"]'),
    );
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }
      trapTab(event, panelRef.current);
    };
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  function applyTheme(next: ThemeId) {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Private mode with storage disabled still gets the theme for this page.
    }
    setOpen(false);
    buttonRef.current?.focus();
  }

  const active = THEMES.find((candidate) => candidate.id === theme) ?? THEMES[0];

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-expanded={open}
        aria-controls={panelId}
        className="inline-flex h-11 min-w-[44px] items-center gap-2 border border-helios-dark/20 px-2.5 text-helios-dark/80 transition hover:border-helios-gold hover:text-helios-dark"
      >
        <span
          aria-hidden
          className="h-4 w-4 shrink-0 rounded-full border border-helios-dark/30"
          style={{
            background: `conic-gradient(${active.swatch[1]} 0 50%, ${active.swatch[0]} 50% 100%)`,
          }}
        />
        <span className="hidden text-xs font-medium sm:inline">Theme</span>
        <span className="sr-only">Change colour theme. Current theme: {active.label}.</span>
        <span aria-hidden className="text-[9px] opacity-60">
          ▾
        </span>
      </button>

      {open && (
        <div
          ref={panelRef}
          id={panelId}
          role="group"
          aria-label="Colour theme"
          className="absolute right-0 top-full z-50 mt-2 w-[17rem] border border-helios-dark/15 bg-helios-surface p-1.5 shadow-xl"
        >
          <p className="px-2 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
            Colour theme
          </p>
          <ul>
            {THEMES.map((option) => {
              const selected = option.id === theme;
              return (
                <li key={option.id}>
                  <button
                    type="button"
                    onClick={() => applyTheme(option.id)}
                    aria-pressed={selected}
                    className={`flex w-full items-center gap-3 px-2 py-2 text-left transition-colors hover:bg-helios-dark/5 ${
                      selected ? "bg-helios-dark/5" : ""
                    }`}
                  >
                    <span
                      aria-hidden
                      className="flex h-6 w-6 shrink-0 overflow-hidden rounded-full border border-helios-dark/20"
                    >
                      {option.swatch.map((colour) => (
                        <span key={colour} className="h-full flex-1" style={{ background: colour }} />
                      ))}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm text-helios-dark">{option.label}</span>
                      <span className="block text-[11px] leading-snug text-helios-dark/60">{option.note}</span>
                    </span>
                    {selected && (
                      <span aria-hidden className="ml-auto text-sm text-helios-gold">
                        ✓
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="border-t border-helios-dark/10 px-2 pb-1 pt-2 text-[10px] leading-relaxed text-helios-dark/60">
            Saved on this device. No account, no tracking.
          </p>
        </div>
      )}
    </div>
  );
}
