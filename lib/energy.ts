// The single energy model.
//
// The roof designer, the solar calculator and the ecosystem simulator all read
// their assumptions from this file and run this same half-hourly simulation.
// That is deliberate: one array must produce one payback, whichever page it is
// entered on. Change a number here and every tool moves together.
//
// Honesty constraints, matching the rest of the site:
// - Every constant below is printed in the UI as an assumption.
// - Nothing here is a quote, a market statistic or a forecast of prices.
// - The named smart tariffs are modelled rates, labelled as such, not offers.

export type Season = "winter" | "spring" | "summer" | "autumn";
export type TariffId = "standard" | "intelligent" | "flux";

export const ENERGY = {
  // kWh per kWp per year, due south at 35 degrees pitch.
  specificYield: 950,
  // kWh per square metre per day. The calculator's default, and the reference
  // that the irradiance slider scales against.
  referenceIrradiance: 2.8,
  // The standard-variable case used by every tool unless a tariff is chosen.
  importRateP: 24.5,
  exportRateP: 15,
  standingChargePerYear: 190,
  // Installed cost before any grant or VAT treatment.
  costPerKwp: 1150,
  minimumCost: 2500,
  batteryCostPerKwh: 750,
  inverterSurchargePerKwp: 200,
  batteryRoundTrip: 0.9,
  batteryUsableShare: 0.9,
  evKwhPerMile: 0.3,
  evChargeRateKw: 7.4,
  // Used by the roof designer, which has no usage input of its own, and as the
  // calculator's opening figure.
  defaultAnnualUsage: 3500,
  lifetimeYears: 25,
  // A home battery is usually warranted for 10 to 15 years, so the model credits
  // it with 12. Whether storage pays for itself is judged over the shorter of
  // this and the array's life, and replacement is not modelled.
  batteryLifetimeYears: 12,
  // Capacity fade, as a share of the starting capacity lost each year. Our own
  // assumption, not a warranty figure: it leaves about 82% capacity at ten years.
  batteryFadePerYear: 0.02,
  // Whether a replacement pack starts back at full capacity. An assumption: the
  // alternative, a second pack inheriting the first one's fade, is worse for the
  // buyer and would make every replacement result identical or later.
  batteryFadeResetsOnReplacement: true,
  // The model's price path, in today's money: the saving grows with this each
  // year, so capital, grants and the printed pounds all stay in present-day
  // terms. Our assumption, and not a forecast: Ofgem's own cap moved from 26.32p
  // to 32.69p between the two quarters in CAP_REFERENCE below.
  energyPriceRise: 0.03,
  // Output declines as the modules age. NREL's review of field measurements puts
  // the median at 0.5% a year, and the model charges that every year.
  panelDegradationPerYear: 0.005,
  // One inverter is expected during the array's life. The Energy Saving Trust
  // puts the replacement at around year 12; the price below is ours, inside the
  // £500 to £1,500 a domestic replacement is quoted at, and scales with the array.
  inverterReplacementYear: 12,
  inverterReplacementFloor: 800,
  inverterReplacementPerKwp: 200,
  // DESNZ 2026, UK electricity generated, kg CO2e per kWh.
  carbonFactor: 0.13096,
  vatAfterRelief: 0.05,
  // HMRC VAT Notice 708/6 section 2.19: an installed battery is zero-rated to
  // this date, then reverts to the 5% reduced rate.
  vatReliefEnds: "31 March 2027",
  vatRateFrom: "1 April 2027",
} as const;

// The public reference points the model's own rates are set against. Held here,
// with the period they belong to, so the evidence panels quote the cap instead of
// carrying a copy of it that can go stale.
export const CAP_REFERENCE = {
  period: "1 October to 31 December 2026",
  // Ofgem average electricity unit rate, direct debit, over that period.
  importRateP: 26.32,
  // Ofgem average electricity standing charge over the same period: 54.83p a
  // day, £200.13 a year.
  standingChargePerYear: 200.13,
  // The next cap, which is the dated evidence that prices move at all: the same
  // average unit rate is 32.69p for the following quarter.
  nextPeriod: "1 January to 31 March 2027",
  nextImportRateP: 32.69,
} as const;

// ---------- orientation and local sun ----------

// Deviation from due south costs yield along a cosine curve that runs from 1.00
// due south to a 0.55 floor due north, so east, north-east and north stay
// ordered instead of collapsing onto one value.
export function azimuthFactor(azimuth: number): number {
  const deviation = Math.abs(((((azimuth - 180) % 360) + 540) % 360) - 180);
  return 0.55 + 0.45 * ((Math.cos((deviation * Math.PI) / 180) + 1) / 2);
}

export function pitchFactor(pitch: number): number {
  return 0.72 + 0.28 * Math.max(0, Math.cos(((pitch - 35) * Math.PI) / 180));
}

// Everything that scales the array's output away from the south, 35 degree,
// reference-irradiance case the specific yield is stated for.
export function siteFactor(input: {
  azimuth?: number;
  pitch?: number;
  irradiance?: number;
}): number {
  const azimuth = input.azimuth ?? 180;
  const pitch = input.pitch ?? 35;
  const irradiance = input.irradiance ?? ENERGY.referenceIrradiance;
  return (
    azimuthFactor(azimuth) *
    pitchFactor(pitch) *
    (Math.max(0, irradiance) / ENERGY.referenceIrradiance)
  );
}

// ---------- tariffs ----------

export type Tariff = {
  id: TariffId;
  label: string;
  blurb: string;
  cheapWindows: { start: number; end: number }[];
  cheapRateP: number;
  dayRateP: number;
  peakWindows: { start: number; end: number }[];
  peakRateP: number;
  exportRateP: number;
};

export const TARIFFS: Tariff[] = [
  {
    id: "standard",
    label: "Standard variable",
    blurb: "One flat rate all day at the shared assumption, with a 15p export rate. The baseline case.",
    cheapWindows: [],
    cheapRateP: ENERGY.importRateP,
    dayRateP: ENERGY.importRateP,
    peakWindows: [],
    peakRateP: ENERGY.importRateP,
    exportRateP: ENERGY.exportRateP,
  },
  {
    id: "intelligent",
    label: "Cheap overnight window",
    blurb: "A modelled six-hour overnight window at 7.5p, with the rest of the day near the flat rate.",
    cheapWindows: [{ start: 23.5, end: 5.5 }],
    cheapRateP: 7.5,
    dayRateP: 26.5,
    peakWindows: [],
    peakRateP: 26.5,
    exportRateP: ENERGY.exportRateP,
  },
  {
    id: "flux",
    label: "Three-window smart tariff",
    blurb: "A modelled tariff with a cheap early-morning window and a higher evening peak rate.",
    cheapWindows: [{ start: 2, end: 5 }],
    cheapRateP: 14,
    dayRateP: 26,
    peakWindows: [{ start: 16, end: 19 }],
    peakRateP: 36,
    exportRateP: ENERGY.exportRateP,
  },
];

export const DEFAULT_TARIFF: TariffId = "standard";

export function tariffById(id: TariffId): Tariff {
  return TARIFFS.find((candidate) => candidate.id === id) ?? TARIFFS[0];
}

export const BATTERY_SIZES = [0, 2, 5, 9.5, 15, 20];

// ---------- typical household electricity ----------
//
// Ofgem's Typical Domestic Consumption Values from 1 July 2026 are 1,600,
// 2,500 and 3,800 kWh a year for single-rate electricity in gas-heated homes.
// A home without gas carries its heating on the electricity bill, so it gets a
// different list: the 5,800 kWh case the model already used, plus the table's
// all-electric 4-5 bed heat pump range of 8,000 to 11,800 kWh.
//
// Both lists live here because the calculator and the simulator ask the same
// question of the same household, and must offer the same answers.
export type UsagePreset = { kwh: number; label: string };

export const GAS_USAGE_PRESETS: UsagePreset[] = [
  { kwh: 1600, label: "1,600 kWh - small home" },
  { kwh: 2500, label: "2,500 kWh - typical home" },
  { kwh: 3800, label: "3,800 kWh - larger home" },
];

export const ELECTRIC_USAGE_PRESETS: UsagePreset[] = [
  { kwh: 5800, label: "5,800 kWh - heat pump, smaller home" },
  { kwh: 8000, label: "8,000 kWh - all-electric, large home" },
  { kwh: 11800, label: "11,800 kWh - all-electric, high use" },
];

export const GAS_USAGE_HINT =
  "Ofgem's 2026 bands put a gas-heated home at 2,500 kWh of electricity a year: 1,600 low, 3,800 high. Gas is not part of this model, and an electric car is modelled separately.";
export const ELECTRIC_USAGE_HINT =
  "No gas means heating and hot water sit on the electricity bill. An all-electric 4-5 bed home with a heat pump uses 8,000 to 11,800 kWh a year; 5,800 kWh is the smaller-home case this model already used. Your meter reading beats any average.";
export const OFGEM_TDCV_URL =
  "https://www.ofgem.gov.uk/consultation/review-typical-domestic-consumption-values";

// What the figure should become when a household switches between gas and
// electric heating. Only a figure that is still one of the offered presets is
// replaced: anything typed from a meter is the household's own reading and is
// left alone.
export function usageWhenSwitchingHeating(currentKwh: number, toGas: boolean): number {
  if (toGas && ELECTRIC_USAGE_PRESETS.some((preset) => preset.kwh === currentKwh)) return 2500;
  if (!toGas && GAS_USAGE_PRESETS.some((preset) => preset.kwh === currentKwh)) return 8000;
  return currentKwh;
}

// ---------- the half-hourly model ----------

const SLOTS = 48;

const SEASON_SPEC: Record<Season, { sunrise: number; sunset: number; peak: number; weight: number }> = {
  winter: { sunrise: 8.1, sunset: 16.2, peak: 0.42, weight: 90 },
  spring: { sunrise: 6.0, sunset: 20.0, peak: 0.72, weight: 92 },
  summer: { sunrise: 4.8, sunset: 21.3, peak: 0.78, weight: 92 },
  autumn: { sunrise: 7.4, sunset: 18.4, peak: 0.5, weight: 91 },
};

export const SEASONS: Season[] = ["winter", "spring", "summer", "autumn"];

export const SEASON_LABELS: Record<Season, string> = {
  winter: "January",
  spring: "April",
  summer: "July",
  autumn: "October",
};

export type MonthId =
  | "jan"
  | "feb"
  | "mar"
  | "apr"
  | "may"
  | "jun"
  | "jul"
  | "aug"
  | "sep"
  | "oct"
  | "nov"
  | "dec";

export const MONTH_IDS: MonthId[] = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];

export const MONTH_LABELS: Record<MonthId, string> = {
  jan: "January",
  feb: "February",
  mar: "March",
  apr: "April",
  may: "May",
  jun: "June",
  jul: "July",
  aug: "August",
  sep: "September",
  oct: "October",
  nov: "November",
  dec: "December",
};

type DaySpec = { sunrise: number; sunset: number; peak: number };

// The annual model runs on four representative seasons. The chart allows any
// month, so the months between the anchors are interpolated from them rather
// than pretending to a fifth set of measured days. January, April, July and
// October keep the season values exactly.
const MONTH_SPEC = (() => {
  const spec = {} as Record<MonthId, DaySpec>;
  const anchorMonths: MonthId[] = ["jan", "apr", "jul", "oct"];
  const anchorSeasons: Season[] = ["winter", "spring", "summer", "autumn"];
  const blend = (from: DaySpec, to: DaySpec, fraction: number): DaySpec => ({
    sunrise: from.sunrise + (to.sunrise - from.sunrise) * fraction,
    sunset: from.sunset + (to.sunset - from.sunset) * fraction,
    peak: from.peak + (to.peak - from.peak) * fraction,
  });

  anchorMonths.forEach((month, index) => {
    const season = SEASON_SPEC[anchorSeasons[index]];
    spec[month] = { sunrise: season.sunrise, sunset: season.sunset, peak: season.peak };
  });

  anchorMonths.forEach((_, index) => {
    const from = SEASON_SPEC[anchorSeasons[index]];
    const to = SEASON_SPEC[anchorSeasons[(index + 1) % anchorSeasons.length]];
    for (const offset of [1, 2]) {
      const month = MONTH_IDS[index * 3 + offset];
      spec[month] = blend(from, to, offset / 3);
    }
  });

  return spec;
})();

// Fraction of rated kWp produced at a given half hour, before calibration.
function rawSolar(spec: DaySpec, slot: number): number {
  const hour = slot / 2;
  if (hour < spec.sunrise || hour > spec.sunset) return 0;
  const through = (hour - spec.sunrise) / (spec.sunset - spec.sunrise);
  return spec.peak * Math.pow(Math.sin(Math.PI * through), 1.4);
}

// Calibrated so a 1 kWp array yields exactly the stated specific yield a year,
// which is why every tool agrees on generation.
const SOLAR_CALIBRATION = (() => {
  let rawPerKwp = 0;
  for (const season of SEASONS) {
    let day = 0;
    for (let slot = 0; slot < SLOTS; slot += 1) day += rawSolar(SEASON_SPEC[season], slot) * 0.5;
    rawPerKwp += day * SEASON_SPEC[season].weight;
  }
  return ENERGY.specificYield / rawPerKwp;
})();

// Household shape: low overnight, a morning peak, a smaller midday bump and a
// heavy evening peak. Weights sum to 1 across the day.
const LOAD_WEIGHTS = (() => {
  const shape: number[] = [];
  for (let slot = 0; slot < SLOTS; slot += 1) {
    const hour = slot / 2;
    const morning = Math.exp(-Math.pow((hour - 7.5) / 1.6, 2)) * 0.9;
    const evening = Math.exp(-Math.pow((hour - 19) / 2.2, 2)) * 1.1;
    const midday = Math.exp(-Math.pow((hour - 13) / 4, 2)) * 0.25;
    shape.push(0.45 + morning + evening + midday);
  }
  const total = shape.reduce((sum, value) => sum + value, 0);
  return shape.map((value) => value / total);
})();

function inWindow(hour: number, windows: { start: number; end: number }[]): boolean {
  return windows.some(({ start, end }) =>
    start <= end ? hour >= start && hour < end : hour >= start || hour < end,
  );
}

export function rateAt(tariff: Tariff, slot: number): number {
  const hour = slot / 2 + 0.25;
  if (inWindow(hour, tariff.cheapWindows)) return tariff.cheapRateP;
  if (inWindow(hour, tariff.peakWindows)) return tariff.peakRateP;
  return tariff.dayRateP;
}

export type SimulationInput = {
  kwp: number;
  batteryKwh: number;
  annualUsageKwh: number;
  evKwhPerDay: number;
  tariffId: TariffId;
  // The same inputs the other tools collect, so one array behaves the same way.
  azimuth?: number;
  pitch?: number;
  irradiance?: number;
};

export type DaySlot = {
  slot: number;
  solarKw: number;
  loadKw: number;
  socPct: number;
  priceP: number;
};

export type DayResult = {
  slots: DaySlot[];
  solarKwh: number;
  loadKwh: number;
  importKwh: number;
  exportKwh: number;
  cost: number;
};

function planEv(input: SimulationInput, tariff: Tariff): number[] {
  const plan = new Array<number>(SLOTS).fill(0);
  if (input.evKwhPerDay <= 0) return plan;

  const perSlotCap = ENERGY.evChargeRateKw * 0.5;
  let remaining = input.evKwhPerDay;

  // Cheapest window first, then the remaining overnight hours.
  const windows = tariff.cheapWindows.length ? tariff.cheapWindows : [{ start: 23, end: 7 }];

  for (const window of windows) {
    for (let slot = 0; slot < SLOTS && remaining > 0; slot += 1) {
      const hour = slot / 2 + 0.25;
      if (!inWindow(hour, [window])) continue;
      const charge = Math.min(perSlotCap, remaining);
      plan[slot] += charge;
      remaining -= charge;
    }
  }

  if (remaining > 0) {
    for (let slot = 0; slot < SLOTS && remaining > 0; slot += 1) {
      const hour = slot / 2 + 0.25;
      if (hour < 23 && hour > 7) continue;
      const charge = Math.min(perSlotCap, remaining);
      plan[slot] += charge;
      remaining -= charge;
    }
  }

  return plan;
}

export function simulateDay(input: SimulationInput, period: Season | MonthId): DayResult {
  const spec = (SEASONS as readonly string[]).includes(period)
    ? SEASON_SPEC[period as Season]
    : MONTH_SPEC[period as MonthId];
  const tariff = tariffById(input.tariffId);
  const efficiency = Math.sqrt(ENERGY.batteryRoundTrip);
  const usableKwh = input.batteryKwh * ENERGY.batteryUsableShare;
  const maxRateKwhPerSlot = Math.max(1.8, Math.min(5, input.batteryKwh * 0.4)) * 0.5;

  const solarScale = SOLAR_CALIBRATION * Math.max(0, input.kwp) * siteFactor(input);
  const dailyHouseholdKwh = input.annualUsageKwh / 365;
  const evPlan = planEv(input, tariff);

  let soc = usableKwh * 0.2;
  let result: DayResult | null = null;

  // Repeat the day until the battery ends where it started. A fixed two passes
  // can leave a day credited with charge it began with, which flatters the
  // saving; this stops as soon as the state of charge is steady.
  for (let pass = 0; pass < 8; pass += 1) {
    const startSoc = soc;
    const slots: DaySlot[] = [];
    let solarKwh = 0;
    let loadKwh = 0;
    let importKwh = 0;
    let exportKwh = 0;
    let cost = 0;

    for (let slot = 0; slot < SLOTS; slot += 1) {
      const solarKwhSlot = rawSolar(spec, slot) * solarScale * 0.5;
      const loadKwhSlot = LOAD_WEIGHTS[slot] * dailyHouseholdKwh + evPlan[slot];
      const price = rateAt(tariff, slot);

      const net = solarKwhSlot - loadKwhSlot;
      let importSlot = 0;
      let exportSlot = 0;

      if (net > 0) {
        const room = (usableKwh - soc) / efficiency;
        const charge = Math.min(net, room, maxRateKwhPerSlot);
        soc += charge * efficiency;
        exportSlot = net - charge;
      } else {
        const deficit = -net;
        // Grid charging only pays when the price now is below the day rate, so
        // a flat tariff never charges a battery from the grid at a loss.
        const cheap = price < tariff.dayRateP;

        if (cheap && soc < usableKwh * 0.9) {
          const room = (usableKwh * 0.9 - soc) / efficiency;
          const charge = Math.min(room, maxRateKwhPerSlot);
          soc += charge * efficiency;
          importSlot = deficit + charge;
        } else {
          const discharge = Math.min(deficit, soc * efficiency, maxRateKwhPerSlot);
          soc -= discharge / efficiency;
          importSlot = deficit - discharge;
        }
      }

      importKwh += importSlot;
      exportKwh += exportSlot;
      solarKwh += solarKwhSlot;
      loadKwh += loadKwhSlot;
      cost += (importSlot * price - exportSlot * tariff.exportRateP) / 100;

      slots.push({
        slot,
        solarKw: solarKwhSlot * 2,
        loadKw: loadKwhSlot * 2,
        socPct: usableKwh > 0 ? Math.max(0, Math.min(100, (soc / usableKwh) * 100)) : 0,
        priceP: price,
      });
    }

    result = { slots, solarKwh, loadKwh, importKwh, exportKwh, cost };
    if (Math.abs(soc - startSoc) < 0.05) break;
  }

  return result as DayResult;
}

// A quarter or a year is shown as the average of the modelled days in it, so
// the chart keeps the shape of a real day rather than inventing a new profile.
export function simulateAverageDay(
  input: SimulationInput,
  periods: (Season | MonthId)[],
): DayResult {
  const days = periods.map((period) => simulateDay(input, period));
  if (days.length === 1) return days[0];

  const average = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length;

  const slots = days[0].slots.map((slot, index) => ({
    slot: slot.slot,
    solarKw: average(days.map((day) => day.slots[index].solarKw)),
    loadKw: average(days.map((day) => day.slots[index].loadKw)),
    socPct: average(days.map((day) => day.slots[index].socPct)),
    priceP: slot.priceP,
  }));

  return {
    slots,
    solarKwh: average(days.map((day) => day.solarKwh)),
    loadKwh: average(days.map((day) => day.loadKwh)),
    importKwh: average(days.map((day) => day.importKwh)),
    exportKwh: average(days.map((day) => day.exportKwh)),
    cost: average(days.map((day) => day.cost)),
  };
}

export type YearResult = {
  generationKwh: number;
  loadKwh: number;
  importKwh: number;
  exportKwh: number;
  bill: number;
  baselineBill: number;
  savings: number;
  dropPct: number;
  selfConsumptionPct: number;
  selfSufficiencyPct: number;
};

export function simulateYear(input: SimulationInput): YearResult {
  let generationKwh = 0;
  let loadKwh = 0;
  let importKwh = 0;
  let exportKwh = 0;
  let runningBill = 0;

  for (const season of SEASONS) {
    const day = simulateDay(input, season);
    const weight = SEASON_SPEC[season].weight;
    generationKwh += day.solarKwh * weight;
    loadKwh += day.loadKwh * weight;
    importKwh += day.importKwh * weight;
    exportKwh += day.exportKwh * weight;
    runningBill += day.cost * weight;
  }

  // Standing charges land on both sides, so the saving is unaffected but the
  // bill stays a bill rather than an abstract net figure.
  const standing = ENERGY.standingChargePerYear;
  const bill = runningBill + standing;
  const baselineBill =
    ((input.annualUsageKwh + input.evKwhPerDay * 365) * ENERGY.importRateP) / 100 + standing;

  const savings = baselineBill - bill;

  return {
    generationKwh,
    loadKwh,
    importKwh,
    exportKwh,
    bill,
    baselineBill,
    savings,
    dropPct: baselineBill > 0 ? (savings / baselineBill) * 100 : 0,
    selfConsumptionPct: generationKwh > 0 ? ((generationKwh - exportKwh) / generationKwh) * 100 : 0,
    selfSufficiencyPct: loadKwh > 0 ? (1 - importKwh / loadKwh) * 100 : 0,
  };
}

export type BatteryOption = { kwh: number; savings: number; bill: number };

export function batterySweep(input: SimulationInput): BatteryOption[] {
  return BATTERY_SIZES.map((kwh) => {
    const year = simulateYear({ ...input, batteryKwh: kwh });
    return { kwh, savings: year.savings, bill: year.bill };
  });
}

// The smallest battery that lands within a small margin of the best annual
// saving. Bigger cells keep the headline number flat while adding capital cost.
export function recommendedBattery(options: BatteryOption[]): BatteryOption {
  const best = options.reduce((winner, option) => (option.savings > winner.savings ? option : winner));
  const withBattery = options.filter((option) => option.kwh > 0);
  const smallest = withBattery.reduce(
    (winner, option) =>
      option.savings >= best.savings - 25 && option.kwh < winner.kwh ? option : winner,
    best.kwh > 0 ? best : options[0],
  );
  return smallest;
}

// ---------- money ----------

const roundTo = (value: number, step: number) => Math.round(value / step) * step;

export const roundKwh = (value: number) => Math.round(value / 10) * 10;

// ---------- payback ----------

// What a saving is worth once it is allowed to change. Prices rise in real
// terms, output declines as the panels age, and the kit that wears out is bought
// again. The capital is in today's money, so the rise is a real one: it is what
// electricity does above general inflation, not the headline bill increase.
export type PaybackOptions = {
  // Annual rise in the price of electricity, above general inflation.
  rise?: number;
  // Annual fall in generation, from module degradation.
  decay?: number;
  // Work that has to be paid for again during the life, at the year it falls.
  extraCosts?: { year: number; amount: number; label?: string }[];
  maxYears?: number;
};

// Years until the running saving covers the capital and anything replaced along
// the way. Returns Infinity when that has not happened inside the horizon, which
// is how a system that never repays is reported rather than as a made-up year.
export function paybackYears(
  capital: number,
  firstYearSaving: number,
  options: PaybackOptions = {},
): number {
  if (capital <= 0) return 0;
  if (firstYearSaving <= 0) return Infinity;
  const rise = Math.max(-0.5, options.rise ?? ENERGY.energyPriceRise);
  const decay = Math.min(0.5, Math.max(0, options.decay ?? ENERGY.panelDegradationPerYear));
  const maxYears = Math.max(1, Math.floor(options.maxYears ?? ENERGY.lifetimeYears));
  const extraCosts = options.extraCosts ?? [];

  let saved = 0;
  let spend = capital;
  for (let year = 1; year <= maxYears; year += 1) {
    for (const cost of extraCosts) if (cost.year === year) spend += Math.max(0, cost.amount);
    const yearSaving = firstYearSaving * Math.pow(1 + rise, year - 1) * Math.pow(1 - decay, year - 1);
    if (saved + yearSaving >= spend) {
      // The fraction of the year that was needed, so £4,650 over £714 reads as
      // 6.5 years rather than being rounded up to 7.
      return year - 1 + Math.min(1, (spend - saved) / yearSaving);
    }
    saved += yearSaving;
  }
  return Infinity;
}

// The inverter that has to be bought again, priced at our own per-kWp rate with
// a floor inside the £500 to £1,500 range a domestic replacement is quoted at.
export function inverterReplacementCost(kwp: number): number {
  return roundTo(
    Math.max(ENERGY.inverterReplacementFloor, Math.max(0, kwp) * ENERGY.inverterReplacementPerKwp),
    50,
  );
}

// A 0% loan for the capital. At zero interest the total repaid is the amount
// borrowed, so the payback in cash does not move; the instalment is the number a
// household actually has to find each month.
export function zeroRateLoan(amount: number, months = 60) {
  const principal = Math.max(0, amount);
  const term = Math.max(1, Math.floor(months));
  return { monthly: principal / term, total: principal, interest: 0, months: term };
}

export type SystemCost = {
  panelCost: number;
  batteryCost: number;
  inverterExtra: number;
  total: number;
};

// Years until a battery's savings have repaid its cost. Prices push the saving
// up and capacity fade pulls it down; "k" is the two combined, the factor each
// year's saving is multiplied by. If k is below one the running total converges
// on g / (1-k), so a battery above that ceiling never repays whatever its life.
export function batteryPaybackYears(
  capital: number,
  firstYearSaving: number,
  options: {
    fade?: number;
    // The annual rise in the price of electricity, in real terms. The same
    // assumption the array's payback uses, so the two cannot disagree.
    rise?: number;
    // The year the pack is assumed to stop earning. A payback that would need
    // longer than this is never reached by the pack that was bought, so it is
    // reported as unrepayable rather than as a number no pack can deliver.
    maxYears?: number;
  } = {},
): number {
  if (capital <= 0 || firstYearSaving <= 0) return 0;
  const fade = Math.min(0.5, Math.max(0, options.fade ?? ENERGY.batteryFadePerYear));
  const rise = Math.max(-0.5, options.rise ?? ENERGY.energyPriceRise);
  const maxYears = options.maxYears ?? Infinity;
  const k = (1 + rise) * (1 - fade);

  let years: number;
  if (Math.abs(k - 1) < 1e-12) {
    years = capital / firstYearSaving;
  } else if (k < 1) {
    years =
      capital >= firstYearSaving / (1 - k)
        ? Infinity
        : Math.log(1 - (capital * (1 - k)) / firstYearSaving) / Math.log(k);
  } else {
    // Savings growing faster than fade always reach any capital eventually.
    years = Math.log(1 + (capital * (k - 1)) / firstYearSaving) / Math.log(k);
  }
  return years <= maxYears ? years : Infinity;
}

// Years until a battery and the replacements bought at each pack life have repaid
// themselves, with the saving fading inside each pack. The replacement is priced
// at the same rate as the first pack and, by assumption, starts back at full
// capacity; with that reset each pack earns the same, so a second pack repays at
// its own year plus the first pack's payback and never rescues a size that the
// first pack could not repay. Returns Infinity if the array's life ends first.
export function batteryPaybackWithReplacement(
  capital: number,
  firstYearSaving: number,
  options: { fade?: number; rise?: number; lifeYears?: number; packs?: number } = {},
): number {
  if (capital <= 0 || firstYearSaving <= 0) return 0;
  const fade = Math.min(0.5, Math.max(0, options.fade ?? ENERGY.batteryFadePerYear));
  const rise = Math.max(-0.5, options.rise ?? ENERGY.energyPriceRise);
  const life = Math.max(1, Math.floor(options.lifeYears ?? ENERGY.batteryLifetimeYears));
  const packs = Math.max(1, Math.floor(options.packs ?? 2));
  // A pack bought on the array's last day earns nothing, so the horizon stops at
  // the array's life, whichever comes first.
  const horizon = Math.min(Math.floor(ENERGY.lifetimeYears), life * packs);
  const resets = ENERGY.batteryFadeResetsOnReplacement;
  const spend = capital * packs;

  let saved = 0;
  for (let year = 1; year <= horizon; year += 1) {
    const age = resets ? (year - 1) % life : year - 1;
    saved += firstYearSaving * Math.pow(1 + rise, year - 1) * Math.pow(1 - fade, age);
    // Compare only once every pack is bought, or the first pack alone would look
    // like it repaid the pair.
    if (year > (packs - 1) * life && saved >= spend) return year;
  }
  return Infinity;
}

// The battery line on its own. A caller that only prices storage should not have
// to build a whole system and throw the rest away.
export function batteryCost(kwh: number, vatRate = 0): number {
  const base = roundTo(Math.max(0, kwh) * ENERGY.batteryCostPerKwh, 50);
  return roundTo(base * (1 + Math.max(0, vatRate)), 50);
}

export function systemCost(input: {
  kwp: number;
  batteryKwh?: number;
  inverterKwp?: number;
  // VAT on the installation. Zero is the relief that runs to 31 March 2027;
  // pass ENERGY.vatAfterRelief for work installed from 1 April 2027.
  vatRate?: number;
}): SystemCost {
  const kwp = Math.max(0, input.kwp);
  const batteryKwh = Math.max(0, input.batteryKwh ?? 0);
  const inverterKwp = Math.max(kwp, input.inverterKwp ?? kwp);
  // The floor is the installed price before tax, so VAT is added on top of it.
  const withVat = (value: number) => roundTo(value * (1 + Math.max(0, input.vatRate ?? 0)), 50);

  const panelCost = withVat(Math.max(ENERGY.minimumCost, roundTo(kwp * ENERGY.costPerKwp, 50)));
  const batteryLine = batteryCost(batteryKwh, input.vatRate ?? 0);
  const inverterExtra = withVat(roundTo((inverterKwp - kwp) * ENERGY.inverterSurchargePerKwp, 50));

  return {
    panelCost,
    batteryCost: batteryLine,
    inverterExtra,
    total: panelCost + batteryLine + inverterExtra,
  };
}

export type SystemModel = {
  cost: SystemCost;
  // What is left to repay: the capital after any grant, with VAT already in cost.
  netCost: number;
  year: YearResult;
  annualSaving: number;
  // The figure before anything is allowed to change: net cost over year one.
  simplePaybackYears: number;
  // The published figure: rising prices, declining output and one inverter.
  paybackYears: number;
  // The inverter replacement the modelled payback includes.
  inverterReplacement: number;
  returnPct: number;
};

// The one entry point every tool uses. Same inputs in, same numbers out.
export function modelSystem(input: {
  kwp: number;
  batteryKwh?: number;
  inverterKwp?: number;
  annualUsageKwh?: number;
  evKwhPerDay?: number;
  tariffId?: TariffId;
  azimuth?: number;
  pitch?: number;
  irradiance?: number;
  // Zero is the relief that runs to 31 March 2027; pass ENERGY.vatAfterRelief
  // for work installed from 1 April 2027. Every tool passes the same basis.
  vatRate?: number;
  // A capital grant, if a household wins one. None of the schemes currently
  // funds solar PV on its own, so this is zero unless the caller knows better.
  grantGbp?: number;
}): SystemModel {
  const year = simulateYear({
    kwp: input.kwp,
    batteryKwh: input.batteryKwh ?? 0,
    annualUsageKwh: input.annualUsageKwh ?? ENERGY.defaultAnnualUsage,
    evKwhPerDay: input.evKwhPerDay ?? 0,
    tariffId: input.tariffId ?? DEFAULT_TARIFF,
    azimuth: input.azimuth,
    pitch: input.pitch,
    irradiance: input.irradiance,
  });

  const cost = systemCost(input);
  const annualSaving = Math.max(0, Math.round(year.savings));
  const netCost = Math.max(0, cost.total - Math.max(0, input.grantGbp ?? 0));
  const inverterReplacement = inverterReplacementCost(input.kwp);

  return {
    cost,
    netCost,
    year,
    annualSaving,
    simplePaybackYears: annualSaving > 0 ? netCost / annualSaving : Infinity,
    paybackYears: paybackYears(netCost, annualSaving, {
      extraCosts: [
        { year: ENERGY.inverterReplacementYear, amount: inverterReplacement, label: "inverter" },
      ],
    }),
    inverterReplacement,
    returnPct: netCost > 0 ? (annualSaving / netCost) * 100 : 0,
  };
}
