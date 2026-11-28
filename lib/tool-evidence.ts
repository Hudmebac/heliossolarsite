// The evidence panels under the calculator, the roof designer and the simulator.
//
// The three tools publish the same kinds of figure, so they share one panel and
// one implementation. The numbers in the prose are read from lib/energy.ts, the
// cap reference is read from the same module, and the layout margins come from
// the roof-design code that uses them: a change to the model cannot leave a panel
// describing the old numbers.
//
// Anything that is our own input says so, in those words. Anything traceable to
// a document is listed as a source with the day it was read.

import { CAP_REFERENCE, ENERGY, TARIFFS, type Tariff } from "./energy";
import { EDGE_MARGIN, PANEL_GAP } from "./roof-design";
import { GRANTS } from "./solar-calculator";

// The loan cap is read from the scheme list, so the panel and the simulator's
// battery table cannot quote different amounts.
const LOAN_CAP = GRANTS.find((grant) => grant.kind === "loan")?.capGbp ?? 0;

export type EvidenceItem = { label: string; text: string };
export type EvidenceSource = {
  label: string;
  url: string;
  read: string;
  detail?: string;
  published?: string;
};

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

const pence = (value: number) => `${value}p`;
const inCm = (metres: number) => `${Math.round(metres * 100)} cm`;

// The layout margins as the placement code sets them.
const OFFSETS = `a ${inCm(PANEL_GAP)} gap between them and a ${inCm(EDGE_MARGIN)} margin from its edge`;

function clock(hour: number): string {
  const whole = Math.floor(hour) % 24;
  const minutes = Math.round((hour - Math.floor(hour)) * 60);
  return `${String(whole).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function windows(list: { start: number; end: number }[]): string {
  return list.map((window) => `${clock(window.start)} to ${clock(window.end)}`).join(" and ");
}

// Written out from the tariff the model actually runs, so the panel cannot
// describe a window the simulation does not use.
function tariffShape(tariff: Tariff): string {
  if (tariff.cheapWindows.length === 0 && tariff.peakWindows.length === 0) {
    return `One rate all day at ${pence(tariff.dayRateP)}, with ${pence(tariff.exportRateP)} per kWh exported.`;
  }
  if (tariff.peakWindows.length === 0) {
    return `${pence(tariff.cheapRateP)} per kWh from ${windows(tariff.cheapWindows)}, ${pence(
      tariff.dayRateP,
    )} the rest of the day, with ${pence(tariff.exportRateP)} per kWh exported.`;
  }
  return `${pence(tariff.cheapRateP)} per kWh from ${windows(tariff.cheapWindows)}, ${pence(
    tariff.dayRateP,
  )} by day and ${pence(tariff.peakRateP)} from ${windows(tariff.peakWindows)}, with ${pence(
    tariff.exportRateP,
  )} per kWh exported.`;
}

const MCS_METHOD: EvidenceSource = {
  label: "MCS 032:2025, standard estimation method and the Kk tables",
  url: "https://mcscertified.com/wp-content/uploads/2025/02/MCS-032-2025-V1.0.pdf",
  read: "read 28 November 2026",
};

const PVGIS: EvidenceSource = {
  label: "European Commission JRC, PVGIS solar radiation data",
  url: "https://re.jrc.ec.europa.eu/pvg_tools/en/",
  read: "read 28 November 2026",
};

const OFGEM_CAP: EvidenceSource = {
  label: "Ofgem, energy price cap unit rates and standing charges",
  url: "https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges",
  read: "read 28 November 2026",
};

const OFGEM_SEG: EvidenceSource = {
  label: "Ofgem, Smart Export Guarantee",
  url: "https://www.ofgem.gov.uk/environmental-and-social-schemes/smart-export-guarantee-seg",
  read: "read 28 November 2026",
};

const VAT_NOTICE: EvidenceSource = {
  label: "HMRC, Energy-saving materials and heating equipment (VAT Notice 708/6)",
  detail: "0% to 31 March 2027, then 5%. Section 2.19 covers installed batteries.",
  url: "https://www.gov.uk/guidance/vat-on-energy-saving-materials-and-heating-equipment-notice-7086",
  read: "read 28 November 2026",
};

const LOAN_FACTSHEET: EvidenceSource = {
  label: "GOV.UK, Warm Homes Loan Scheme factsheet",
  detail: "Loans up to £15,000 for solar and £15,000 for a battery, open since 26 October 2026.",
  url: "https://www.gov.uk/government/news/warm-homes-loan-scheme-factsheet",
  published: "published 27 October 2026",
  read: "read 24 November 2026",
};

const DESNZ_FACTORS: EvidenceSource = {
  label: "DESNZ, greenhouse gas reporting: conversion factors 2026",
  url: "https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2026",
  read: "read 28 November 2026",
};

const GENERATION_ASSUMPTION: EvidenceItem = {
  label: "Generation",
  text: `${ENERGY.specificYield} kWh per kWp a year at due south and 35° pitch, scaled for the direction and pitch you set and multiplied by the array size. Shading, soiling, snow and inverter clipping are not modelled. ${ENERGY.specificYield} is a middle-of-Great-Britain figure, the kind the MCS Kk tables return for a zone in the middle of the country, not a reading for your postcode. Model assumption.`,
};

const RATES_ASSUMPTION: EvidenceItem = {
  label: "Rates",
  text: `${pence(ENERGY.importRateP)} per kWh avoided on import and ${pence(
    ENERGY.exportRateP,
  )} per kWh exported. The import figure sits below the ${pence(
    CAP_REFERENCE.importRateP,
  )} cap average for ${CAP_REFERENCE.period}, so a household on a capped default tariff would save more than this model shows. The export figure is the model's own, and your supplier sets the real one under the Smart Export Guarantee. Model assumptions.`,
};

// ---------- the solar and grant calculator ----------

export const CALCULATOR_ASSUMPTIONS: EvidenceItem[] = [
  {
    label: "Generation",
    text: `${ENERGY.specificYield} kWh per kWp a year at due south and 35° pitch, scaled for your direction, pitch and local irradiance, then simulated half an hour at a time across a year. Shading, soiling and snow are not modelled. Model assumption, anchored to the MCS Kk tables.`,
  },
  {
    label: "Self-consumption",
    text: "Simulated rather than assumed. A standard daily load shape is set against the array half an hour at a time, and any battery absorbs the surplus before it is exported. More use at home keeps more of the generation. Model assumption.",
  },
  RATES_ASSUMPTION,
  {
    label: "Cost",
    text: `${gbp.format(ENERGY.costPerKwp)} per kWp installed with a ${gbp.format(
      ENERGY.minimumCost,
    )} floor, ${gbp.format(ENERGY.batteryCostPerKwh)} per kWh of battery, ${gbp.format(
      ENERGY.inverterSurchargePerKwp,
    )} per kWp of inverter above the array size. A grant never reduces this figure, because none applies to solar, and the same figures price the roof designer and the simulator. VAT is 0% while the relief runs to ${ENERGY.vatReliefEnds}, then ${Math.round(
      ENERGY.vatAfterRelief * 100,
    )}%, which the install-date switch applies. Model assumptions.`,
  },
  {
    label: "Carbon",
    text: `${ENERGY.carbonFactor} kg CO2e per kWh, the DESNZ 2026 factor for UK grid electricity generated, held flat for ${ENERGY.lifetimeYears} years. A cleaner grid would lower the saving.`,
  },
  {
    label: "Payback and return",
    text: "Cost divided by the first-year saving, with no inflation, degradation, tariff change or finance cost. Model assumption.",
  },
  {
    label: "One model",
    text: "This page, the roof designer and the ecosystem simulator run these same assumptions and the same simulation. Enter the same system on any of the three and the payback matches.",
  },
];

export const CALCULATOR_SOURCES: EvidenceSource[] = [
  {
    label: "Ofgem, Boiler Upgrade Scheme: property owner guidance",
    detail:
      "£7,500 air or ground source, £2,500 air-to-air, £5,000 biomass, £9,000 off-gas oil or LPG homes to 31 March 2027.",
    url: "https://www.ofgem.gov.uk/environmental-and-social-schemes/boiler-upgrade-scheme-bus/property-owners",
    read: "read 24 November 2026",
  },
  {
    label: "GOV.UK, Apply for the Boiler Upgrade Scheme",
    detail: "Grant values and the extra £1,500 for oil and LPG homes until March 2027.",
    url: "https://www.gov.uk/apply-boiler-upgrade-scheme/what-you-can-get",
    read: "read 24 November 2026",
  },
  {
    label: "Home Energy Scotland, Grant and Loan",
    detail: "Heat pump grant and loan, and the loan-only position for solar thermal and hybrid PV.",
    url: "https://www.homeenergyscotland.org/home-energy-scotland-grant-loan",
    read: "read 24 November 2026",
  },
  {
    label: "GOV.UK, Extending the ECO4 end date: government response",
    detail: "ECO4 ends 31 December 2026 with no successor obligation.",
    url: "https://www.gov.uk/government/consultations/extending-the-eco4-end-date/outcome/extending-the-eco4-end-date-government-response-html",
    published: "published 23 January 2026",
    read: "read 24 November 2026",
  },
  {
    label: "GOV.UK, Apply for the Warm Homes: Local Grant",
    detail: "England, privately owned homes rated D to G, household income usually £36,000 or less.",
    url: "https://www.gov.uk/apply-warm-homes-local-grant",
    read: "read 24 November 2026",
  },
  LOAN_FACTSHEET,
  VAT_NOTICE,
  {
    label: "DESNZ, Greenhouse gas reporting: conversion factors 2026",
    detail: `UK grid electricity, generated: ${ENERGY.carbonFactor} kg CO2e per kWh.`,
    url: "https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2026",
    published: "published 11 June 2026",
    read: "read 24 November 2026",
  },
];

// ---------- the roof designer ----------

export const ROOF_DESIGNER_ASSUMPTIONS: EvidenceItem[] = [
  GENERATION_ASSUMPTION,
  {
    label: "Placement",
    text: `Modules sit inside the panel area you select, with ${OFFSETS}. When the whole roof outline is fitted instead, a usable share is applied by roof type, because eaves, hips and walkways are not usable. Model assumption.`,
  },
  {
    label: "Cost",
    text: `${gbp.format(ENERGY.costPerKwp)} per kWp installed, with a ${gbp.format(
      ENERGY.minimumCost,
    )} floor for a small array. No grant applies. VAT is 0% while the relief runs to ${
      ENERGY.vatReliefEnds
    }, then ${Math.round(
      ENERGY.vatAfterRelief * 100,
    )}%, which the install-date switch applies. Model assumption: a real price is a regional market figure, not a published list.`,
  },
  RATES_ASSUMPTION,
  {
    label: "Payback",
    text: "Cost divided by the first-year saving, with no inflation, degradation, tariff change, battery or finance cost. Model assumption.",
  },
];

export const ROOF_DESIGNER_SOURCES: EvidenceSource[] = [MCS_METHOD, PVGIS, OFGEM_CAP, OFGEM_SEG];

// ---------- the ecosystem simulator ----------

export const SIMULATOR_ASSUMPTIONS: EvidenceItem[] = [
  GENERATION_ASSUMPTION,
  // One line per tariff, so each shape is named and priced as the model runs it.
  ...TARIFFS.map((tariff) => ({
    label: tariff.label,
    text: `${tariffShape(tariff)} Model shape, not an offer from any supplier.`,
  })),
  {
    label: "Standing charge",
    text: `${gbp.format(ENERGY.standingChargePerYear)} a year on every tariff, against ${gbp.format(
      Math.round(CAP_REFERENCE.standingChargePerYear),
    )} a year implied by the cap average for ${CAP_REFERENCE.period}. Model assumption.`,
  },
  {
    label: "Battery",
    text: `${Math.round(ENERGY.batteryRoundTrip * 100)}% round trip, ${Math.round(
      ENERGY.batteryUsableShare * 100,
    )}% of nameplate capacity usable, ${gbp.format(
      ENERGY.batteryCostPerKwh,
    )} per kWh installed, and ${ENERGY.batteryLifetimeYears} years of life before replacement. That
      life is the shorter of the battery and the array, so the verdict on paying back uses it.
      Replacing the battery is not modelled, so a payback that would need longer than that life is
      reported as never repaying. Capacity fades ${
      Math.round(ENERGY.batteryFadePerYear * 100)
    }% a year, our own assumption rather than a warranty figure, so payback counts a smaller saving
      each year. Model assumptions.`,
  },
  {
    label: "Electric car",
    text: `${ENERGY.evKwhPerMile} kWh per mile with a ${ENERGY.evChargeRateKw} kW home charge rate, added to the household load. Model assumptions.`,
  },
  {
    label: "Load shape",
    text: "A standard half-hourly shape scaled to your annual use, with the evening peak carrying most of the import. Heating is not modelled beyond the electricity you enter. Model assumption.",
  },
  {
    label: "Grants and VAT",
    text: `No grant pays for storage, and none pays for solar PV on its own: the schemes cover heat pumps, insulation and, for some low-income homes, panels. The Warm Homes Loan Scheme lends up to ${gbp.format(
      LOAN_CAP,
    )} for a battery, which spreads the cost without changing payback. The one real adjustment is VAT: an installed battery or array is 0% to ${ENERGY.vatReliefEnds}, then ${Math.round(
      ENERGY.vatAfterRelief * 100,
    )}%, which all three tools apply when you set the install date after the relief.`,
  },
  {
    label: "Carbon",
    text: `${ENERGY.carbonFactor} kg CO2e per kWh for UK grid electricity generated, the DESNZ 2026 factor, held flat for ${ENERGY.lifetimeYears} years.`,
  },
];

export const SIMULATOR_SOURCES: EvidenceSource[] = [
  OFGEM_CAP,
  OFGEM_SEG,
  VAT_NOTICE,
  LOAN_FACTSHEET,
  DESNZ_FACTORS,
];
