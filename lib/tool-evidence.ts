// The evidence panels under the roof designer and the simulator.
//
// The calculator page lists its assumptions and sources inline. These two tools
// publish the same kinds of figure, so they get the same treatment, and the
// numbers in the prose are read from lib/energy.ts rather than typed again: a
// change to the model cannot leave the panel describing the old one.
//
// Anything that is our own input says so, in those words. Anything traceable to
// a document is listed as a source with the day it was read.

import { ENERGY, TARIFFS, type Tariff } from "./energy";

export type EvidenceItem = { label: string; text: string };
export type EvidenceSource = { label: string; url: string; read: string };

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

const pence = (value: number) => `${value}p`;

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

const DESNZ_FACTORS: EvidenceSource = {
  label: "DESNZ, greenhouse gas reporting: conversion factors 2026",
  url: "https://www.gov.uk/government/publications/greenhouse-gas-reporting-conversion-factors-2026",
  read: "read 28 November 2026",
};

const GENERATION_ASSUMPTION: EvidenceItem = {
  label: "Generation",
  text: `${ENERGY.specificYield} kWh per kWp a year at due south and 35° pitch, scaled for the direction and pitch you set and multiplied by the array size. Shading, soiling, snow and inverter clipping are not modelled. ${ENERGY.specificYield} is a middle-of-Great-Britain figure, the kind the MCS Kk tables return for a zone in the middle of the country, not a reading for your postcode. Model assumption.`,
};

export const ROOF_DESIGNER_ASSUMPTIONS: EvidenceItem[] = [
  GENERATION_ASSUMPTION,
  {
    label: "Placement",
    text: "Modules sit inside the panel area you select, with a 3 cm gap between them and a 40 cm margin from its edge. When the whole roof outline is fitted instead, a usable share is applied by roof type, because eaves, hips and walkways are not usable. Model assumption.",
  },
  {
    label: "Cost",
    text: `${gbp.format(ENERGY.costPerKwp)} per kWp installed, with a ${gbp.format(
      ENERGY.minimumCost,
    )} floor for a small array. No grant or VAT treatment is applied. Model assumption: a real price is a regional market figure, not a published list.`,
  },
  {
    label: "Rates",
    text: `${pence(ENERGY.importRateP)} per kWh avoided on import and ${pence(
      ENERGY.exportRateP,
    )} per kWh exported. The import figure sits below the October to December 2026 cap average of 26.32p, so a household on a capped default tariff would save more than this model shows. The export figure is the model's own, and your supplier sets the real one under the Smart Export Guarantee. Model assumptions.`,
  },
  {
    label: "Payback",
    text: "Cost divided by the first-year saving, with no inflation, degradation, tariff change, battery or finance cost. Model assumption.",
  },
];

export const ROOF_DESIGNER_SOURCES: EvidenceSource[] = [MCS_METHOD, PVGIS, OFGEM_CAP, OFGEM_SEG];

export const SIMULATOR_ASSUMPTIONS: EvidenceItem[] = [
  GENERATION_ASSUMPTION,
  // One line per tariff, so each shape is named and priced as the model runs it.
  ...TARIFFS.map((tariff) => ({
    label: tariff.label,
    text: `${tariffShape(tariff)} Model shape, not an offer from any supplier.`,
  })),
  {
    label: "Standing charge",
    text: `${gbp.format(ENERGY.standingChargePerYear)} a year on every tariff, against roughly ${
      gbp.format(200)
    } a year implied by the current cap average for electricity. Model assumption.`,
  },
  {
    label: "Battery",
    text: `${Math.round(ENERGY.batteryRoundTrip * 100)}% round trip, ${Math.round(
      ENERGY.batteryUsableShare * 100,
    )}% of nameplate capacity usable, ${gbp.format(
      ENERGY.batteryCostPerKwh,
    )} per kWh installed. Model assumptions.`,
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
    label: "Carbon",
    text: `${ENERGY.carbonFactor} kg CO2e per kWh for UK grid electricity generated, the DESNZ 2026 factor, held flat for ${ENERGY.lifetimeYears} years.`,
  },
];

export const SIMULATOR_SOURCES: EvidenceSource[] = [OFGEM_CAP, OFGEM_SEG, DESNZ_FACTORS];
