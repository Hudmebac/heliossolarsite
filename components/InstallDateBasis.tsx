"use client";

import { ENERGY } from "@/lib/energy";

// One install-date basis for the calculator, the roof designer and the
// simulator. The 0% VAT relief on installed panels and batteries runs to
// 31 March 2027 (HMRC VAT Notice 708/6, section 2.19), so today's price is
// tax-free and the 5% after that date is a switch, not a guess about when
// someone buys.
export default function InstallDateBasis({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-helios-dark/70">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-helios-dark"
      />
      <span>
        Installing from {ENERGY.vatRateFrom}, when the 0% VAT relief ends: adds{" "}
        {Math.round(ENERGY.vatAfterRelief * 100)}% to the capital cost and moves the payback with it.
      </span>
    </label>
  );
}
