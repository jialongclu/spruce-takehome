import { describe, expect, it } from "vitest";
import { isEmail, normaliseUkPhone } from "./contact";

describe("contact validation", () => {
  it("normalises UK mobiles and landlines to +44", () => {
    expect(normaliseUkPhone("07700 900123")).toBe("+447700900123");
    expect(normaliseUkPhone("+44 7700 900123")).toBe("+447700900123");
    expect(normaliseUkPhone("+44 (0)7700 900123")).toBe("+447700900123");
    expect(normaliseUkPhone("0117 496 0000")).toBe("+441174960000");
  });
  it("rejects non-UK or short numbers", () => {
    expect(normaliseUkPhone("12345")).toBeNull();
    expect(normaliseUkPhone("+1 212 555 0100")).toBeNull();
    expect(normaliseUkPhone("0770")).toBeNull();
  });
  it("checks email format", () => {
    expect(isEmail("jo@example.co.uk")).toBe(true);
    expect(isEmail("jo@example")).toBe(false);
  });
});
