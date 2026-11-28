"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import CompassDial from "./CompassDial";
import PitchDiagram from "./PitchDiagram";
import UsageEntry from "./UsageEntry";
import { bearingLabel } from "@/lib/roof-design";
import {
  BATTERY_SIZES,
  ELECTRIC_USAGE_HINT,
  ELECTRIC_USAGE_PRESETS,
  ENERGY,
  GAS_USAGE_HINT,
  GAS_USAGE_PRESETS,
  MONTH_IDS,
  MONTH_LABELS,
  TARIFFS,
  batteryCost as batteryCostFor,
  batteryPaybackWithReplacement,
  batteryPaybackYears,
  batterySweep,
  modelSystem,
  paybackYears,
  recommendedBattery,
  simulateAverageDay,
  simulateYear,
  systemCost,
  usageWhenSwitchingHeating,
  type MonthId,
  type TariffId,
} from "@/lib/energy";
import { GRANTS } from "@/lib/solar-calculator";
import InstallDateBasis from "./InstallDateBasis";

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("en-GB");

type ProfileId = MonthId | "q1" | "q2" | "q3" | "q4" | "year";

const QUARTER_MONTHS: Record<"q1" | "q2" | "q3" | "q4", MonthId[]> = {
  q1: ["jan", "feb", "mar"],
  q2: ["apr", "may", "jun"],
  q3: ["jul", "aug", "sep"],
  q4: ["oct", "nov", "dec"],
};

const PROFILE_LABELS: Record<ProfileId, string> = {
  ...MONTH_LABELS,
  q1: "Q1 average (Jan to Mar)",
  q2: "Q2 average (Apr to Jun)",
  q3: "Q3 average (Jul to Sep)",
  q4: "Q4 average (Oct to Dec)",
  year: "Year average",
};

function profilePeriods(profile: ProfileId): MonthId[] {
  if (profile === "year") return MONTH_IDS;
  if (profile === "q1" || profile === "q2" || profile === "q3" || profile === "q4") {
    return QUARTER_MONTHS[profile];
  }
  return [profile];
}

function ProfileChart({ profile, input }: { profile: ProfileId; input: Parameters<typeof simulateAverageDay>[0] }) {
  const day = useMemo(() => simulateAverageDay(input, profilePeriods(profile)), [input, profile]);

  const width = 720;
  const height = 240;
  const padL = 36;
  const padR = 38;
  const padT = 16;
  const padB = 28;

  const peakKw = Math.max(
    0.5,
    ...day.slots.map((slot) => Math.max(slot.solarKw, slot.loadKw)),
  );
  const x = (index: number) => padL + (index / (day.slots.length - 1)) * (width - padL - padR);
  const yKw = (value: number) => padT + (1 - value / peakKw) * (height - padT - padB);
  const ySoc = (value: number) => padT + (1 - value / 100) * (height - padT - padB);
  const base = height - padB;

  const solarPath =
    `M ${x(0)} ${base} ` +
    day.slots.map((slot, index) => `L ${x(index).toFixed(1)} ${yKw(slot.solarKw).toFixed(1)}`).join(" ") +
    ` L ${x(day.slots.length - 1)} ${base} Z`;

  const loadPath = day.slots
    .map((slot, index) => `${index === 0 ? "M" : "L"} ${x(index).toFixed(1)} ${yKw(slot.loadKw).toFixed(1)}`)
    .join(" ");

  const socPath = day.slots
    .map((slot, index) => `${index === 0 ? "M" : "L"} ${x(index).toFixed(1)} ${ySoc(slot.socPct).toFixed(1)}`)
    .join(" ");

  const hourLabels = [0, 6, 12, 18, 24, 30, 36, 42, 47];

  return (
    <figure className="mt-4">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label={`${PROFILE_LABELS[profile]}. Peak solar ${peakKw.toFixed(
          1,
        )} kilowatts, ${Math.round(day.solarKwh)} kilowatt hours generated, ${Math.round(
          day.loadKwh,
        )} kilowatt hours used.`}
      >
        <line className="chart-axis" x1={padL} y1={base} x2={width - padR} y2={base} />
        {[0, 0.5, 1].map((fraction) => (
          <line
            key={fraction}
            className="chart-grid"
            x1={padL}
            y1={yKw(peakKw * fraction)}
            x2={width - padR}
            y2={yKw(peakKw * fraction)}
          />
        ))}

        <path className="chart-solar" d={solarPath} strokeWidth="1.5" />
        <path className="chart-load" d={loadPath} fill="none" strokeWidth="2" />
        <path className="chart-soc" d={socPath} fill="none" strokeWidth="1.5" strokeDasharray="4 3" />

        {hourLabels.map((slot) => (
          <text
            key={slot}
            x={x(slot)}
            y={height - 8}
            textAnchor="middle"
            fontSize="9"
            className="chart-label"
          >
            {`${String(Math.floor(slot / 2)).padStart(2, "0")}:00`}
          </text>
        ))}

        <text x="4" y={yKw(peakKw) + 4} fontSize="9" className="chart-label">
          {peakKw.toFixed(1)} kW
        </text>
        <text x="4" y={base} fontSize="9" className="chart-label">
          0
        </text>
        <text x={width - padR + 4} y={ySoc(100) + 4} fontSize="9" className="chart-soc-label">
          100%
        </text>
        <text x={width - padR + 4} y={base} fontSize="9" className="chart-soc-label">
          0%
        </text>
      </svg>

      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-helios-dark/70">
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-2 w-3 bg-helios-gold/60" /> Solar
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-3 bg-helios-dark" /> Home and EV load
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden className="h-0.5 w-3 border-t border-dashed border-emerald-700" /> Battery
          state of charge
        </span>
      </figcaption>
    </figure>
  );
}

export default function EcosystemSimulator() {
  const [kwp, setKwp] = useState(4.3);
  const [azimuth, setAzimuth] = useState(180);
  const [pitch, setPitch] = useState(35);
  const [batteryKwh, setBatteryKwh] = useState(9.5);
  const [annualUsageKwh, setAnnualUsageKwh] = useState(2500);
  const [hasGas, setHasGas] = useState(true);
  const [evOn, setEvOn] = useState(true);
  const [evKwhPerDay, setEvKwhPerDay] = useState(7);
  // The standard tariff is the shared assumption the other two tools use.
  const [tariffId, setTariffId] = useState<TariffId>("standard");
  const [profile, setProfile] = useState<ProfileId>("jan");
  // The relief zero-rates an installed battery and array to 31 March 2027, so the
  // default basis is today's 0% and the 5% that follows is opt-in rather than an
  // assumption about when someone buys.
  const [postRelief, setPostRelief] = useState(false);

  // The roof designer and the calculator hand over the array, its direction and
  // its pitch, so this page models the same system rather than a new one.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    // A missing parameter must not read as zero: Number(null) is 0, which would
    // turn a plain visit into a north-facing flat array with no battery.
    const numberParam = (name: string) => {
      const raw = params.get(name);
      if (raw === null || raw.trim() === "") return null;
      const value = Number(raw);
      return Number.isFinite(value) ? value : null;
    };
    const incomingKwp = numberParam("kwp");
    if (incomingKwp !== null && incomingKwp > 0 && incomingKwp <= 30) setKwp(incomingKwp);
    const incomingAzimuth = numberParam("azimuth");
    if (incomingAzimuth !== null) {
      setAzimuth(Math.min(359, Math.max(0, Math.round(incomingAzimuth))));
    }
    const incomingPitch = numberParam("pitch");
    if (incomingPitch !== null) {
      setPitch(Math.min(60, Math.max(0, Math.round(incomingPitch))));
    }
    const incomingUsage = numberParam("usage");
    if (incomingUsage !== null && incomingUsage > 0) {
      setAnnualUsageKwh(Math.min(30000, Math.max(100, Math.round(incomingUsage))));
    }
    // The calculator hands over any battery size, and this page now accepts a
    // custom one, so keep it in half-kWh steps rather than rounding to a preset.
    const incomingBattery = numberParam("battery");
    if (incomingBattery !== null && incomingBattery >= 0) {
      setBatteryKwh(Math.min(30, Math.round(incomingBattery * 2) / 2));
    }
    // A hand-off from the calculator describes a household with no EV, so the
    // simulator starts from the same load rather than adding one silently.
    const incomingEv = params.get("ev");
    if (incomingEv === "0" || incomingEv === "false") setEvOn(false);
    if (incomingEv === "1" || incomingEv === "true") setEvOn(true);
  }, []);

  // Moving to a home without gas switches the usage presets with it, unless the
  // household has already typed a figure of its own. The rule and the figures
  // come from the shared model, so the calculator behaves the same way.
  function chooseGas(next: boolean) {
    if (next === hasGas) return;
    setHasGas(next);
    setAnnualUsageKwh((current) => usageWhenSwitchingHeating(current, next));
  }

  const input = useMemo(
    () => ({
      kwp,
      batteryKwh,
      annualUsageKwh,
      evKwhPerDay: evOn ? evKwhPerDay : 0,
      tariffId,
      azimuth,
      pitch,
    }),
    [kwp, batteryKwh, annualUsageKwh, evOn, evKwhPerDay, tariffId, azimuth, pitch],
  );

  const year = useMemo(() => simulateYear(input), [input]);
  const sweep = useMemo(() => batterySweep({ ...input, batteryKwh: 0 }), [input]);
  const recommended = useMemo(() => recommendedBattery(sweep), [sweep]);
  // A custom size is not in the preset sweep. Add it to the comparison so the
  // selected row and its payback are still on screen.
  const sweepWithCurrent = useMemo(() => {
    if (sweep.some((option) => option.kwh === batteryKwh)) return sweep;
    const custom = simulateYear({ ...input, batteryKwh });
    return [...sweep, { kwh: batteryKwh, savings: custom.savings, bill: custom.bill }].sort(
      (a, b) => a.kwh - b.kwh,
    );
  }, [sweep, input, batteryKwh]);
  const withoutBattery = sweepWithCurrent.find((option) => option.kwh === 0);
  const vatRate = postRelief ? ENERGY.vatAfterRelief : 0;
  const batteryCapital = (kwh: number) => batteryCostFor(kwh, vatRate);
  const batteryCost = batteryCapital(batteryKwh);

  // A pack is judged over its own life, not the array's: the shorter of the two.
  const batteryLifeYears = Math.min(ENERGY.batteryLifetimeYears, ENERGY.lifetimeYears);
  // What a battery adds over the same array with none. This is the figure the
  // payback divides into, and the figure the table prints, so the arithmetic on
  // the row is the arithmetic behind the year.
  const extraSaving = (option: { savings: number }) =>
    withoutBattery ? option.savings - withoutBattery.savings : 0;
  // The badge marks the cheapest annual bill, not a recommendation, so the same
  // payback calculation prices every row and the verdict reports it. The year is
  // not capped at the pack's life: a number past it is the arithmetic on that
  // saving, marked as beyond the life the pack is credited with, rather than
  // being hidden behind the word never.
  const paybackFor = (option: { kwh: number; savings: number }) => {
    const gain = extraSaving(option);
    return option.kwh > 0 && gain > 0
      ? batteryPaybackYears(batteryCapital(option.kwh), gain)
      : 0;
  };
  // Quickest first. Only a row inside the pack's life counts as paying back, so
  // the first such row is the size the verdict can name, if any does.
  const paysBack = sweepWithCurrent
    .filter((option) => option.kwh > 0)
    .map((option) => ({ kwh: option.kwh, years: paybackFor(option) }))
    .filter((row) => row.years > 0 && row.years <= batteryLifeYears)
    .sort((a, b) => a.years - b.years)[0];
  // The nearest miss, for a verdict that still prints a number rather than only
  // a refusal.
  const closest = sweepWithCurrent
    .filter((option) => option.kwh > 0)
    .map((option) => ({ kwh: option.kwh, years: paybackFor(option) }))
    .filter((row) => row.years > 0)
    .sort((a, b) => a.years - b.years)[0];

  // Two packs, the second bought at the pack's life, priced at the same rate and
  // (an assumption) back at full capacity. This is what answers whether buying
  // twice can repay at all, so it is computed even when one pack cannot.
  const twoPackYears = (option: { kwh: number; savings: number }) => {
    const gain = extraSaving(option);
    return option.kwh > 0 && gain > 0
      ? batteryPaybackWithReplacement(batteryCapital(option.kwh), gain, {
          lifeYears: batteryLifeYears,
        })
      : Infinity;
  };
  const bestTwoPack = sweepWithCurrent
    .filter((option) => option.kwh > 0)
    .map((option) => ({ kwh: option.kwh, years: twoPackYears(option) }))
    .filter((row) => Number.isFinite(row.years))
    .sort((a, b) => a.years - b.years)[0];

  // The one scheme that can pay towards storage lends rather than grants, so it
  // spreads the capital without moving the payback. Modelled over five years at
  // 0%, which is the best case the scheme page allows.
  const loanScheme = GRANTS.find((grant) => grant.kind === "loan");
  const loanAmount = loanScheme ? Math.min(batteryCost, loanScheme.capGbp ?? 0) : 0;
  const loanMonths = 60;
  const loanSentence =
    batteryKwh > 0 && loanAmount > 0 && loanScheme
      ? `On this ${batteryKwh} kWh battery, the ${loanScheme.name} would cover ${gbp.format(
          loanAmount,
        )} of the ${gbp.format(batteryCost)}: modelled over ${loanMonths / 12} years at 0%, about ${gbp.format(
          Math.round(loanAmount / loanMonths),
        )} a month and ${gbp.format(loanAmount)} in total. At zero interest the total repaid is the amount
        borrowed, so the loan changes when you pay, not the payback.`
      : "";

  const tariff = TARIFFS.find((candidate) => candidate.id === tariffId) ?? TARIFFS[0];
  const dropPct = Math.min(100, Math.round(year.dropPct));
  // The same entry point the calculator and the roof designer use, so this
  // payback counts the same price rise, panel decline and inverter replacement.
  const hardware = modelSystem({ ...input, vatRate });
  const systemPayback = hardware.paybackYears;
  const simpleSystemPayback = hardware.simplePaybackYears;
  // The array on its own, priced and paid the same way, so a reader can see how
  // much of the combined payback the battery is actually carrying.
  const arrayOnlyPayback = paybackYears(
    systemCost({ kwp, vatRate }).total,
    Math.round(withoutBattery?.savings ?? 0),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
      <div className="order-2 space-y-6 lg:order-2">
        <dl className="grid grid-cols-2 gap-px border border-helios-dark/10 bg-helios-dark/10 sm:grid-cols-4">
          <div className="bg-helios-surface p-4">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
              Self-consumption
            </dt>
            <dd className="mt-1 font-serif text-2xl">{year.selfConsumptionPct.toFixed(1)}%</dd>
            <p className="mt-1 text-[10px] leading-tight text-helios-dark/60">of your solar used at home</p>
          </div>
          <div className="bg-helios-surface p-4">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
              Self-sufficiency
            </dt>
            <dd className="mt-1 font-serif text-2xl">{year.selfSufficiencyPct.toFixed(1)}%</dd>
            <p className="mt-1 text-[10px] leading-tight text-helios-dark/60">of your load covered</p>
          </div>
          <div className="bg-helios-surface p-4">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
              Bill drop
            </dt>
            <dd className="mt-1 font-serif text-2xl">{dropPct}%</dd>
            <p className="mt-1 text-[10px] leading-tight text-helios-dark/60">against no solar</p>
          </div>
          <div className="bg-helios-surface p-4">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
              Annual saving
            </dt>
            <dd className="mt-1 font-serif text-2xl">{gbp.format(year.savings)}</dd>
            <p className="mt-1 text-[10px] leading-tight text-helios-dark/60">over a year</p>
          </div>
        </dl>

        <dl className="grid grid-cols-3 gap-px border border-t-0 border-helios-dark/10 bg-helios-dark/10">
          {[
            { label: "Generated", value: Math.round(year.generationKwh) },
            { label: "Imported", value: Math.round(year.importKwh) },
            { label: "Exported", value: Math.round(year.exportKwh) },
          ].map((row) => (
            <div key={row.label} className="bg-helios-surface px-4 py-3">
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                {row.label}
              </dt>
              <dd className="mt-0.5 font-serif text-base">{number.format(row.value)} kWh</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs leading-relaxed text-helios-dark/60">
          Generated minus exported is the solar used on site. Imported makes up the rest of the load;
          the small gap between those totals is battery round-trip loss.
        </p>

        <p role="status" aria-live="polite" className="sr-only">
          {`Annual bill ${gbp.format(year.bill)}, down from ${gbp.format(
            year.baselineBill,
          )}. Self-consumption ${year.selfConsumptionPct.toFixed(1)} per cent, self-sufficiency ${year.selfSufficiencyPct.toFixed(
            1,
          )} per cent.`}
        </p>

        <section aria-labelledby="profile-heading" className="border border-helios-dark/10 bg-helios-surface p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="profile-heading" className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
              24-hour energy profile
            </h2>
            <p className="text-xs text-helios-dark/60">{tariff.label} simulation</p>
          </div>

          <div className="mt-3">
            <label
              htmlFor="profile-period"
              className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
            >
              Show
            </label>
            <select
              id="profile-period"
              value={profile}
              onChange={(event) => setProfile(event.target.value as ProfileId)}
              className="mt-1 h-11 w-full border border-helios-dark/15 bg-helios-surface px-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark sm:text-sm"
            >
              <optgroup label="All months">
                {MONTH_IDS.map((month) => (
                  <option key={month} value={month}>
                    {MONTH_LABELS[month]}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Quarters">
                <option value="q1">Q1 average (Jan to Mar)</option>
                <option value="q2">Q2 average (Apr to Jun)</option>
                <option value="q3">Q3 average (Jul to Sep)</option>
                <option value="q4">Q4 average (Oct to Dec)</option>
              </optgroup>
              <optgroup label="Year">
                <option value="year">Year average</option>
              </optgroup>
            </select>
            <p className="mt-1 text-xs leading-relaxed text-helios-dark/60">
              January, April, July and October are the four modelled days; the months between them
              are interpolated. Quarters and the year are the average of their months.
            </p>
          </div>

          <ProfileChart profile={profile} input={input} />
        </section>

        <section aria-labelledby="bottom-line" className="border border-helios-dark/10 bg-helios-dark p-5 text-helios-slate sm:p-6">
          <h2 id="bottom-line" className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-gold">
            The bottom line
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-helios-slate/85">
            With {kwp.toFixed(1)} kWp of solar
            {batteryKwh > 0 ? ` and a ${batteryKwh} kWh battery` : ", no battery"}
            {evOn ? " plus an EV" : ""} on {tariff.label}, the model puts your annual bill at{" "}
            <strong className="text-helios-slate">{gbp.format(year.bill)}</strong>, down from{" "}
            {gbp.format(year.baselineBill)} on the standard rate. That is{" "}
            {gbp.format(year.savings)} a year, or {dropPct}%.
          </p>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-helios-slate/85">
            The array and battery cost about{" "}
            <strong className="text-helios-slate">{gbp.format(hardware.cost.total)}</strong>
            {postRelief ? " including 5% VAT" : ""} at the shared assumptions, so that saving repays them
            in about{" "}
            <strong className="text-helios-slate">
              {Number.isFinite(systemPayback) && systemPayback > 0
                ? `${systemPayback.toFixed(1)} years`
                : `never inside the ${ENERGY.lifetimeYears} years the array is modelled for`}
            </strong>
            . That counts electricity rising {Math.round(ENERGY.energyPriceRise * 100)}% a year, panels
            easing {(ENERGY.panelDegradationPerYear * 100).toFixed(1)}% a year, and a replacement inverter
            at year {ENERGY.inverterReplacementYear} for {gbp.format(hardware.inverterReplacement)}. With
            prices flat it is{" "}
            {Number.isFinite(simpleSystemPayback)
              ? `${simpleSystemPayback.toFixed(1)} years`
              : "never"}
            .
            {evOn
              ? " EV charging moves the saving without adding to that cost, so treat this as the best case."
              : ""}
          </p>
          {year.bill <= 0 && (
            <p className="mt-3 max-w-xl text-xs leading-relaxed text-helios-gold">
              {tariff.cheapWindows.length > 0
                ? "Cheap-window charging and export income cover the standing charge here, so the bill lands at or below zero. That relies on a supplier paying 15p for exports while also offering a cheap import window, and most schemes apply fair-use limits."
                : "Export income covers the standing charge here, so the bill lands at or below zero. That relies on a supplier paying 15p for every exported kWh at this array size; most schemes apply fair-use limits or size caps."}{" "}
              Treat it as the best case, not the norm.
            </p>
          )}
          <p className="mt-3 max-w-xl text-xs leading-relaxed text-helios-slate/60">
            Modelled from your inputs, not a quote. The array is modelled at {azimuth}°{" "}
            {bearingLabel(azimuth)} facing and {pitch}° pitch, with standing charges included, no
            shading or roof constraints, and the price rise and panel decline applied to the payback
            rather than to the bill shown above.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/solar-calculator/"
              className="inline-flex min-h-[44px] items-center rounded-full border border-helios-slate/30 px-5 text-sm font-medium transition hover:border-helios-gold hover:text-helios-gold"
            >
              Size the array and price it
            </Link>
            <Link
              href="/quote-checker/"
              className="inline-flex min-h-[44px] items-center rounded-full border border-helios-slate/30 px-5 text-sm font-medium transition hover:border-helios-gold hover:text-helios-gold"
            >
              Check the quotes you are given
            </Link>
          </div>
        </section>

        <section aria-labelledby="battery-heading" className="border border-helios-dark/10 bg-helios-surface p-4 sm:p-5">
          <h2 id="battery-heading" className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
            What storage does to the bill
          </h2>
          <p className="mt-3 border-l-2 border-helios-gold pl-3 text-sm leading-relaxed text-helios-dark">
            <span className="font-semibold">Verdict: </span>
            {paysBack ? (
              <>
                storage pays for itself at this array and usage, at {paysBack.kwh} kWh. That size
                returns its own cost in about {paysBack.years.toFixed(0)} years on the extra saving it
                adds.
              </>
            ) : (
              <>
                storage does not pay for itself at this array and usage. No size returns its own cost
                inside the {batteryLifeYears} years a pack is assumed to last
                {closest
                  ? `: the closest is ${closest.kwh} kWh, at ${closest.years.toFixed(0)} years on the extra saving it adds`
                  : ""}
                .
              </>
            )}
          </p>

          <p className="mt-2 text-xs leading-relaxed text-helios-dark/60">
            Extra saving is what the battery adds over the same array with none. A dagger marks a
            payback past the {batteryLifeYears} years a pack is assumed to last: the arithmetic is
            shown, but that pack is not promised to reach it.
          </p>
          {Number.isFinite(systemPayback) && !paysBack ? (
            <p className="mt-2 text-xs leading-relaxed text-helios-dark/60">
              {Number.isFinite(arrayOnlyPayback)
                ? `The array on its own repays in about ${arrayOnlyPayback.toFixed(1)} years. `
                : ""}
              The bottom line's {systemPayback.toFixed(1)} years is the array and the battery together, and here
              it is the array doing the earning: the battery's extra saving does not clear its own
              cost.
            </p>
          ) : null}

          <p className="mt-3 text-sm leading-relaxed text-helios-dark/75">
            {recommended.kwh > 0 ? (
              <>
                At {kwp.toFixed(1)} kWp and{" "}
                {number.format(annualUsageKwh + (evOn ? evKwhPerDay * 365 : 0))} kWh a year, the annual
                bill bottoms out at {recommended.kwh} kWh of storage, where the battery adds{" "}
                {gbp.format(extraSaving(recommended))} a year. That is the lowest bill, not a
                recommendation: the cell costs {gbp.format(batteryCapital(recommended.kwh))}.
              </>
            ) : (
              <>At this usage, storage does not change the annual figure enough to matter. The array alone does the work.</>
            )}
          </p>

          {paysBack && paysBack.kwh !== recommended.kwh ? (
            <p className="mt-2 text-sm leading-relaxed text-helios-dark/70">
              The two sizes lead for different reasons: {recommended.kwh} kWh has the lowest bill, and{" "}
              {paysBack.kwh} kWh pays back soonest because it costs least to buy. The badge marks the
              first, the verdict the second.
            </p>
          ) : null}

          <div className="mt-4 border-t border-helios-dark/10 pt-3">
            <InstallDateBasis checked={postRelief} onChange={setPostRelief} />
          </div>

          <table className="mt-4 w-full border-collapse text-xs">
            <caption className="sr-only">
              Battery size, capital cost, annual bill, extra saving over no battery, and payback
            </caption>
            <thead>
              <tr className="text-left text-[10px] uppercase tracking-wider text-helios-dark/60">
                <th scope="col" className="border-b border-helios-dark/10 py-2">Battery</th>
                <th scope="col" className="border-b border-helios-dark/10 py-2">Capital</th>
                <th scope="col" className="border-b border-helios-dark/10 py-2">Annual bill</th>
                <th scope="col" className="border-b border-helios-dark/10 py-2">Extra saving</th>
                <th scope="col" className="border-b border-helios-dark/10 py-2">Payback</th>
              </tr>
            </thead>
            <tbody>
              {sweepWithCurrent.map((option) => {
                const cost = batteryCapital(option.kwh);
                const payback = paybackFor(option);
                const extra = extraSaving(option);
                return (
                  <tr key={option.kwh} className={option.kwh === batteryKwh ? "bg-helios-gold/10" : ""}>
                    <th scope="row" className="border-b border-helios-dark/5 py-2 text-left font-medium">
                      {option.kwh === 0 ? "None" : `${option.kwh} kWh`}
                      {option.kwh === recommended.kwh && option.kwh > 0 ? (
                        <span className="ml-2 rounded-full bg-helios-gold/25 px-2 py-0.5 text-[10px] uppercase tracking-wider">
                          Most saving
                        </span>
                      ) : null}
                    </th>
                    <td className="border-b border-helios-dark/5 py-2">
                      {option.kwh === 0 ? "-" : gbp.format(cost)}
                    </td>
                    <td className="border-b border-helios-dark/5 py-2">{gbp.format(option.bill)}</td>
                    <td className="border-b border-helios-dark/5 py-2">
                      {option.kwh === 0 ? "-" : `${extra >= 0 ? "+" : ""}${gbp.format(extra)}`}
                    </td>
                    <td className="border-b border-helios-dark/5 py-2">
                      {option.kwh === 0 || extra <= 0 || !(payback > 0)
                        ? "-"
                        : `${payback.toFixed(0)} yrs${payback > batteryLifeYears ? "†" : ""}`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <p className="mt-2 text-[10px] leading-relaxed text-helios-dark/60">
            † Past the {batteryLifeYears} years a pack is assumed to last, so that pack would be
            replaced before the year shown.
          </p>

          <p className="mt-3 text-xs leading-relaxed text-helios-dark/60">
            Battery payback is the extra annual saving over having no battery, against{" "}
            {gbp.format(ENERGY.batteryCostPerKwh)} per kWh installed
            {postRelief
              ? ` plus ${Math.round(ENERGY.vatAfterRelief * 100)}% VAT, because the relief ends ${ENERGY.vatReliefEnds}`
              : ", which is VAT-free while the 0% relief runs"}
            . That saving fades {Math.round(ENERGY.batteryFadePerYear * 100)}% a year as the cells age
            and rises {Math.round(ENERGY.energyPriceRise * 100)}% a year with prices, and a payback
            figure is the year the two have covered the cost.{" "}
            {bestTwoPack ? (
              <>
                Buying a second pack at year {batteryLifeYears}, priced the same and starting back at
                full capacity, repays the pair by year {bestTwoPack.years} at {bestTwoPack.kwh} kWh.
              </>
            ) : (
              <>
                Buying a second pack at year {batteryLifeYears}, priced the same and starting back at
                full capacity, still leaves no size repaying inside the array's{" "}
                {ENERGY.lifetimeYears} years.
              </>
            )}{" "}
            Backup power and independence are the usual reasons to buy one, and neither is priced here.
          </p>

          <details className="mt-3 border-t border-helios-dark/10 pt-3 text-xs text-helios-dark/70">
            <summary className="cursor-pointer font-medium text-helios-dark">
              Grants, tax and loans for a battery
            </summary>
            <p className="mt-2 leading-relaxed text-helios-dark/60">
              No grant currently pays for a battery, so the payback above is the full-price position.
              Every scheme is listed with what it does for storage, and each link is the scheme's own
              page; the sources panel below carries the date each was read.
            </p>
            <ul className="mt-2 space-y-2">
              {GRANTS.map((grant) => (
                <li key={grant.id}>
                  <a
                    href={grant.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline font-medium text-helios-dark"
                  >
                    {grant.name}
                  </a>{" "}
                  <span className="text-helios-dark/50">({grant.scope})</span>
                  <p className="mt-0.5 leading-relaxed">{grant.battery}</p>
                </li>
              ))}
            </ul>
            {loanSentence ? <p className="mt-2 leading-relaxed text-helios-dark/60">{loanSentence}</p> : null}
          </details>
        </section>

        <details className="border border-helios-dark/10 bg-helios-surface p-4 text-xs text-helios-dark/70 sm:p-5">
          <summary className="cursor-pointer font-medium text-helios-dark">
            How this model works
          </summary>
          <ul className="mt-3 space-y-1.5">
            <li>
              Four representative days (January, April, July, October) are simulated at 30-minute
              resolution, weighted by their real number of days and summed.
            </li>
            <li>
              Yield is calibrated to {ENERGY.specificYield} kWh per kWp per year, then scaled for the
              direction and pitch you set. The roof designer and the calculator run this same model, so
              one array gives one set of numbers.
            </li>
            <li>
              Battery: {Math.round(ENERGY.batteryUsableShare * 100)}% of nameplate is usable,
              round-trip efficiency {Math.round(ENERGY.batteryRoundTrip * 100)}%,
              charged from solar surplus first and then from cheap tariff windows. It is credited
              with {ENERGY.batteryLifetimeYears} years, and the verdict above judges payback over the
              shorter of that and the array's {ENERGY.lifetimeYears}. Capacity fades{" "}
              {Math.round(ENERGY.batteryFadePerYear * 100)}% a year, so each year's saving is counted at
              the faded capacity and at that year's prices. A second pack at that point is priced at the
              same rate and assumed to start back at full capacity.
            </li>
            <li>
              Payback: the capital after any grant, divided into each year's saving, which grows{" "}
              {Math.round(ENERGY.energyPriceRise * 100)}% a year with real electricity prices and shrinks{" "}
              {(ENERGY.panelDegradationPerYear * 100).toFixed(1)}% a year as the panels age. A replacement
              inverter is added at year {ENERGY.inverterReplacementYear}, priced at{" "}
              {gbp.format(ENERGY.inverterReplacementPerKwp)} per kWp with a floor of{" "}
              {gbp.format(ENERGY.inverterReplacementFloor)}. A payback not reached by year{" "}
              {ENERGY.lifetimeYears} reads as never rather than as a longer number.
            </li>
            <li>
              EV: {ENERGY.evKwhPerMile} kWh per mile, charged at {ENERGY.evChargeRateKw} kW inside the
              cheapest window the tariff offers.
            </li>
            <li>
              Baseline bill: all load at the standard variable rate of {ENERGY.importRateP}p per kWh,
              with no solar and no battery.
            </li>
            <li>
              Standing charge of {gbp.format(ENERGY.standingChargePerYear)} a year is included on both
              sides. No grant is included: none of the schemes pays for solar or storage on its own. VAT
              is 0% while the relief runs to {ENERGY.vatReliefEnds}, and the{" "}
              {Math.round(ENERGY.vatAfterRelief * 100)}% that follows is applied only when you set the
              install date after it.
            </li>
          </ul>
        </details>
      </div>

      <div className="order-1 space-y-6 lg:order-1">
        <section aria-labelledby="system-config" className="border border-helios-dark/10 bg-helios-surface">
          <h2
            id="system-config"
            className="border-b border-helios-dark/10 px-4 py-3 text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60 sm:px-5"
          >
            System config
          </h2>

          <div className="space-y-5 p-4 sm:p-5">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="solar-kwp"
                  className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
                >
                  Solar array
                </label>
                <output htmlFor="solar-kwp" className="font-serif text-base">
                  {kwp.toFixed(1)} kWp
                </output>
              </div>
              <input
                id="solar-kwp"
                type="range"
                min={1}
                max={30}
                step={0.1}
                value={kwp}
                onChange={(event) => setKwp(Number(event.target.value))}
                className="mt-3 h-6 w-full cursor-pointer accent-helios-dark"
                aria-describedby="solar-hint"
              />
              <p id="solar-hint" className="mt-1 text-xs text-helios-dark/60">
                {number.format(Math.round(year.generationKwh))} kWh a year after direction and pitch,
                from {ENERGY.specificYield} kWh per kWp due south at 35 degrees.
              </p>
            </div>

            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <label
                  htmlFor="eco-azimuth"
                  className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
                >
                  Direction the array faces
                </label>
                <output htmlFor="eco-azimuth" className="font-serif text-base">
                  {azimuth}° {bearingLabel(azimuth)}
                </output>
              </div>
              <CompassDial azimuth={azimuth} onChange={setAzimuth} />
              <input
                id="eco-azimuth"
                type="range"
                min={0}
                max={359}
                step={1}
                value={azimuth}
                onChange={(event) => setAzimuth(Number(event.target.value))}
                className="mt-2 h-6 w-full cursor-pointer accent-helios-dark"
                aria-describedby="orientation-hint"
              />
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <label
                  htmlFor="eco-pitch"
                  className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
                >
                  Roof pitch
                </label>
                <output htmlFor="eco-pitch" className="font-serif text-base">
                  {pitch}°
                </output>
              </div>
              <input
                id="eco-pitch"
                type="range"
                min={0}
                max={60}
                step={1}
                value={pitch}
                onChange={(event) => setPitch(Number(event.target.value))}
                className="mt-2 h-6 w-full cursor-pointer accent-helios-dark"
                aria-describedby="orientation-hint"
              />
              <PitchDiagram pitch={pitch} />
              <p id="orientation-hint" className="mt-1 text-xs text-helios-dark/60">
                Tap a compass point, then fine-tune with the slider. 180° is due south; pitch is
                measured from horizontal. These are the same inputs the roof designer and the
                calculator use.
              </p>
            </div>

            <div>
              <p id="battery-label" className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                Battery storage
              </p>
              <div role="group" aria-labelledby="battery-label" className="mt-2 grid grid-cols-3 gap-1.5">
                {BATTERY_SIZES.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setBatteryKwh(size)}
                    aria-pressed={size === batteryKwh}
                    className={`min-h-[44px] border px-1 text-xs transition ${
                      size === batteryKwh
                        ? "border-helios-dark bg-helios-dark text-helios-slate"
                        : "border-helios-dark/15 text-helios-dark/70 hover:border-helios-gold"
                    }`}
                  >
                    {size === 0 ? "None" : `${size} kWh`}
                  </button>
                ))}
              </div>
              <div className="mt-3">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="eco-battery-kwh" className="text-[11px] text-helios-dark/70">
                    Or set any size
                  </label>
                  <output htmlFor="eco-battery-kwh" className="font-serif text-base">
                    {batteryKwh} kWh
                  </output>
                </div>
                <input
                  id="eco-battery-kwh"
                  type="range"
                  min={0}
                  max={30}
                  step={0.5}
                  value={batteryKwh}
                  onChange={(event) => setBatteryKwh(Number(event.target.value))}
                  className="mt-2 h-6 w-full cursor-pointer accent-helios-dark"
                  aria-describedby="battery-hint"
                />
                <p id="battery-hint" className="mt-1 text-xs leading-relaxed text-helios-dark/60">
                  Any size in half-kWh steps, priced at {gbp.format(ENERGY.batteryCostPerKwh)} per kWh.
                  The buttons above are common installed sizes.
                </p>
              </div>
            </div>

            <div>
              <p id="ev-label" className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60">
                Energy assets
              </p>
              <div role="group" aria-labelledby="ev-label" className="mt-2">
                <button
                  type="button"
                  onClick={() => setEvOn((current) => !current)}
                  aria-pressed={evOn}
                  className={`flex min-h-[44px] w-full items-center justify-between border px-3 text-xs transition ${
                    evOn
                      ? "border-helios-dark bg-helios-dark text-helios-slate"
                      : "border-helios-dark/15 text-helios-dark/70 hover:border-helios-gold"
                  }`}
                >
                  <span>Electric vehicle</span>
                  <span className="text-[10px] uppercase tracking-wider">{evOn ? "On" : "Off"}</span>
                </button>
              </div>
              {evOn && (
                <div className="mt-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <label htmlFor="ev-kwh" className="text-[11px] uppercase tracking-wider text-helios-dark/60">
                      EV charging
                    </label>
                    <output htmlFor="ev-kwh" className="text-xs">
                      {evKwhPerDay} kWh a day
                    </output>
                  </div>
                  <input
                    id="ev-kwh"
                    type="range"
                    min={0}
                    max={20}
                    step={1}
                    value={evKwhPerDay}
                    onChange={(event) => setEvKwhPerDay(Number(event.target.value))}
                    className="mt-2 h-6 w-full cursor-pointer accent-helios-dark"
                    aria-describedby="ev-hint"
                  />
                  <p id="ev-hint" className="mt-1 text-xs text-helios-dark/60">
                    About {Math.round((evKwhPerDay / ENERGY.evKwhPerMile) * 365).toLocaleString("en-GB")}{" "}
                    miles a year.
                  </p>
                </div>
              )}
            </div>

            <div>
              <p
                id="gas-label"
                className="text-[11px] font-semibold uppercase tracking-wider text-helios-dark/60"
              >
                Mains gas at this home
              </p>
              <div
                role="group"
                aria-labelledby="gas-label"
                className="mt-2 grid grid-cols-2 border border-helios-dark/15"
              >
                <button
                  type="button"
                  aria-pressed={hasGas}
                  onClick={() => chooseGas(true)}
                  className={`h-11 text-xs transition ${
                    hasGas
                      ? "bg-helios-dark text-helios-slate"
                      : "text-helios-dark/70 hover:bg-helios-dark/5"
                  }`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  aria-pressed={!hasGas}
                  onClick={() => chooseGas(false)}
                  className={`h-11 border-l border-helios-dark/15 text-xs transition ${
                    !hasGas
                      ? "bg-helios-dark text-helios-slate"
                      : "text-helios-dark/70 hover:bg-helios-dark/5"
                  }`}
                >
                  No, all-electric
                </button>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-helios-dark/60">
                {hasGas
                  ? "Heating and hot water are on gas, so only electricity is modelled here."
                  : "Heating and hot water are on electricity, so the usage presets change."}
              </p>

              <UsageEntry
                id="usage"
                label="Household usage"
                annualKwh={annualUsageKwh}
                onChange={setAnnualUsageKwh}
                presets={hasGas ? GAS_USAGE_PRESETS : ELECTRIC_USAGE_PRESETS}
                className="mt-4"
                hint={hasGas ? GAS_USAGE_HINT : ELECTRIC_USAGE_HINT}
              />
            </div>
          </div>
        </section>

        <section aria-labelledby="tariff-heading" className="border border-helios-dark/10 bg-helios-surface">
          <h2
            id="tariff-heading"
            className="border-b border-helios-dark/10 px-4 py-3 text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60 sm:px-5"
          >
            Electricity tariff
          </h2>
          <div role="group" aria-labelledby="tariff-heading" className="space-y-2 p-4 sm:p-5">
            {TARIFFS.map((option) => {
              const active = option.id === tariffId;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setTariffId(option.id)}
                  aria-pressed={active}
                  className={`w-full border p-3 text-left transition ${
                    active
                      ? "border-helios-dark bg-helios-gold/10"
                      : "border-helios-dark/15 hover:border-helios-gold"
                  }`}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">{option.label}</span>
                    {active ? (
                      <span className="text-[10px] uppercase tracking-wider text-helios-dark/60">
                        Selected
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-helios-dark/70">
                    {option.blurb}
                  </span>
                  <span className="mt-2 block text-[11px] text-helios-dark/60">
                    {option.cheapWindows.length > 0
                      ? `${option.cheapRateP}p off-peak · `
                      : ""}
                    {option.peakWindows.length > 0 ? `${option.peakRateP}p peak · ` : ""}
                    {option.dayRateP}p standard ·                     {option.exportRateP}p export
                  </span>
                </button>
              );
            })}
            <p className="pt-1 text-xs leading-relaxed text-helios-dark/60">
              Rates modelled, not quoted. Standard variable is the shared assumption behind the roof
              designer and the calculator; the two smart tariffs are there to show what shifting load
              does. Suppliers change rates, apply fair-use limits to cheap windows and export, and do not
              always allow a low import rate alongside a high export rate.
            </p>
          </div>
        </section>
      </div>

      <div
        aria-hidden="true"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-helios-dark/15 bg-helios-slate/95 px-4 py-2 backdrop-blur lg:hidden"
      >
        <dl className="mx-auto flex max-w-md items-center justify-between gap-3">
          <div>
            <dt className="text-[9px] uppercase tracking-wider text-helios-dark/60">Annual bill</dt>
            <dd className="font-serif text-[15px] leading-tight">{gbp.format(year.bill)}</dd>
          </div>
          <div>
            <dt className="text-[9px] uppercase tracking-wider text-helios-dark/60">Saving a year</dt>
            <dd className="font-serif text-[15px] leading-tight">{gbp.format(year.savings)}</dd>
          </div>
          <div className="text-right">
            <dt className="text-[9px] uppercase tracking-wider text-helios-dark/60">Payback</dt>
            <dd className="font-serif text-[15px] leading-tight">
              {systemPayback > 0 ? `${systemPayback.toFixed(1)} yrs` : "never"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
