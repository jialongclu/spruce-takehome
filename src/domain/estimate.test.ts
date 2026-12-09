import { describe, expect, it } from "vitest";
import { acme, baseInput } from "../test/fixtures";
import { estimateSolar } from "./estimate";
import { kwhFromMonthlyBill, monthlyBillFromKwh, monthlyStandingChargeGbp } from "./usage";

describe("estimateSolar", () => {
  const e = estimateSolar(baseInput, acme);

  it("produces a plausible system for a typical home", () => {
    expect(e.panels).toBeGreaterThanOrEqual(6);
    expect(e.panels).toBeLessThanOrEqual(8);
    expect(e.annualKwh).toBeGreaterThan(2500);
    expect(e.payback.kind).toBe("years");
  });

  it("roof direction and shading reduce generation", () => {
    const sameSize = { roofSize: { m2: 13 } } as const; // pin the panel count
    const south = estimateSolar({ ...baseInput, ...sameSize }, acme);
    const eastWest = estimateSolar({ ...baseInput, ...sameSize, roofDirection: "east-west" }, acme);
    const shaded = estimateSolar({ ...baseInput, ...sameSize, shading: "heavy" }, acme);
    expect(eastWest.panels).toBe(south.panels);
    expect(eastWest.annualKwh).toBeCloseTo(south.annualKwh * 0.85);
    expect(shaded.annualKwh).toBeCloseTo(south.annualKwh * 0.7);
  });

  it("a roof cap reduces panels, kW, generation, savings and cost consistently", () => {
    const capped = estimateSolar({ ...baseInput, monthlyKwh: 500, roofSize: { band: "small" } }, acme);
    const uncapped = estimateSolar({ ...baseInput, monthlyKwh: 500 }, acme);
    expect(capped.cappedByRoof).toBe(true);
    expect(uncapped.cappedByRoof).toBe(false);
    expect(capped.panels).toBe(capped.maxPanelsForRoof);
    expect(capped.panels).toBeLessThan(uncapped.panels);
    expect(capped.systemKw).toBeCloseTo((capped.panels * acme.panel.wattage) / 1000);
    expect(capped.annualKwh).toBeCloseTo(uncapped.annualKwh * (capped.panels / uncapped.panels));
    expect(capped.yearlySavings).toBeLessThan(uncapped.yearlySavings);
    expect(capped.cost.mid).toBe(acme.pricing.fixedInstallCostGbp + capped.panels * acme.pricing.pricePerPanelGbp);
    expect(capped.whyThisSize).toMatch(/site survey/);
  });

  it("'not sure' roof size means no cap", () => {
    const r = estimateSolar({ ...baseInput, monthlyKwh: 500, roofSize: { band: "not-sure" } }, acme);
    expect(r.cappedByRoof).toBe(false);
    expect(r.maxPanelsForRoof).toBeUndefined();
  });

  it("keeps the standing charge in the after-solar bill", () => {
    const standing = monthlyStandingChargeGbp(acme.pricing);
    for (const m of e.monthly) {
      const exportCredit = (m.exportedKwh * acme.pricing.segRatePence) / 100;
      const billAfter = m.netCostAfter + exportCredit;
      expect(billAfter).toBeGreaterThanOrEqual(standing - 1e-9);
      expect(m.billBefore).toBeCloseTo((m.usageKwh * acme.pricing.unitRatePence) / 100 + standing);
    }
  });

  it("calculates export income separately from self-use savings", () => {
    const selfUsed = e.monthly.reduce((a, m) => a + m.selfUsedKwh, 0);
    const exported = e.monthly.reduce((a, m) => a + m.exportedKwh, 0);
    expect(selfUsed + exported).toBeCloseTo(e.annualKwh);
    expect(e.selfUseSavings).toBeCloseTo((selfUsed * acme.pricing.unitRatePence) / 100);
    expect(e.exportIncome).toBeCloseTo((exported * acme.pricing.segRatePence) / 100);
    expect(e.yearlySavings).toBeCloseTo(e.selfUseSavings + e.exportIncome);
    // a daytime household self-uses more, so exports less
    const daytime = estimateSolar({ ...baseInput, usageProfile: "daytime" }, acme);
    expect(daytime.exportIncome).toBeLessThan(e.exportIncome);
    expect(daytime.selfUseSavings).toBeGreaterThan(e.selfUseSavings);
  });

  it("never self-uses more than the household uses in a month", () => {
    const daytime = estimateSolar({ ...baseInput, usageProfile: "daytime" }, acme);
    for (const m of daytime.monthly) expect(m.selfUsedKwh).toBeLessThanOrEqual(m.usageKwh + 1e-9);
  });

  it("payback, the payback chart and net 25-year savings use the same midpoint cost", () => {
    expect(e.cost.low).toBeCloseTo(e.cost.mid * 0.9);
    expect(e.cost.high).toBeCloseTo(e.cost.mid * 1.1);
    expect(e.payback.kind).toBe("years");
    if (e.payback.kind !== "years") return;
    const y = e.payback.years;
    expect(e.yearly[y - 1].cumulativeSavings).toBeGreaterThanOrEqual(e.cost.mid);
    if (y > 1) expect(e.yearly[y - 2].cumulativeSavings).toBeLessThan(e.cost.mid);
    expect(e.netSavings25y).toBeCloseTo(e.yearly[24].cumulativeSavings - e.cost.mid);
  });

  it("reports 'beyond 25 years' when savings never pass the cost", () => {
    const tiny = estimateSolar({ ...baseInput, monthlyKwh: 20, coverage: 0.25, shading: "heavy", usageProfile: "evening" }, {
      ...acme,
      pricing: { ...acme.pricing, segRatePence: 0, yearlyPriceRise: 0 },
    });
    expect(tiny.panels).toBe(1); // always an estimate, never "too small"
    expect(tiny.payback.kind).toBe("beyond-25");
    expect(tiny.fit.rating).toBe("poor");
  });

  it("falls back to a UK average for an unmatched postcode", () => {
    const r = estimateSolar({ ...baseInput, postcode: "" }, acme);
    expect(r.region.matched).toBe(false);
    expect(r.assumptions.some((a) => /UK average/.test(a.value))).toBe(true);
  });

  it("is deterministic", () => {
    expect(estimateSolar(baseInput, acme)).toEqual(estimateSolar(baseInput, acme));
  });
});

describe("usage conversion", () => {
  it("switching kWh and £ keeps the same underlying kWh", () => {
    const bill = monthlyBillFromKwh(225, acme.pricing);
    expect(kwhFromMonthlyBill(bill, acme.pricing)).toBeCloseTo(225);
  });

  it("takes the standing charge off before dividing by the unit rate", () => {
    const standing = monthlyStandingChargeGbp(acme.pricing);
    expect(kwhFromMonthlyBill(standing + 24.5, acme.pricing)).toBeCloseTo(100);
    expect(kwhFromMonthlyBill(standing - 1, acme.pricing)).toBeLessThan(0);
  });
});
