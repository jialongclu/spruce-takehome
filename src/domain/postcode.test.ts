import { describe, expect, it } from "vitest";
import { acme } from "../test/fixtures";
import { isInServiceArea, isUkPostcode, matchServiceArea, normalisePostcode } from "./postcode";

describe("postcodes", () => {
  it("accepts UK formats, with or without a space and any case", () => {
    for (const p of ["BS1 4DJ", "bs14dj", "SW1A 1AA", "M1 1AE", "EH1 1YZ", "B33 8TH"]) expect(isUkPostcode(p)).toBe(true);
  });

  it("rejects non-UK and malformed input", () => {
    for (const p of ["", "90210", "BS1", "1234 AB", "BS1 4D"]) expect(isUkPostcode(p)).toBe(false);
  });

  it("normalises spacing and case", () => {
    expect(normalisePostcode(" bs14dj ")).toBe("BS1 4DJ");
  });

  it("matches areas and exact districts", () => {
    expect(matchServiceArea("BS8 1TH", acme)).toBe("BS"); // area entry
    expect(matchServiceArea("BA1 2AB", acme)).toBe("BA1"); // district entry
    expect(isInServiceArea("BA10 0AA", acme)).toBe(false); // BA1 must not match BA10
    expect(isInServiceArea("B1 1AA", acme)).toBe(false); // B is not BS
  });
});
