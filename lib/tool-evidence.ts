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
  detail: `${pence(CAP_REFERENCE.importRateP)} average electricity for ${CAP_REFERENCE.period}, then ${pence(
    CAP_REFERENCE.nextImportRateP,
  )} for ${CAP_REFERENCE.nextPeriod}; ${pence(
    (CAP_REFERENCE.standingChargePerYear * 100) / 365,
  )} a day standing charge.`,
  url: "https://www.ofgem.gov.uk/your-energy-supply/your-energy-bill/energy-price-cap-unit-rates-and-standing-charges",
  read: "read 28 November 2026",
};

const IFS_PRICES: EvidenceSource = {
  label: "Institute for Fiscal Studies, Electricity prices, September 2026",
  detail:
    "UK domestic electricity has risen faster than other goods and services since 1990, on DESNZ and IEA data. The direction is measured; the rate this model uses is its own.",
  url: "https://ifs.org.uk/system/files/2026-09/Electricity-prices-Sept-26.pdf",
  published: "published 22 September 2026",
  read: "read 28 November 2026",
};

const NREL_DEGRADATION: EvidenceSource = {
  label: "National Laboratory of the Rockies (NREL until December 2025), photovoltaic degradation rates",
  detail:
    "Nearly 2,000 field measurements, median degradation 0.5% a year, which is the rate this model charges. Published in 2012 as the National Renewable Energy Laboratory; the laboratory was renamed the National Laboratory of the Rockies in December 2025 and nrel.gov was retired in May 2026, which is why the link is on nlr.gov.",
  url: "https://docs.nlr.gov/docs/fy12osti/51664.pdf",
  read: "read 1 December 2026",
};

const EST_SOLAR: EvidenceSource = {
  label: "Energy Saving Trust, solar panels: costs, savings and benefits",
  detail:
    "Panels last 25 years or more; an inverter needs replacing after around 12 years. That is the replacement year the model uses.",
  url: "https://energysavingtrust.org.uk/advice/solar-panels/",
  read: "read 28 November 2026",
};

const INVERTER_COST: EvidenceSource = {
  label: "GreenMatch, solar PV inverter replacement cost in the UK",
  detail:
    "A domestic string inverter replacement is quoted at £500 to £1,500 installed. The model prices it inside that range, scaled to the array.",
  url: "https://www.greenmatch.co.uk/solar-energy/inverter-replacement",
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
    text: `${ENERGY.carbonFactor} kg CO2e per kWh, the DESNZ 2026 factor for UK grid electricity generated, counted over ${ENERGY.lifetimeYears} years with generation easing ${(ENERGY.panelDegradationPerYear * 100).toFixed(1)}% a year as the panels age. A cleaner grid would lower the saving.`,
  },
  {
    label: "Payback",
    text: `The capital after any grant, set against a saving that grows ${Math.round(
      ENERGY.energyPriceRise * 100,
    )}% a year in real terms while output falls ${(ENERGY.panelDegradationPerYear * 100).toFixed(
      1,
    )}% a year, with a replacement inverter at year ${ENERGY.inverterReplacementYear}. A payback not reached by year ${ENERGY.lifetimeYears} is reported as never. The page also prints the flat-price answer, which is capital divided by year one. The price rise and the inverter price are model assumptions; the decline is NLR's median (NREL until December 2025) and the year is the Energy Saving Trust's.`,
  },
  {
    label: "Finance",
    text: `The Warm Homes Loan Scheme lends up to ${gbp.format(
      LOAN_CAP,
    )} for solar and the same again for a battery, and some lenders charge no interest. At 0% the total repaid is the amount borrowed, so it changes when you pay, not the payback; the monthly instalment is printed because that is what has to be found. A loan is not a grant.`,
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
  OFGEM_CAP,
  IFS_PRICES,
  NREL_DEGRADATION,
  EST_SOLAR,
  INVERTER_COST,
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
    text: `Cost divided into a saving that grows ${Math.round(
      ENERGY.energyPriceRise * 100,
    )}% a year in real terms while output falls ${(ENERGY.panelDegradationPerYear * 100).toFixed(
      1,
    )}% a year, with a replacement inverter at year ${ENERGY.inverterReplacementYear}. No battery, finance or tariff change beyond the shared rates. A payback not reached by year ${ENERGY.lifetimeYears} is reported as never. Model assumptions, on NLR's decline and the Energy Saving Trust's replacement year.`,
  },
];

export const ROOF_DESIGNER_SOURCES: EvidenceSource[] = [
  MCS_METHOD,
  PVGIS,
  OFGEM_CAP,
  OFGEM_SEG,
  NREL_DEGRADATION,
  EST_SOLAR,
  INVERTER_COST,
];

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
    )} per kWh installed, and ${
      ENERGY.batteryLifetimeYears
    } years of life before replacement, the shorter of the battery and the array. The verdict judges a
      payback inside that life, and a payback needing longer is still printed in years and marked with a
      dagger, because the pack that was bought will not reach it. A replacement is priced at the same rate and assumed
      to start back at full capacity. Capacity fades ${
      Math.round(ENERGY.batteryFadePerYear * 100)
    }% a year, an assumption of ours rather than a warranty figure, while the saving rises ${
      Math.round(ENERGY.energyPriceRise * 100)
    }% a year with prices, so each year's saving is the last one times both. Model assumptions.`,
  },
  {
    label: "Price rise and replacement",
    text: `Savings grow ${Math.round(
      ENERGY.energyPriceRise * 100,
    )}% a year in real terms. That rate is this model's assumption, not a forecast: Ofgem's cap moves from ${
      CAP_REFERENCE.importRateP
    }p for ${CAP_REFERENCE.period} to ${
      CAP_REFERENCE.nextImportRateP
    }p for ${
      CAP_REFERENCE.nextPeriod
    }, so prices plainly move by more than the model allows for. Array output falls ${(
      ENERGY.panelDegradationPerYear * 100
    ).toFixed(1)}% a year, NLR's median, and one inverter is replaced at year ${
      ENERGY.inverterReplacementYear
    } for ${gbp.format(ENERGY.inverterReplacementFloor)} plus ${gbp.format(
      ENERGY.inverterReplacementPerKwp,
    )} per kWp, inside the £500 to £1,500 a domestic replacement is quoted at.`,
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
    )} for a battery at 0% with some lenders, where the total repaid equals the amount borrowed, so it spreads the cost without changing payback. The one real adjustment is VAT: an installed battery or array is 0% to ${ENERGY.vatReliefEnds}, then ${Math.round(
      ENERGY.vatAfterRelief * 100,
    )}%, which all three tools apply when you set the install date after the relief.`,
  },
  {
    label: "Carbon",
    text: `${ENERGY.carbonFactor} kg CO2e per kWh for UK grid electricity generated, the DESNZ 2026 factor, counted over ${ENERGY.lifetimeYears} years with generation easing ${(ENERGY.panelDegradationPerYear * 100).toFixed(1)}% a year.`,
  },
];

export const SIMULATOR_SOURCES: EvidenceSource[] = [
  OFGEM_CAP,
  OFGEM_SEG,
  VAT_NOTICE,
  LOAN_FACTSHEET,
  DESNZ_FACTORS,
  IFS_PRICES,
  NREL_DEGRADATION,
  EST_SOLAR,
  INVERTER_COST,
];
