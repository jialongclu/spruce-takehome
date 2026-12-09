import { describe, expect, it } from "vitest";
import { acme, baseInput } from "../test/fixtures";
import { estimateSolar } from "./estimate";
import { rateFit } from "./fit";

describe("rateFit", () => {
  const years = (n: number) => ({ payback: { kind: "years" as const, years: n } });

  it("is good for a short payback on a south roof", () => {
    expect(rateFit(baseInput, years(9), acme)).toEqual({ rating: "good", reasons: [] });
  });

  it("uses the installer's thresholds", () => {
    expect(rateFit(baseInput, years(15), acme).rating).toBe("borderline");
    expect(rateFit(baseInput, years(22), acme).rating).toBe("poor");
    expect(rateFit(baseInput, { payback: { kind: "beyond-25" } }, acme).rating).toBe("poor");
    expect(rateFit(baseInput, { payback: { kind: "no-savings" } }, acme).rating).toBe("poor");
  });

  it("takes the worst rating and lists every reason", () => {
    const fit = rateFit({ ...baseInput, shading: "heavy", roofDirection: "flat", monthlyKwh: 80 }, years(15), acme);
    expect(fit.rating).toBe("poor");
    expect(fit.reasons).toHaveLength(4); // long payback, heavy shade, flat roof, low use
  });

  it("being out of the service area does not make the fit poor", () => {
    const outside = estimateSolar({ ...baseInput, postcode: "EH1 1YZ" }, acme);
    const inside = estimateSolar({ ...baseInput, postcode: "BS1 4DJ" }, acme);
    expect(outside.serviceArea.covered).toBe(false);
    expect(inside.serviceArea.covered).toBe(true);
    expect(outside.fit.reasons.join(" ")).not.toMatch(/area/i);
    expect(inside.fit.rating).toBe("good");
  });
});
