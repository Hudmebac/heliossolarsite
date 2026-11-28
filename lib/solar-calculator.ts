// Solar and grant calculator model.
//
// Everything here is arithmetic on the values the user supplies plus the
// constants below. The constants that are not ours are cited, with the date
// they were read, in the sources list on the page. Nothing here is a quote.

import { PANEL_SIZE, type PanelWattage, type RoofTypeId } from "./roof-design";
import { ENERGY, modelSystem, roundKwh, systemCost, zeroRateLoan } from "./energy";

// Only the figures this page prints as its own assumptions live here. The
// energy model itself - yield, tariffs, battery and system costs - is shared
// with the roof designer and the simulator in lib/energy.ts.
export const RATES = {
  specificYield: ENERGY.specificYield,
  // DESNZ greenhouse gas conversion factors 2026, UK electricity generated
  // (Scope 2), 0.13096 kg CO2e per kWh. Published 11 June 2026.
  carbonFactor: ENERGY.carbonFactor,
  lifetimeYears: ENERGY.lifetimeYears,
  // 0% VAT on energy-saving materials runs to 31 March 2027, then 5%.
  vatAfterRelief: ENERGY.vatAfterRelief,
  vatReliefEnds: ENERGY.vatReliefEnds,
};

export type CalculatorInput = {
  roofType: RoofTypeId;
  count: number;
  wattage: PanelWattage;
  inverterKwp: number;
  batteryKwh: number;
  azimuth: number;
  pitch: number;
  irradiance: number;
  annualUsage: number;
  // 0 while the relief runs, ENERGY.vatAfterRelief for work from 1 April 2027.
  vatRate?: number;
};

export type CalculatorResult = {
  kwp: number;
  panelAreaM2: number;
  annualKwh: number;
  yieldPerKwp: number;
  selfConsumedKwh: number;
  exportedKwh: number;
  selfConsumptionShare: number;
  importSaving: number;
  exportIncome: number;
  annualSaving: number;
  panelCost: number;
  batteryCost: number;
  inverterExtra: number;
  systemCost: number;
  // The capital left to repay after any grant and the VAT in systemCost.
  netCost: number;
  // What the 5% adds over the VAT-free price, whichever basis is shown.
  vatSaving: number;
  vatRate: number;
  // Net cost over the first-year saving, with prices held flat.
  simplePaybackYears: number;
  // The published figure: prices rising, output easing, one inverter replaced.
  paybackYears: number;
  inverterReplacement: number;
  // The 0% loan the Warm Homes Loan Scheme can offer against this system.
  loan: { amount: number; monthly: number; total: number; interest: number; months: number };
  // The scheme's cap, so the page can print what it lends against.
  loanCap: number;
  roiPct: number;
  carbonPerYearKg: number;
  carbonLifetimeTonnes: number;
};

export function calculate(input: CalculatorInput): CalculatorResult {
  const kwp = (input.count * input.wattage) / 1000;
  const module = PANEL_SIZE[input.wattage];
  const panelAreaM2 = input.count * module.width * module.height;

  // The same half-hourly model as the roof designer and the simulator. Given
  // the same array, direction, pitch, use and battery, all three return the
  // same generation, the same system cost and the same payback.
  const model = modelSystem({
    kwp,
    batteryKwh: input.batteryKwh,
    inverterKwp: Math.max(input.inverterKwp, kwp),
    annualUsageKwh: input.annualUsage,
    azimuth: input.azimuth,
    pitch: input.pitch,
    irradiance: input.irradiance,
    vatRate: input.vatRate ?? 0,
  });
  // The 5% figure is always quoted against the VAT-free price, so it reads the
  // same whether or not the install-date switch is on.
  const vatFreeCost = systemCost({
    kwp,
    batteryKwh: input.batteryKwh,
    inverterKwp: Math.max(input.inverterKwp, kwp),
  }).total;

  const generation = model.year.generationKwh;
  const annualKwh = roundKwh(generation);
  const exportedKwh = Math.round(model.year.exportKwh);
  const selfConsumedKwh = Math.max(0, Math.round(generation - model.year.exportKwh));
  const selfConsumptionShare = generation > 0 ? (generation - model.year.exportKwh) / generation : 0;

  const annualSaving = model.annualSaving;
  const exportIncome = Math.round((model.year.exportKwh * ENERGY.exportRateP) / 100);
  // Panels fade, so a lifetime total that multiplies year one by 25 overstates
  // it. This is the sum of the annual decline factors over the life, as a share
  // of the flat total.
  const lifetimeShare =
    ENERGY.panelDegradationPerYear > 0
      ? (1 - Math.pow(1 - ENERGY.panelDegradationPerYear, ENERGY.lifetimeYears)) /
        (ENERGY.panelDegradationPerYear * ENERGY.lifetimeYears)
      : 1;
  // The rest of the saving is import avoided, after any battery losses.
  const importSaving = Math.max(0, annualSaving - exportIncome);

  // The one scheme that can pay towards this kit lends rather than grants, at 0%
  // with some lenders. At zero interest the total repaid is the amount borrowed.
  const loanCap = GRANTS.find((grant) => grant.kind === "loan")?.capGbp ?? 0;
  const loan = zeroRateLoan(Math.min(model.netCost, loanCap), 60);

  return {
    kwp,
    panelAreaM2,
    annualKwh,
    yieldPerKwp: kwp > 0 ? Math.round(generation / kwp) : 0,
    selfConsumedKwh,
    exportedKwh,
    selfConsumptionShare,
    importSaving,
    exportIncome,
    annualSaving,
    panelCost: model.cost.panelCost,
    batteryCost: model.cost.batteryCost,
    inverterExtra: model.cost.inverterExtra,
    systemCost: model.cost.total,
    netCost: model.netCost,
    vatSaving: Math.round(vatFreeCost * ENERGY.vatAfterRelief),
    vatRate: input.vatRate ?? 0,
    simplePaybackYears: model.simplePaybackYears,
    paybackYears: model.paybackYears,
    inverterReplacement: model.inverterReplacement,
    loan: { amount: Math.min(model.netCost, loanCap), ...loan },
    loanCap,
    roiPct: model.returnPct,
    carbonPerYearKg: Math.round(annualKwh * ENERGY.carbonFactor),
    carbonLifetimeTonnes:
      (annualKwh * ENERGY.carbonFactor * ENERGY.lifetimeYears * lifetimeShare) / 1000,
  };
}

// ---------- grants ----------
// Amounts and deadlines were read from the scheme's own page on 24 November
// 2026. Every entry carries its link so the figure can be checked again.

export type GrantId = "bus" | "hes" | "eco4" | "whlg" | "loan" | "vat";

export type Grant = {
  id: GrantId;
  name: string;
  scope: string;
  pays: string;
  // Whether the scheme pays out, lends, or changes the tax rate. A loan spreads
  // a cost without reducing it, and the simulator's battery table says so.
  kind: "grant" | "loan" | "tax";
  // What the scheme does for a battery, in the same words on every surface.
  battery: string;
  // The most the scheme will put towards one item, in pounds.
  capGbp?: number;
  amount: string;
  deadline: string;
  url: string;
};

export const GRANTS: Grant[] = [
  {
    id: "bus",
    name: "Boiler Upgrade Scheme",
    scope: "England and Wales",
    pays: "Heat pumps, and biomass boilers in limited cases. Not solar panels.",
    kind: "grant",
    battery: "No. It pays for heat pumps and biomass boilers, not storage.",
    amount: "£7,500 for an air or ground source heat pump, £2,500 air-to-air, £5,000 biomass, £9,000 off-gas oil or LPG homes until 31 March 2027",
    deadline: "Open, funded to 31 March 2030",
    url: "https://www.ofgem.gov.uk/environmental-and-social-schemes/boiler-upgrade-scheme-bus/property-owners",
  },
  {
    id: "hes",
    name: "Home Energy Scotland Grant and Loan",
    scope: "Scotland",
    pays: "Heat pumps, insulation and some solar water heating. No grant for solar PV on its own.",
    kind: "grant",
    battery: "No. The loan covers solar thermal or hybrid PV, not a battery.",
    amount: "£7,500 grant plus £7,500 loan for a heat pump, £5,000 loan for solar thermal or hybrid PV",
    deadline: "Open",
    url: "https://www.homeenergyscotland.org/home-energy-scotland-grant-loan",
  },
  {
    id: "eco4",
    name: "ECO4",
    scope: "Great Britain",
    pays: "Insulation, heating and sometimes solar, delivered by your energy supplier for low-income homes.",
    kind: "grant",
    battery: "No storage. Some low-income homes get solar panels through their supplier; a battery would be an extra you pay for.",
    amount: "No fixed sum. The supplier decides what it funds and you may pay part.",
    deadline: "Ends 31 December 2026, with no successor obligation",
    url: "https://www.ofgem.gov.uk/environmental-and-social-schemes/energy-company-obligation-eco",
  },
  {
    id: "whlg",
    name: "Warm Homes: Local Grant",
    scope: "England",
    pays: "Insulation, heating and low-carbon heat for privately owned homes rated D to G.",
    kind: "grant",
    battery: "No. Insulation, heating and low-carbon heat, not storage.",
    amount: "Up to £16,600 for energy performance and £16,600 for low-carbon heat per home",
    deadline: "Delivery to 31 March 2028, while council funding lasts",
    url: "https://www.gov.uk/apply-warm-homes-local-grant",
  },
  {
    id: "loan",
    name: "Warm Homes Loan Scheme",
    scope: "Great Britain",
    pays: "A loan, not a grant. Solar panels and batteries are eligible.",
    kind: "loan",
    battery:
      "As a loan, not a grant: up to £15,000 for a battery, and some lenders are interest free. It spreads the cost without reducing it.",
    capGbp: 15000,
    amount: "Up to £15,000 for solar and up to £15,000 for a battery, some lenders interest free",
    deadline: "Open since 26 October 2026",
    url: "https://www.gov.uk/government/news/warm-homes-loan-scheme-factsheet",
  },
  {
    id: "vat",
    name: "0% VAT on energy-saving materials",
    scope: "Great Britain",
    pays: "Installed solar panels, batteries, heat pumps and insulation in homes.",
    kind: "tax",
    battery:
      "Yes, indirectly. A battery installed in a home is 0% VAT to 31 March 2027, then 5%. Buying the box without installation stays at 20%.",
    amount: "0% now, 5% from 1 April 2027",
    deadline: "Relief ends 31 March 2027",
    url: "https://www.gov.uk/guidance/vat-on-energy-saving-materials-and-heating-equipment-notice-7086",
  },
];

export type GrantVerdict = "applies" | "check" | "not-for-you";

export type GrantReadout = {
  grant: Grant;
  verdict: GrantVerdict;
  reason: string;
};

export function assessGrants(input: {
  country: "england-wales" | "scotland";
  heating: "mains-gas" | "oil-lpg" | "electric" | "none";
  lowIncome: boolean;
  heatPump: boolean;
  inEngland: boolean;
}): GrantReadout[] {
  const { country, heating, lowIncome, heatPump, inEngland } = input;

  return GRANTS.map((grant) => {
    switch (grant.id) {
      case "bus": {
        if (country !== "england-wales") {
          return { grant, verdict: "not-for-you", reason: "England and Wales only." };
        }
        if (!heatPump) {
          return {
            grant,
            verdict: "check",
            reason: "Worth checking if you add a heat pump. It does not pay for solar.",
          };
        }
        const offGas = heating === "oil-lpg";
        return {
          grant,
          verdict: "applies",
          reason: offGas
            ? "£9,000 because the home is heated by oil or LPG and is off the gas grid, until 31 March 2027."
            : "£7,500 off an air or ground source heat pump, claimed by your MCS installer.",
        };
      }
      case "hes": {
        if (country !== "scotland") {
          return { grant, verdict: "not-for-you", reason: "Scotland only." };
        }
        if (!heatPump) {
          return {
            grant,
            verdict: "check",
            reason: "The loan covers solar thermal or hybrid PV. It does not fund solar PV on its own.",
          };
        }
        return {
          grant,
          verdict: "applies",
          reason: "£7,500 grant plus a £7,500 interest-free loan for a whole-house heat pump.",
        };
      }
      case "eco4": {
        if (!lowIncome) {
          return {
            grant,
            verdict: "not-for-you",
            reason: "For homes on means-tested benefits or referred by a council.",
          };
        }
        return {
          grant,
          verdict: "check",
          reason: "Ask your supplier now: the scheme ends on 31 December 2026.",
        };
      }
      case "whlg": {
        if (!inEngland) {
          return { grant, verdict: "not-for-you", reason: "England only." };
        }
        if (!lowIncome) {
          return {
            grant,
            verdict: "check",
            reason: "Income is usually capped at £36,000, or the postcode or a benefit qualifies.",
          };
        }
        return {
          grant,
          verdict: "check",
          reason: "Apply through your council. The home needs an EPC of D to G.",
        };
      }
      case "loan": {
        return {
          grant,
          verdict: "check",
          reason: "A loan against the system, at the lender's rate. It is not a discount.",
        };
      }
      case "vat": {
        return {
          grant,
          verdict: "applies",
          reason: "Installed solar and batteries carry no VAT until 31 March 2027, then 5%.",
        };
      }
    }
  });
}
