"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  PANEL_WATTAGES,
  ROOF_PROFILES,
  bearingLabel,
  type PanelWattage,
  type RoofTypeId,
} from "@/lib/roof-design";
import InstallDateBasis from "./InstallDateBasis";
import RoofTypeDiagram from "./RoofTypeDiagram";
import UsageEntry from "./UsageEntry";
import { RATES, assessGrants, calculate } from "@/lib/solar-calculator";
import {
  ELECTRIC_USAGE_HINT,
  ELECTRIC_USAGE_PRESETS,
  ENERGY,
  GAS_USAGE_HINT,
  GAS_USAGE_PRESETS,
  OFGEM_TDCV_URL,
  usageWhenSwitchingHeating,
} from "@/lib/energy";

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});
const number = new Intl.NumberFormat("en-GB");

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

type Country = "england-wales" | "scotland";
type Heating = "mains-gas" | "oil-lpg" | "electric" | "none";

const VERDICT_STYLE: Record<string, string> = {
  applies: "border-helios-gold bg-helios-gold/15 text-helios-dark",
  check: "border-helios-dark/20 text-helios-dark/70",
  "not-for-you": "border-helios-dark/10 text-helios-dark/60",
};

const VERDICT_LABEL: Record<string, string> = {
  applies: "Applies",
  check: "Check",
  "not-for-you": "Not for you",
};

export default function SolarCalculator() {
  const [roofType, setRoofType] = useState<RoofTypeId>("gable");
  const [count, setCount] = useState(10);
  const [wattage, setWattage] = useState<PanelWattage>(430);
  const [inverterKwp, setInverterKwp] = useState(4.3);
  const [batteryKwh, setBatteryKwh] = useState(5);
  const [azimuth, setAzimuth] = useState(180);
  const [pitch, setPitch] = useState(35);
  const [irradiance, setIrradiance] = useState(2.8);
  const [usage, setUsage] = useState<number>(ENERGY.defaultAnnualUsage);

  const [country, setCountry] = useState<Country>("england-wales");
  const [heating, setHeating] = useState<Heating>("mains-gas");
  const [lowIncome, setLowIncome] = useState(false);
  const [heatPump, setHeatPump] = useState(false);
  // The same install-date basis as the roof designer and the simulator, so one
  // system prices the same way on all three.
  const [postRelief, setPostRelief] = useState(false);

  const profile = ROOF_PROFILES.find((candidate) => candidate.id === roofType) ?? ROOF_PROFILES[0];
  const kwp = (count * wattage) / 1000;

  // An inverter smaller than the array is priced as if it matched the array,
  // so the control follows the array instead of showing a figure the model
  // does not use. Raising it by hand stays possible.
  useEffect(() => {
    setInverterKwp((current) =>
      current < kwp ? Math.min(30, Math.ceil(kwp * 10) / 10) : current,
    );
  }, [kwp]);

  const result = useMemo(
    () =>
      calculate({
        roofType,
        count,
        wattage,
        inverterKwp,
        batteryKwh,
        azimuth,
        pitch,
        irradiance,
        annualUsage: usage,
        vatRate: postRelief ? ENERGY.vatAfterRelief : 0,
      }),
    [roofType, count, wattage, inverterKwp, batteryKwh, azimuth, pitch, irradiance, usage, postRelief],
  );

  const grants = useMemo(
    () =>
      assessGrants({
        country,
        heating,
        lowIncome,
        heatPump,
        inEngland: country === "england-wales",
      }),
    [country, heating, lowIncome, heatPump],
  );

  // Straight from the shared model, so this matches what the other tools report
  // for the same array.
  const yieldPerKwp = result.kwp > 0 ? Math.round(result.annualKwh / result.kwp) : 0;

  function setPanels(value: number) {
    setCount(Math.min(60, Math.max(1, Math.round(value))));
  }

  // The heating selector decides which typical-household list is offered, so an
  // electric-heating home is never shown gas-sized averages. The figures and the
  // switching rule come from the shared model, the same ones the simulator uses.
  const gasHeated = heating !== "electric";

  function chooseHeating(next: Heating) {
    if (next === heating) return;
    const toGas = next !== "electric";
    setHeating(next);
    // A figure still sitting on a preset moves with the heating. The opening
    // 3,500 kWh is not one of them, so it moves too; a typed reading does not.
    setUsage((current) =>
      !toGas && current === ENERGY.defaultAnnualUsage
        ? 8000
        : usageWhenSwitchingHeating(current, toGas),
    );
  }

  // One Ofgem reference for both gas-heated hints: the anchor and the day it was
  // read, so the link and its date cannot drift apart.
  const ofgemSource = (
    <>
      <a
        href={OFGEM_TDCV_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="link-underline"
      >
        Ofgem&apos;s 2026 values
      </a>
      , read 24 November 2026
    </>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,380px)]">
      <div className="space-y-4">
        <fieldset className="border border-helios-dark/10 bg-helios-surface p-4 sm:p-5">
          <legend className="px-1 text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
            Roof and array
          </legend>

          <div className="mt-2">
            <p id="calc-roof-label" className="text-xs text-helios-dark/70">
              Roof type
            </p>
            <div
              role="radiogroup"
              aria-labelledby="calc-roof-label"
              className="mt-2 grid grid-cols-3 gap-2"
            >
              {ROOF_PROFILES.map((option) => (
                <label key={option.id} className="group cursor-pointer">
                  <input
                    type="radio"
                    name="calc-roof"
                    value={option.id}
                    checked={roofType === option.id}
                    onChange={() => {
                      setRoofType(option.id);
                      setPitch(option.pitch);
                    }}
                    className="peer sr-only"
                  />
                  <span className="pointer-events-none flex h-full flex-col items-center justify-between gap-1 border border-helios-dark/15 bg-helios-surface px-1 pb-2 pt-2 text-helios-dark/70 transition group-hover:border-helios-dark/40 peer-checked:border-helios-dark peer-checked:bg-helios-slate peer-checked:text-helios-dark peer-focus-visible:ring-2 peer-focus-visible:ring-inset peer-focus-visible:ring-helios-dark">
                    <RoofTypeDiagram type={option.id} className="h-12 w-full max-w-[76px]" />
                    <span className="text-center text-[11px] leading-tight">{option.label}</span>
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-1 text-xs text-helios-dark/60">
              {profile.suitability} suitability. {profile.pitch}° typical pitch,{" "}
              {Math.round(profile.usable * 100)}% of the plane usable.
            </p>
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="calc-count" className="text-xs text-helios-dark/70">
                Panels
              </label>
              <span className="text-xs text-helios-dark/60">{result.kwp.toFixed(2)} kWp</span>
            </div>
            <div className="mt-1 flex items-stretch border border-helios-dark/15">
              <button
                type="button"
                onClick={() => setPanels(count - 1)}
                disabled={count <= 1}
                aria-label="One panel fewer"
                className="grid h-11 w-11 place-items-center text-xl transition hover:text-helios-gold disabled:opacity-30"
              >
                -
              </button>
              <input
                id="calc-count"
                type="number"
                inputMode="numeric"
                min={1}
                max={60}
                value={count}
                onChange={(event) => {
                  const parsed = Number(event.target.value);
                  if (Number.isFinite(parsed) && parsed > 0) setPanels(parsed);
                }}
                className="h-11 w-full min-w-0 border-x border-helios-dark/15 bg-helios-surface text-center font-serif text-lg outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark"
              />
              <button
                type="button"
                onClick={() => setPanels(count + 1)}
                disabled={count >= 60}
                aria-label="One panel more"
                className="grid h-11 w-11 place-items-center text-xl transition hover:text-helios-gold disabled:opacity-30"
              >
                +
              </button>
            </div>
            <p className="mt-1 text-xs text-helios-dark/60">Up to 60 panels.</p>
          </div>

          <div className="mt-4">
            <p className="text-xs text-helios-dark/70">Panel type</p>
            <div role="group" aria-label="Panel type" className="mt-1 grid grid-cols-4 gap-1.5">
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
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="calc-inverter" className="text-xs text-helios-dark/70">
                Inverter size
              </label>
              <output htmlFor="calc-inverter" className="font-serif text-base">
                {inverterKwp.toFixed(1)} kW
              </output>
            </div>
            <input
              id="calc-inverter"
              type="range"
              min={1}
              max={30}
              step={0.1}
              value={inverterKwp}
              onChange={(event) => setInverterKwp(Math.max(kwp, Number(event.target.value)))}
              className="mt-2 h-10 w-full cursor-pointer accent-helios-dark"
              aria-describedby="calc-inverter-hint"
            />
            <p id="calc-inverter-hint" className="mt-1 text-xs text-helios-dark/60">
              This follows the array size unless you raise it. A bigger inverter is only priced here as a
              surcharge, not as extra yield.
            </p>
          </div>
        </fieldset>

        <fieldset className="border border-helios-dark/10 bg-helios-surface p-4 sm:p-5">
          <legend className="px-1 text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
            Direction, pitch and sun
          </legend>

          <div className="mt-2">
            <p className="text-xs text-helios-dark/70">Direction the panels face</p>
            <div role="group" aria-label="Direction the panels face" className="mt-1 grid grid-cols-4 gap-1.5">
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
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <label htmlFor="calc-azimuth" className="text-xs text-helios-dark/60">
                Fine direction
              </label>
              <output htmlFor="calc-azimuth" className="font-serif text-base">
                {azimuth}° {bearingLabel(azimuth)}
              </output>
            </div>
            <input
              id="calc-azimuth"
              type="range"
              min={0}
              max={359}
              step={1}
              value={azimuth}
              onChange={(event) => setAzimuth(Number(event.target.value))}
              className="mt-1 h-10 w-full cursor-pointer accent-helios-dark"
            />
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="calc-pitch" className="text-xs text-helios-dark/70">
                Pitch
              </label>
              <output htmlFor="calc-pitch" className="font-serif text-base">
                {pitch}°
              </output>
            </div>
            <input
              id="calc-pitch"
              type="range"
              min={0}
              max={60}
              step={1}
              value={pitch}
              onChange={(event) => setPitch(Number(event.target.value))}
              className="mt-2 h-10 w-full cursor-pointer accent-helios-dark"
            />
          </div>

          <div className="mt-4">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="calc-irradiance" className="text-xs text-helios-dark/70">
                Local irradiance
              </label>
              <output htmlFor="calc-irradiance" className="font-serif text-base">
                {irradiance.toFixed(2)} kWh/m² a day
              </output>
            </div>
            <input
              id="calc-irradiance"
              type="range"
              min={1.8}
              max={3.6}
              step={0.05}
              value={irradiance}
              onChange={(event) => setIrradiance(Number(event.target.value))}
              className="mt-2 h-10 w-full cursor-pointer accent-helios-dark"
              aria-describedby="calc-irradiance-hint"
            />
            <p id="calc-irradiance-hint" className="mt-1 text-xs text-helios-dark/60">
              Horizontal global irradiation at your postcode. Most of the UK sits between 2.2 and 3.2,
              so leave it at 2.80 if you do not know your figure. At this setting the array yields{" "}
              {number.format(yieldPerKwp)} kWh per kWp a year.
            </p>
          </div>
        </fieldset>

        <fieldset className="border border-helios-dark/10 bg-helios-surface p-4 sm:p-5">
          <legend className="px-1 text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
            Battery and usage
          </legend>

          <div className="mt-2">
            <div className="flex items-baseline justify-between gap-2">
              <label htmlFor="calc-battery" className="text-xs text-helios-dark/70">
                Battery size
              </label>
              <output htmlFor="calc-battery" className="font-serif text-base">
                {batteryKwh} kWh
              </output>
            </div>
            <input
              id="calc-battery"
              type="range"
              min={0}
              max={20}
              step={1}
              value={batteryKwh}
              onChange={(event) => setBatteryKwh(Number(event.target.value))}
              className="mt-2 h-10 w-full cursor-pointer accent-helios-dark"
              aria-describedby="calc-battery-hint"
            />
            <p id="calc-battery-hint" className="mt-1 text-xs text-helios-dark/60">
              A battery raises the share of generation used at home, from 35% with none to a ceiling of
              85%. It does not change how much the array generates.
            </p>
          </div>

          <UsageEntry
            id="calc-usage"
            label="Electricity use"
            annualKwh={usage}
            onChange={setUsage}
            presets={gasHeated ? GAS_USAGE_PRESETS : ELECTRIC_USAGE_PRESETS}
            className="mt-4"
            hint={
              heating === "none" ? (
                <>
                  No heating to replace, so only lighting, appliances and hot water are counted.{" "}
                  {ofgemSource}, put a gas-heated home at 2,500 kWh a year, with 1,600 low and 3,800
                  high.
                </>
              ) : gasHeated ? (
                <>
                  From your last bill or meter. {GAS_USAGE_HINT} The source is {ofgemSource}.
                </>
              ) : (
                <>From your last bill or meter. {ELECTRIC_USAGE_HINT}</>
              )
            }
          />
        </fieldset>

        <fieldset className="border border-helios-dark/10 bg-helios-surface p-4 sm:p-5">
          <legend className="px-1 text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
            Grants and where you live
          </legend>

          <div className="mt-2">
            <p className="text-xs text-helios-dark/70">Nation</p>
            <div role="group" aria-label="Nation" className="mt-1 grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: "england-wales", label: "England and Wales" },
                  { id: "scotland", label: "Scotland" },
                ] as { id: Country; label: string }[]
              ).map((option) => {
                const active = country === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setCountry(option.id)}
                    aria-pressed={active}
                    className={`min-h-[44px] border px-2 text-xs transition ${
                      active
                        ? "border-helios-dark bg-helios-dark text-helios-slate"
                        : "border-helios-dark/20 hover:border-helios-gold"
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="calc-heating" className="text-xs text-helios-dark/70">
              Heating now
            </label>
            <select
              id="calc-heating"
              value={heating}
              onChange={(event) => chooseHeating(event.target.value as Heating)}
              className="mt-1 h-11 w-full border border-helios-dark/15 bg-helios-surface px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-helios-dark"
            >
              <option value="mains-gas">Mains gas</option>
              <option value="oil-lpg">Oil or LPG, off the gas grid</option>
              <option value="electric">Electric heating</option>
              <option value="none">No heating to replace</option>
            </select>
          </div>

          <div className="mt-4 space-y-2">
            <label className="flex min-h-[44px] items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={heatPump}
                onChange={(event) => setHeatPump(event.target.checked)}
                className="h-5 w-5 accent-helios-dark"
              />
              I am also considering a heat pump
            </label>
            <label className="flex min-h-[44px] items-center gap-3 text-sm">
              <input
                type="checkbox"
                checked={lowIncome}
                onChange={(event) => setLowIncome(event.target.checked)}
                className="h-5 w-5 accent-helios-dark"
              />
              Means-tested benefits or household income under £36,000
            </label>
          </div>
        </fieldset>
      </div>

      <div className="space-y-4">
        <div className="border border-helios-dark/10 bg-helios-surface">
          <div className="flex items-baseline justify-between gap-2 px-4 pt-4 sm:px-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
              Your result
            </h2>
            <p className="text-[10px] uppercase tracking-wider text-helios-dark/60">Updates live</p>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-px bg-helios-dark/10">
            <div className="bg-helios-surface p-4">
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                System cost
              </dt>
              <dd className="mt-1 font-serif text-2xl">{gbp.format(result.systemCost)}</dd>
            </div>
            <div className="bg-helios-surface p-4">
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                Annual saving
              </dt>
              <dd className="mt-1 font-serif text-2xl">{gbp.format(result.annualSaving)}</dd>
            </div>
            <div className="bg-helios-surface p-4">
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                Payback
              </dt>
              <dd className="mt-1 font-serif text-2xl">
                {Number.isFinite(result.paybackYears) && result.paybackYears > 0
                  ? `${result.paybackYears.toFixed(1)} yrs`
                  : "never"}
              </dd>
            </div>
            <div className="bg-helios-surface p-4">
              <dt className="text-[10px] font-semibold uppercase tracking-wider text-helios-dark/60">
                ROI a year
              </dt>
              <dd className="mt-1 font-serif text-2xl">
                {result.roiPct > 0 ? `${result.roiPct.toFixed(1)}%` : "-"}
              </dd>
            </div>
          </dl>

          <dl className="divide-y divide-helios-dark/10 border-t border-helios-dark/10 px-4 text-sm sm:px-5">
            {[
              {
                label: "Generation",
                value: `${number.format(result.annualKwh)} kWh a year`,
                note: `${number.format(result.yieldPerKwp)} kWh per kWp`,
              },
              {
                label: "Used at home",
                value: `${number.format(result.selfConsumedKwh)} kWh`,
                // The pounds, not just the kWh: a reader pricing the kWh at the
                // import rate without the battery's losses gets a figure above
                // the saving, because the round trip keeps about 90% of it.
                note: `${Math.round(result.selfConsumptionShare * 100)}% of generation, ${gbp.format(
                  result.importSaving,
                )} avoided at import rate${batteryKwh > 0 ? ", after battery losses" : ""}`,
              },
              {
                label: "Exported",
                value: `${number.format(result.exportedKwh)} kWh`,
                note: `${gbp.format(result.exportIncome)} at export rate`,
              },
              {
                label: "Carbon saved",
                value: `${(result.carbonPerYearKg / 1000).toFixed(2)} t a year`,
                note: `${result.carbonLifetimeTonnes.toFixed(1)} t over ${RATES.lifetimeYears} years, allowing for panel decline`,
              },
              {
                label: "VAT",
                value: postRelief ? "5% included" : "0% now",
                note: postRelief
                  ? `${gbp.format(result.vatSaving)} above the VAT-free price`
                  : `${gbp.format(result.vatSaving)} more from 1 April 2027`,
              },
            ].map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-3 py-3">
                <dt className="text-helios-dark/70">{row.label}</dt>
                <dd className="text-right">
                  <span className="font-medium">{row.value}</span>
                  <span className="block text-xs text-helios-dark/60">{row.note}</span>
                </dd>
              </div>
            ))}
          </dl>

          <div className="px-4 pb-2 pt-3 sm:px-5">
            <InstallDateBasis checked={postRelief} onChange={setPostRelief} />
          </div>

          <div className="border-t border-helios-dark/10 px-4 py-3 text-xs text-helios-dark/60 sm:px-5">
            Cost: {gbp.format(result.panelCost)} for the array
            {batteryKwh > 0 ? `, ${gbp.format(result.batteryCost)} for ${batteryKwh} kWh of battery` : ""}
            {result.inverterExtra > 0 ? `, ${gbp.format(result.inverterExtra)} for the oversized inverter` : ""}
            . No grant reduces this figure: none of the schemes listed pays for solar panels. The roof
            designer and the simulator price the same kit from the same assumptions.
          </div>

          <div className="border-t border-helios-dark/10 px-4 py-3 text-xs leading-relaxed text-helios-dark/60 sm:px-5">
            <p>
              Payback is{" "}
              {Number.isFinite(result.paybackYears)
                ? `${result.paybackYears.toFixed(1)} years`
                : `not inside the ${RATES.lifetimeYears} years the array is modelled for`}
              . It counts electricity rising {Math.round(ENERGY.energyPriceRise * 100)}% a year above
              general inflation, panels easing {(ENERGY.panelDegradationPerYear * 100).toFixed(1)}% a
              year, and a replacement inverter at year {ENERGY.inverterReplacementYear} for{" "}
              {gbp.format(result.inverterReplacement)}. That replacement is only reached by a payback
              that runs past year {ENERGY.inverterReplacementYear}; a shorter one never gets there, so
              it is not charged for it. With prices flat it is{" "}
              {Number.isFinite(result.simplePaybackYears)
                ? `${result.simplePaybackYears.toFixed(1)} years`
                : "never"}
              : {gbp.format(result.netCost)} over {gbp.format(result.annualSaving)} a year.
            </p>
            <p className="mt-2">
              If you borrow, the Warm Homes Loan Scheme lends up to {gbp.format(result.loanCap)} at 0%
              with some lenders. On this system that is {gbp.format(result.loan.amount)} over{" "}
              {result.loan.months / 12} years, about {gbp.format(Math.round(result.loan.monthly))} a month
              and {gbp.format(result.loan.total)} in total. At zero interest it changes when you pay, not
              how much, so the payback above still stands.
            </p>
          </div>
        </div>

        <div className="border border-helios-dark/10 bg-helios-surface p-4 sm:p-5">
          <h2 className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-dark/60">
            Grant eligibility
          </h2>
          <ul className="mt-3 space-y-2">
            {grants.map((entry) => (
              <li key={entry.grant.id} className="border-b border-helios-dark/10 pb-2 last:border-0 last:pb-0">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-sm font-medium">{entry.grant.name}</span>
                  <span
                    className={`shrink-0 border px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                      VERDICT_STYLE[entry.verdict]
                    }`}
                  >
                    {VERDICT_LABEL[entry.verdict]}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-helios-dark/60">{entry.reason}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="border border-helios-dark/10 bg-helios-dark p-5 text-helios-slate">
          <p className="text-[11px] font-semibold uppercase tracking-eyebrow text-helios-gold">
            Next step
          </p>
          <p className="mt-2 text-sm leading-relaxed text-helios-slate/80">
            Take this array size into the system simulator to price a battery and an EV against it, or
            check a quote against these figures.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href={`/ecosystem/?kwp=${result.kwp.toFixed(2)}&azimuth=${azimuth}&pitch=${pitch}&usage=${usage}&battery=${batteryKwh}&ev=0`}
              className="inline-flex min-h-[44px] items-center rounded-full bg-helios-gold px-5 text-sm font-medium text-helios-dark transition hover:bg-helios-gold/90"
            >
              Model the whole system
            </Link>
            <Link
              href="/quote-checker/"
              className="inline-flex min-h-[44px] items-center rounded-full border border-helios-slate/30 px-5 text-sm font-medium transition hover:border-helios-gold hover:text-helios-gold"
            >
              Check the quote
            </Link>
          </div>
        </div>

        <p role="status" aria-live="polite" className="sr-only">
          {`${count} panels, ${result.kwp.toFixed(2)} kilowatt peak, ${number.format(
            result.annualKwh,
          )} kilowatt hours a year, system cost ${gbp.format(result.systemCost)}, annual saving ${gbp.format(
            result.annualSaving,
          )}.`}
        </p>
      </div>

      <div
        aria-hidden="true"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-helios-dark/15 bg-helios-slate/95 px-4 py-2 backdrop-blur lg:hidden"
      >
        <dl className="mx-auto flex max-w-md items-center justify-between gap-3">
          <div>
            <dt className="text-[9px] uppercase tracking-wider text-helios-dark/60">Cost</dt>
            <dd className="font-serif text-[15px] leading-tight">{gbp.format(result.systemCost)}</dd>
          </div>
          <div>
            <dt className="text-[9px] uppercase tracking-wider text-helios-dark/60">Saving a year</dt>
            <dd className="font-serif text-[15px] leading-tight">{gbp.format(result.annualSaving)}</dd>
          </div>
          <div className="text-right">
            <dt className="text-[9px] uppercase tracking-wider text-helios-dark/60">Payback</dt>
            <dd className="font-serif text-[15px] leading-tight">
              {Number.isFinite(result.paybackYears) && result.paybackYears > 0
                ? `${result.paybackYears.toFixed(1)} yrs`
                : "never"}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
