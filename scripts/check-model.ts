// Model checks for the calculator and the ecosystem simulator.
//
// Run with: bun scripts/check-model.ts
//
// These are invariants, not snapshots: generation is calibrated to a stated
// yield, costs are the stated unit rates, the saving is the difference between
// two bills built from the same import and export figures, and every tool that
// calls modelSystem has to return the same array for the same inputs. If a
// number in lib/energy.ts moves without the arithmetic behind it, this fails.

import { calculate } from "../lib/solar-calculator";
import {
  ENERGY,
  azimuthFactor,
  batteryCost,
  batteryPaybackWithReplacement,
  batteryPaybackYears,
  inverterReplacementCost,
  modelSystem,
  paybackYears,
  pitchFactor,
  simulateYear,
  systemCost,
  zeroRateLoan,
} from "../lib/energy";

let failures = 0;
let checks = 0;

function check(name: string, pass: boolean, detail: string) {
  checks += 1;
  if (pass) {
    console.log(`ok   ${name} - ${detail}`);
  } else {
    failures += 1;
    console.error(`FAIL ${name} - ${detail}`);
  }
}

function close(actual: number, expected: number, tolerance: number): boolean {
  return Math.abs(actual - expected) <= tolerance;
}

const money = (value: number) => `£${value.toFixed(2)}`;
const kwh = (value: number) => `${value.toFixed(1)} kWh`;

// The worked example printed on the calculator page: 10 x 430 W panels.
const input = {
  roofType: "gable" as const,
  count: 10,
  wattage: 430 as const,
  inverterKwp: 4.3,
  batteryKwh: 5,
  azimuth: 180,
  pitch: 35,
  irradiance: ENERGY.referenceIrradiance,
  annualUsage: 3500,
};

const result = calculate(input);
const model = modelSystem({
  kwp: result.kwp,
  batteryKwh: input.batteryKwh,
  inverterKwp: input.inverterKwp,
  annualUsageKwh: input.annualUsage,
  azimuth: input.azimuth,
  pitch: input.pitch,
  irradiance: input.irradiance,
});

console.log("\nReference case");
console.log(`  array            ${result.kwp.toFixed(2)} kWp (${input.count} x ${input.wattage} W)`);
console.log(`  generation       ${kwh(model.year.generationKwh)} (${result.yieldPerKwp} kWh/kWp)`);
console.log(`  self-consumed    ${kwh(model.year.generationKwh - model.year.exportKwh)}`);
console.log(`  exported         ${kwh(model.year.exportKwh)}`);
console.log(`  imported         ${kwh(model.year.importKwh)}`);
console.log(`  bill             ${money(model.year.bill)} from ${money(model.year.baselineBill)}`);
console.log(`  saving           ${money(result.annualSaving)}`);
console.log(`  cost             ${money(result.systemCost)}`);
console.log(`  payback          ${result.paybackYears} years (${result.simplePaybackYears.toFixed(2)} flat)\n`);

// 1. Generation is calibrated to the stated specific yield.
check(
  "annual generation",
  close(model.year.generationKwh, ENERGY.specificYield * result.kwp, 0.5),
  `${kwh(model.year.generationKwh)} against ${kwh(ENERGY.specificYield * result.kwp)} at 950 kWh/kWp`,
);

// 2. Direction, pitch and irradiance scale exactly by the published factors.
const tilted = simulateYear({
  kwp: result.kwp,
  batteryKwh: 0,
  annualUsageKwh: input.annualUsage,
  evKwhPerDay: 0,
  tariffId: "standard",
  azimuth: 90,
  pitch: 20,
  irradiance: 2.2,
});
const expectedTilted =
  ENERGY.specificYield *
  result.kwp *
  azimuthFactor(90) *
  pitchFactor(20) *
  (2.2 / ENERGY.referenceIrradiance);
check(
  "east, 20 degrees, 2.2 kWh/m2",
  close(tilted.generationKwh, expectedTilted, 0.5),
  `${kwh(tilted.generationKwh)} against ${kwh(expectedTilted)}`,
);

// 3. Cost is unit rates, rounded to £50, with the minimum job price applied.
const cost = systemCost({ kwp: result.kwp, batteryKwh: input.batteryKwh, inverterKwp: input.inverterKwp });
const expectedPanel = Math.max(
  ENERGY.minimumCost,
  Math.round((result.kwp * ENERGY.costPerKwp) / 50) * 50,
);
const expectedBattery = Math.round((input.batteryKwh * ENERGY.batteryCostPerKwh) / 50) * 50;
check(
  "installed cost",
  cost.total === expectedPanel + expectedBattery,
  `${money(cost.total)} = ${money(expectedPanel)} array + ${money(expectedBattery)} battery`,
);

// 4. The saving is the standard-rate baseline minus the modelled bill.
const billIdentity =
  (input.annualUsage * ENERGY.importRateP) / 100 +
  ENERGY.standingChargePerYear -
  ((model.year.importKwh * ENERGY.importRateP) / 100 -
    (model.year.exportKwh * ENERGY.exportRateP) / 100 +
    ENERGY.standingChargePerYear);
check(
  "saving equals avoided import plus export income",
  close(result.annualSaving, billIdentity, 1),
  `${money(result.annualSaving)} against ${money(billIdentity)}`,
);
check(
  "bill is the modelled import at the standard rate",
  close(
    model.year.bill,
    (model.year.importKwh * ENERGY.importRateP) / 100 -
      (model.year.exportKwh * ENERGY.exportRateP) / 100 +
      ENERGY.standingChargePerYear,
    0.01,
  ),
  `${money(model.year.bill)} built from ${kwh(model.year.importKwh)} imported and ${kwh(model.year.exportKwh)} exported`,
);

// 5. Generation splits into self-consumption and export, with nothing lost.
check(
  "generation = self-consumed + exported",
  close(result.selfConsumedKwh + result.exportedKwh, Math.round(model.year.generationKwh), 1),
  `${result.selfConsumedKwh} + ${result.exportedKwh} = ${Math.round(model.year.generationKwh)}`,
);

// 6. Household load matches the annual figure the user typed.
check(
  "annual load equals annual usage",
  close(model.year.loadKwh, input.annualUsage, 0.5),
  `${kwh(model.year.loadKwh)} against ${kwh(input.annualUsage)}`,
);

// 7. Two paybacks, and they must not be confused. The flat-price answer is cost
// over the saving; the published one allows prices to rise and output to fall,
// and pays for one inverter, so it is shorter than the flat answer.
check(
  "flat-price payback is net cost / annual saving",
  close(result.simplePaybackYears, result.netCost / result.annualSaving, 0.001),
  `${result.simplePaybackYears.toFixed(2)} years for ${money(result.netCost)} over ${money(
    result.annualSaving,
  )}`,
);
check(
  "the published payback allows for rising prices and declining output",
  Number.isFinite(result.paybackYears) && result.paybackYears < result.simplePaybackYears,
  `${result.paybackYears.toFixed(1)} years against ${result.simplePaybackYears.toFixed(1)} flat`,
);

// 7a. The worked example the payback rule is easiest to check on: £24,000 and
// £2,000 a year is exactly 12 years before anything changes.
check(
  "£24,000 over £2,000 a year is 12 years flat",
  paybackYears(24000, 2000, { rise: 0, decay: 0 }) === 12,
  `${paybackYears(24000, 2000, { rise: 0, decay: 0 })} years`,
);
const exampleModelled = paybackYears(24000, 2000);
check(
  "rising prices bring that system inside 12 years",
  exampleModelled < 12,
  `${exampleModelled.toFixed(1)} years at ${Math.round(ENERGY.energyPriceRise * 100)}% a year`,
);
check(
  "panel decline alone pushes it out",
  paybackYears(24000, 2000, { rise: 0 }) > 12,
  `${paybackYears(24000, 2000, { rise: 0 }).toFixed(1)} years at ${(ENERGY.panelDegradationPerYear * 100).toFixed(
    1,
  )}% a year`,
);
// An inverter falls at year 12, so only a payback that runs past year 12 pays
// for it, and the extra 800 is then spread over the year it is reached.
const exampleWithInverter = paybackYears(24000, 2000, {
  rise: 0,
  decay: 0,
  extraCosts: [{ year: 12, amount: 800 }],
});
check(
  "an inverter in year 12 adds its cost to what has to be repaid",
  close(exampleWithInverter, 12.4, 0.001),
  `${exampleWithInverter.toFixed(1)} years`,
);
check(
  "a payback lands inside the year it is reached, not at that year's end",
  close(paybackYears(4650, 714, { rise: 0, decay: 0 }), 4650 / 714, 0.001),
  `${paybackYears(4650, 714, { rise: 0, decay: 0 }).toFixed(2)} years for £4,650 over £714 flat`,
);
const carbonFlat =
  (result.annualKwh * ENERGY.carbonFactor * ENERGY.lifetimeYears) / 1000;
const degradationShare =
  (1 - Math.pow(1 - ENERGY.panelDegradationPerYear, ENERGY.lifetimeYears)) /
  (ENERGY.panelDegradationPerYear * ENERGY.lifetimeYears);
check(
  "carbon over the life allows for panel decline",
  close(result.carbonLifetimeTonnes, carbonFlat * degradationShare, 0.01),
  `${result.carbonLifetimeTonnes.toFixed(1)} t against a flat ${carbonFlat.toFixed(1)} t`,
);
check(
  "a payback not reached inside the horizon is never",
  paybackYears(24000, 2000, { rise: 0, maxYears: 5 }) === Infinity,
  `${paybackYears(24000, 2000, { rise: 0, maxYears: 5 })} inside 5 years`,
);

// 7b. A grant comes off the capital, and the inverter price scales with the array.
const granted = modelSystem({
  kwp: result.kwp,
  batteryKwh: input.batteryKwh,
  annualUsageKwh: input.annualUsage,
  azimuth: input.azimuth,
  pitch: input.pitch,
  grantGbp: 1000,
});
check(
  "a grant is netted off the capital",
  granted.netCost === model.netCost - 1000 && granted.paybackYears <= model.paybackYears,
  `${money(granted.netCost)} against ${money(model.netCost)}, ${granted.paybackYears} years against ${model.paybackYears}`,
);
check(
  "the inverter replacement scales with the array",
  inverterReplacementCost(4) === 800 && inverterReplacementCost(10) === 2000,
  `${money(inverterReplacementCost(4))} at 4 kWp, ${money(inverterReplacementCost(10))} at 10 kWp`,
);

// 7c. A 0% loan spreads the capital and adds nothing to it, so payback cannot move.
const loan = zeroRateLoan(9000, 60);
check(
  "a 0% loan repays exactly what was borrowed",
  loan.total === 9000 && loan.interest === 0 && close(loan.monthly, 150, 0.001),
  `${money(loan.total)} in total at ${money(loan.monthly)} a month`,
);
check(
  "the calculator's loan is capped by the scheme",
  result.loan.amount <= result.loanCap && result.loan.total === result.loan.amount,
  `${money(result.loan.amount)} against a ${money(result.loanCap)} cap`,
);

// 8. Carbon is generation times the stated factor.
check(
  "carbon saved",
  result.carbonPerYearKg === Math.round(result.annualKwh * ENERGY.carbonFactor),
  `${result.carbonPerYearKg} kg a year at ${ENERGY.carbonFactor} kg/kWh`,
);

// 9. A battery cannot make the standard-rate bill worse.
const noBattery = calculate({ ...input, batteryKwh: 0 });
check(
  "battery does not reduce the saving",
  result.annualSaving >= noBattery.annualSaving,
  `${money(result.annualSaving)} with battery against ${money(noBattery.annualSaving)} without`,
);

// 10. The calculator and the simulator agree on generation for the same array.
const simulator = simulateYear({
  kwp: result.kwp,
  batteryKwh: input.batteryKwh,
  annualUsageKwh: input.annualUsage,
  evKwhPerDay: 0,
  tariffId: "standard",
  azimuth: input.azimuth,
  pitch: input.pitch,
  irradiance: input.irradiance,
});
check(
  "calculator and simulator agree",
  close(simulator.generationKwh, model.year.generationKwh, 0.001) &&
    close(simulator.savings, model.year.savings, 0.001),
  `${kwh(simulator.generationKwh)} and ${money(simulator.savings)} in both`,
);

// 11. Doubling the array doubles generation but not the saving.
const double = modelSystem({
  kwp: result.kwp * 2,
  batteryKwh: input.batteryKwh,
  annualUsageKwh: input.annualUsage,
  azimuth: input.azimuth,
  pitch: input.pitch,
  irradiance: input.irradiance,
});
check(
  "generation scales with kWp",
  close(double.year.generationKwh, model.year.generationKwh * 2, 1),
  `${kwh(double.year.generationKwh)} against ${kwh(model.year.generationKwh * 2)}`,
);
check(
  "a bigger array cannot reduce the saving",
  double.year.savings >= model.year.savings,
  `${money(double.year.savings)} against ${money(model.year.savings)}`,
);

// 12. Time-of-use tariffs are only cheaper when load can be moved.
const fluxNoBattery = simulateYear({
  kwp: result.kwp,
  batteryKwh: 0,
  annualUsageKwh: input.annualUsage,
  evKwhPerDay: 0,
  tariffId: "flux",
  azimuth: input.azimuth,
  pitch: input.pitch,
});
const flatNoBattery = simulateYear({
  kwp: result.kwp,
  batteryKwh: 0,
  annualUsageKwh: input.annualUsage,
  evKwhPerDay: 0,
  tariffId: "standard",
  azimuth: input.azimuth,
  pitch: input.pitch,
});
check(
  "an evening peak rate costs more than the flat rate without storage",
  fluxNoBattery.savings < flatNoBattery.savings,
  `${money(fluxNoBattery.savings)} on the three-window tariff against ${money(
    flatNoBattery.savings,
  )} flat, because the 16:00 to 19:00 peak lands on the evening load`,
);

// 13. Load follows usage and EV mileage; generation does not.
const highUse = modelSystem({
  kwp: result.kwp,
  batteryKwh: input.batteryKwh,
  annualUsageKwh: 7000,
  azimuth: input.azimuth,
  pitch: input.pitch,
});
check(
  "load follows annual usage",
  close(highUse.year.loadKwh, 7000, 0.5),
  `${kwh(highUse.year.loadKwh)} against 7000 kWh entered`,
);
check(
  "generation does not depend on usage",
  close(highUse.year.generationKwh, model.year.generationKwh, 0.001),
  `${kwh(highUse.year.generationKwh)} at both 3,500 and 7,000 kWh of use`,
);
const withEv = simulateYear({
  kwp: result.kwp,
  batteryKwh: input.batteryKwh,
  annualUsageKwh: input.annualUsage,
  evKwhPerDay: 7,
  tariffId: "standard",
  azimuth: input.azimuth,
  pitch: input.pitch,
});
check(
  "an EV adds 7 kWh a day to load",
  close(withEv.loadKwh - model.year.loadKwh, 7 * 365, 1),
  `${kwh(withEv.loadKwh)} against ${kwh(model.year.loadKwh)} without`,
);

// 14. Battery payback counts capacity fade, and the fade rate and battery life
// decide the published verdict. Change either and these fail.
const batteryLife = Math.min(ENERGY.batteryLifetimeYears, ENERGY.lifetimeYears);

// The cases are built from the model rather than typed in: a real battery's
// capital, and savings set as fractions of what the fade can ever return. Move a
// price and these move with it, instead of describing a system nobody can buy.
const fade = ENERGY.batteryFadePerYear;
const unitCapital = batteryCost(2);

// Every faded saving converges on gain / fade, so a battery whose simple payback
// runs past 1 / fade never repays. A saving below that ceiling proves the branch.
const hopelessGain = unitCapital * fade * 0.8;
check(
  "faded savings below the capital never repay",
  batteryPaybackYears(unitCapital, hopelessGain, { rise: 0 }) === Infinity,
  `${money(hopelessGain)} a year against ${money(unitCapital)}, ceiling ${money(
    hopelessGain / fade,
  )}`,
);

// Twice the ceiling repays, but only after the fade has stretched the payback.
const reachableGain = unitCapital * fade * 2;
const simpleYears = unitCapital / reachableGain;
check(
  "zero fade is the simple division",
  close(batteryPaybackYears(unitCapital, reachableGain, { fade: 0, rise: 0 }), simpleYears, 0.001),
  `${simpleYears.toFixed(1)} years`,
);

const fadedYears = batteryPaybackYears(unitCapital, reachableGain, { rise: 0 });
check(
  "fade lengthens the payback",
  fadedYears > simpleYears,
  `${fadedYears.toFixed(1)} years against ${simpleYears.toFixed(1)} without fade`,
);
const risingYears = batteryPaybackYears(unitCapital, reachableGain);
check(
  "a price rise shortens the payback",
  risingYears < fadedYears,
  `${risingYears.toFixed(1)} years against ${fadedYears.toFixed(1)} at flat prices`,
);

// A payback that would need longer than the pack's life is never delivered by the
// pack that was bought, so the table reports it as never rather than as a figure
// no pack can reach.
const slowGain = unitCapital * fade * 1.6;
const slowUncapped = batteryPaybackYears(unitCapital, slowGain, { rise: 0 });
check(
  "a payback beyond the pack's life is never",
  Number.isFinite(slowUncapped) &&
    batteryPaybackYears(unitCapital, slowGain, { rise: 0, maxYears: batteryLife }) === Infinity,
  `${slowUncapped.toFixed(1)} years uncapped, never against a ${batteryLife}-year life`,
);

check(
  "a battery is credited with less life than the array",
  batteryLife < ENERGY.lifetimeYears && batteryLife === ENERGY.batteryLifetimeYears,
  `${batteryLife} years against the array's ${ENERGY.lifetimeYears}`,
);

// One simulation per case, priced both ways: the pack on its own, and the pair.
function batteryPaybackPair(
  kwp: number,
  usage: number,
  tariffId: "standard" | "intelligent" | "flux",
  batteryKwh: number,
): { single: number; double: number; capital: number; gain: number } {
  const none = simulateYear({ kwp, batteryKwh: 0, annualUsageKwh: usage, evKwhPerDay: 0, tariffId });
  const fitted = simulateYear({
    kwp,
    batteryKwh,
    annualUsageKwh: usage,
    evKwhPerDay: 0,
    tariffId,
  });
  const gain = fitted.savings - none.savings;
  const capital = batteryCost(batteryKwh);
  if (gain <= 0) return { single: 0, double: 0, capital, gain };
  return {
    // The same cap the page applies: a payback past the pack's life is never.
    single: batteryPaybackYears(capital, gain, { maxYears: batteryLife }),
    double: batteryPaybackWithReplacement(capital, gain),
    capital,
    gain,
  };
}

// The two verdicts the site publishes: the default household on the standard
// rate does not repay, a cheap-window household does.
const standardHome = batteryPaybackPair(4.3, 2500, "standard", 2);
check(
  "a standard-rate household does not repay a battery inside its life",
  !(standardHome.single > 0 && standardHome.single <= batteryLife),
  `${Number.isFinite(standardHome.single) ? `${standardHome.single.toFixed(0)} years` : "never"} against a ${batteryLife}-year life`,
);

// The table prints a year rather than the word never: a battery whose saving
// cannot clear it inside the pack's life still has an arithmetic payback, and
// that is the number a reader can check against the row's extra saving.
const standardUncapped = batteryPaybackYears(standardHome.capital, standardHome.gain);
check(
  "a battery past its pack's life still prints a year",
  Number.isFinite(standardUncapped) && standardUncapped > batteryLife,
  `${standardUncapped.toFixed(0)} years against a ${batteryLife}-year life`,
);

const cheapWindow = batteryPaybackPair(4, 5000, "intelligent", 2);
check(
  "a cheap-window household repays a 2 kWh battery inside its life",
  cheapWindow.single > 0 && cheapWindow.single <= batteryLife,
  `${cheapWindow.single.toFixed(1)} years against a ${batteryLife}-year life`,
);

// 15. A second pack, bought at the pack's life and priced the same, is modelled.
// Because the replacement resets the fade, and the saving rises with prices, the
// pair repays sooner than the first pack plus a whole life - but only if one
// pack could repay at all, which is what the verdict above reports.
check(
  "a second pack repays inside a life after the first",
  Number.isFinite(cheapWindow.double) &&
    cheapWindow.double > cheapWindow.single &&
    cheapWindow.double < cheapWindow.single + batteryLife,
  `${cheapWindow.double} years for two packs against ${cheapWindow.single.toFixed(1)} for one`,
);

check(
  "a second pack does not rescue a size that misses",
  standardHome.double === Infinity,
  `${standardHome.double === Infinity ? "never" : `${standardHome.double.toFixed(0)} years`} with two packs`,
);

// The replacement model with a single pack has to agree with the single-pack one,
// or the two functions have drifted apart.
const onePack = batteryPaybackWithReplacement(cheapWindow.capital, cheapWindow.gain, { packs: 1 });
check(
  "one pack in the replacement model matches the single-pack model",
  Math.abs(onePack - cheapWindow.single) <= 1,
  `${onePack} years against ${cheapWindow.single.toFixed(1)}`,
);

console.log(`\n${checks - failures}/${checks} checks passed`);
if (failures > 0) {
  console.error(`${failures} failed`);
  process.exit(1);
}
