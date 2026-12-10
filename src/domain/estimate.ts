import {
  COST_SPREAD,
  DAYS_PER_MONTH,
  DIRECTION_FACTOR,
  GRID_KG_CO2_PER_KWH,
  LIFETIME_YEARS,
  PANEL_DEGRADATION,
  ROOF_BAND_M2,
  SELF_USE_SHARE,
  SHADING_FACTOR,
  USABLE_ROOF_SHARE,
} from "./defaults";
import { rateFit } from "./fit";
import { annualYieldPerKw, monthlyGeneration } from "./generation";
import { createFormat } from "./money";
import { matchServiceArea } from "./postcode";
import { regionForPostcode } from "./regions";
import type { Assumption, Estimate, EstimateInput, InstallerConfig, MonthlyFigure, Payback, RoofSize } from "./types";
import { fromMinor } from "./usage";

const DIRECTION_LABEL = { south: "South", "east-west": "East or west", flat: "Flat", "not-sure": "Not sure (average roof)" };

/** Most panels that fit, or undefined when the homeowner didn't give a size. */
export function maxPanelsForRoof(roofSize: RoofSize | undefined, panelAreaM2: number): number | undefined {
  if (!roofSize) return undefined;
  let m2: number;
  if ("m2" in roofSize) m2 = roofSize.m2;
  else if (roofSize.band === "not-sure") return undefined;
  else m2 = ROOF_BAND_M2[roofSize.band];
  return Math.max(1, Math.floor((m2 * USABLE_ROOF_SHARE) / panelAreaM2));
}

/**
 * The whole estimate in one pass, following the PRD's calculation order so
 * every number agrees. Pure: same input and config, same output.
 * Validation (usage > 0, coverage in range) happens in the UI before this runs.
 */
export function estimateSolar(input: EstimateInput, config: InstallerConfig): Estimate {
  const { pricing, panel } = config;
  const shading = input.shading ?? "none";
  const usageProfile = input.usageProfile ?? "even";
  const factors = { direction: DIRECTION_FACTOR[input.roofDirection], shading: SHADING_FACTOR[shading] };
  const panelKw = panel.wattage / 1000;

  // 1-2. Usage (spread evenly across the year) and target generation.
  const annualUsageKwh = input.monthlyKwh * 12;
  const targetKwh = annualUsageKwh * input.coverage;

  // 3. Panel count from the regional yield and roof direction (shading is applied to output, not sizing).
  const region = regionForPostcode(input.postcode);
  const regionalYield = annualYieldPerKw(region.latitude, { direction: 1, shading: 1 });
  const wantedPanels = Math.max(1, Math.ceil(targetKwh / (panelKw * regionalYield * factors.direction)));

  // 4-5. Roof cap, then system size.
  const roofMax = maxPanelsForRoof(input.roofSize, panel.areaM2);
  const panels = roofMax !== undefined ? Math.min(wantedPanels, roofMax) : wantedPanels;
  const cappedByRoof = roofMax !== undefined && wantedPanels > roofMax;
  const systemKw = panels * panelKw;

  // 6-8. Generation from the hourly stub, then self-use, export and bills per month.
  const generationByMonth = monthlyGeneration(systemKw, region.latitude, factors);
  const share = SELF_USE_SHARE[usageProfile];
  const unit = fromMinor(pricing.unitRate);
  const exportRate = fromMinor(pricing.exportRate);
  const standing = fromMinor(pricing.standingChargePerDay * DAYS_PER_MONTH);

  const monthly: MonthlyFigure[] = generationByMonth.map((generationKwh, month) => {
    const usageKwh = input.monthlyKwh;
    const selfUsedKwh = Math.min(generationKwh * share, usageKwh); // can't self-use more than you use
    const exportedKwh = generationKwh - selfUsedKwh;
    const billBefore = usageKwh * unit + standing;
    const billAfter = (usageKwh - selfUsedKwh) * unit + standing; // standing charge always stays
    return {
      month,
      usageKwh,
      generationKwh,
      selfUsedKwh,
      exportedKwh,
      billBefore,
      netCostAfter: billAfter - exportedKwh * exportRate,
    };
  });

  const annualKwh = sum(monthly.map((m) => m.generationKwh));
  const selfUseSavings = sum(monthly.map((m) => m.selfUsedKwh)) * unit;
  const exportIncome = sum(monthly.map((m) => m.exportedKwh)) * exportRate;
  const yearlySavings = selfUseSavings + exportIncome;

  // 9. Cost range; the midpoint drives payback, the chart's cost line and net savings.
  const mid = pricing.fixedInstallCost + panels * pricing.pricePerPanel;
  const cost = { low: mid * (1 - COST_SPREAD), mid, high: mid * (1 + COST_SPREAD) };

  // 10. Year by year: price rises up, panels degrade.
  const yearly: Estimate["yearly"] = [];
  let savings = yearlySavings;
  let cumulative = 0;
  for (let year = 1; year <= LIFETIME_YEARS; year++) {
    if (year > 1) savings = savings * (1 + pricing.yearlyPriceRise) * (1 - PANEL_DEGRADATION);
    cumulative += savings;
    yearly.push({ year, savings, cumulativeSavings: cumulative });
  }
  const payback = paybackFrom(yearlySavings, yearly, mid);
  const netSavings25y = cumulative - mid;

  // 11. Carbon.
  const co2TonnesPerYear = (annualKwh * GRID_KG_CO2_PER_KWH) / 1000;

  const matchedArea = matchServiceArea(input.postcode, config);
  const assumptions = buildAssumptions(input, config, {
    regionName: region.name,
    regionMatched: region.matched,
    regionalYield,
    share,
    usageProfile,
    shading,
  });

  const base = {
    panels,
    systemKw,
    cappedByRoof,
    maxPanelsForRoof: roofMax,
    annualKwh,
    annualUsageKwh,
    selfUseSavings,
    exportIncome,
    cost,
    yearlySavings,
    payback,
    netSavings25y,
    co2TonnesPerYear,
    monthly,
    yearly,
    assumptions,
    region: { ...region, yieldKwhPerKw: regionalYield },
    whyThisSize: whyThisSize(input, panels, cappedByRoof, annualKwh, annualUsageKwh),
    serviceArea: { covered: matchedArea !== undefined, matchedArea },
  };
  return { ...base, fit: rateFit(input, base, config) };
}

function paybackFrom(firstYear: number, yearly: Estimate["yearly"], mid: number): Payback {
  if (firstYear <= 0) return { kind: "no-savings" };
  const hit = yearly.find((y) => y.cumulativeSavings >= mid);
  return hit ? { kind: "years", years: hit.year } : { kind: "beyond-25" };
}

function whyThisSize(input: EstimateInput, panels: number, capped: boolean, gen: number, use: number): string {
  const roof = DIRECTION_LABEL[input.roofDirection].toLowerCase();
  const p = `${panels} panel${panels === 1 ? "" : "s"}`;
  if (capped) {
    return `${p} is the most that fits your roof, covering about ${pct(gen / use)} of your yearly use. Larger systems need a site survey.`;
  }
  if (input.coverage >= 1) return `${p} on a ${roof} roof covers all your yearly electricity use.`;
  return `${p} on a ${roof} roof covers about ${pct(input.coverage)} of your yearly use, as you chose.`;
}

function buildAssumptions(
  input: EstimateInput,
  config: InstallerConfig,
  ctx: { regionName: string; regionMatched: boolean; regionalYield: number; share: number; usageProfile: string; shading: string },
): Assumption[] {
  const { pricing, panel } = config;
  const f = createFormat(config);
  return [
    {
      label: "Electricity use",
      value: `${Math.round(input.monthlyKwh)} kWh a month${input.usageEntry === "bill" ? " (worked out from your bill)" : ""}`,
      source: "homeowner",
    },
    {
      label: "Sunlight",
      value: `${Math.round(ctx.regionalYield)} kWh per kW a year (${ctx.regionMatched ? ctx.regionName : "UK average, postcode not matched"})`,
      source: ctx.regionMatched ? "homeowner" : "default",
    },
    { label: "Roof direction", value: `${DIRECTION_LABEL[input.roofDirection]} (×${DIRECTION_FACTOR[input.roofDirection].toFixed(2)})`, source: "homeowner" },
    { label: "Shading", value: `${capitalise(ctx.shading)} (×${SHADING_FACTOR[ctx.shading as keyof typeof SHADING_FACTOR].toFixed(2)})`, source: input.shading ? "homeowner" : "default" },
    { label: "Solar used at home", value: `${pct(ctx.share)} (${ctx.usageProfile} use), the rest exported`, source: input.usageProfile ? "homeowner" : "default" },
    { label: "Unit rate", value: `${f.rate(pricing.unitRate)} per kWh`, source: "installer" },
    { label: "Standing charge", value: `${f.rate(pricing.standingChargePerDay)} a day, stays on your bill`, source: "installer" },
    { label: "Smart Export Guarantee", value: `${f.rate(pricing.exportRate)} per kWh exported`, source: "installer" },
    { label: "Yearly price rise", value: pct(pricing.yearlyPriceRise), source: "installer" },
    { label: "Installed cost", value: `${f.money(pricing.fixedInstallCost)} fixed + ${f.money(pricing.pricePerPanel)} per ${panel.wattage} W panel, ±10%, 0% VAT`, source: "installer" },
    { label: "Panel ageing", value: `${pct(PANEL_DEGRADATION, 1)} less output each year`, source: "default" },
    { label: "Grid carbon", value: `${GRID_KG_CO2_PER_KWH} kg CO₂ per kWh`, source: "default" },
  ];
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const pct = (x: number, digits = 0) => `${(x * 100).toFixed(digits)}%`;
const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
