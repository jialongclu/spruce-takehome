import { describe, expect, it } from "vitest";
import { annualYieldPerKw, hourlyGeneration, monthlyGeneration } from "./generation";

const plain = { direction: 1, shading: 1 };
const MIDSUMMER = 172;
const MIDWINTER = 355;

describe("hourlyGeneration", () => {
  it("is zero at night and positive in daylight", () => {
    expect(hourlyGeneration(4, 51.5, MIDSUMMER, 0, plain)).toBe(0);
    expect(hourlyGeneration(4, 51.5, MIDWINTER, 20, plain)).toBe(0);
    expect(hourlyGeneration(4, 51.5, MIDSUMMER, 12, plain)).toBeGreaterThan(0);
    expect(hourlyGeneration(4, 51.5, MIDWINTER, 12, plain)).toBeGreaterThan(0);
  });

  it("peaks around solar noon", () => {
    const noon = hourlyGeneration(4, 51.5, MIDSUMMER, 12, plain);
    expect(noon).toBeGreaterThan(hourlyGeneration(4, 51.5, MIDSUMMER, 8, plain));
    expect(noon).toBeGreaterThan(hourlyGeneration(4, 51.5, MIDSUMMER, 17, plain));
  });

  it("is higher in summer than winter", () => {
    const months = monthlyGeneration(1, 51.5, plain);
    expect(months[5]).toBeGreaterThan(months[11] * 3); // June vs December
    expect(Math.max(...months)).toBe(Math.max(months[5], months[6]));
  });

  it("gives less sun further north", () => {
    expect(annualYieldPerKw(50.3, plain)).toBeGreaterThan(annualYieldPerKw(57.5, plain));
  });

  it("scales with roof direction and shading factors", () => {
    const full = hourlyGeneration(4, 51.5, MIDSUMMER, 12, plain);
    expect(hourlyGeneration(4, 51.5, MIDSUMMER, 12, { direction: 0.85, shading: 1 })).toBeCloseTo(full * 0.85);
    expect(hourlyGeneration(4, 51.5, MIDSUMMER, 12, { direction: 1, shading: 0.7 })).toBeCloseTo(full * 0.7);
  });

  it("is deterministic", () => {
    expect(monthlyGeneration(3, 52, plain)).toEqual(monthlyGeneration(3, 52, plain));
  });
});
