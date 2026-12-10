import { useMemo, useState } from "react";
import { estimateSolar } from "../domain/estimate";
import { createFormat, type Format } from "../domain/money";
import { isUkPostcode, normalisePostcode } from "../domain/postcode";
import type { Estimate, EstimateInput, InstallerConfig, RoofDirection, RoofSize, Shading, UsageProfile } from "../domain/types";
import { kwhFromMonthlyBill, monthlyBillFromKwh, monthlyStandingCharge } from "../domain/usage";

export type UsageUnit = EstimateInput["usageEntry"];

export type FormState = {
  usageUnit: UsageUnit;
  usageText: string; // exactly what's in the box
  monthlyKwh: number | null; // canonical, full precision; null while invalid or empty
  postcode: string;
  roofDirection: RoofDirection;
  roofSize?: RoofSize;
  coverage: number;
  shading: Shading;
  usageProfile: UsageProfile;
  refined: { shading: boolean; usageProfile: boolean }; // did the homeowner touch Refine?
};

const INITIAL: FormState = {
  usageUnit: "kwh",
  usageText: "",
  monthlyKwh: null,
  postcode: "",
  roofDirection: "south",
  coverage: 1,
  shading: "none",
  usageProfile: "even",
  refined: { shading: false, usageProfile: false },
};

export type Validation = {
  usageError?: string;
  usageHint?: string;
  postcodeError?: string;
};

/** Form state, validation and the live estimate. The maths lives in domain/, this only wires it up. */
export function useEstimator(config: InstallerConfig) {
  const [form, setForm] = useState<FormState>(INITIAL);
  const pricing = config.pricing;
  const format = useMemo(() => createFormat(config), [config]);

  const setUsageText = (text: string) =>
    setForm((f) => ({ ...f, usageText: text, monthlyKwh: parseUsage(text, f.usageUnit, config) }));

  /** Switching unit converts the value rather than clearing it; the canonical kWh never drifts. */
  const setUsageUnit = (unit: UsageUnit) =>
    setForm((f) => {
      if (unit === f.usageUnit) return f;
      const text =
        f.monthlyKwh === null
          ? f.usageText
          : String(Math.round(unit === "bill" ? monthlyBillFromKwh(f.monthlyKwh, pricing) : f.monthlyKwh));
      return { ...f, usageUnit: unit, usageText: text };
    });

  const update = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));

  const validation = useMemo(() => validate(form, config, format), [form, config, format]);

  const input: EstimateInput | null = useMemo(() => {
    if (form.monthlyKwh === null) return null;
    return {
      postcode: isUkPostcode(form.postcode) ? normalisePostcode(form.postcode) : "",
      monthlyKwh: form.monthlyKwh,
      usageEntry: form.usageUnit,
      roofDirection: form.roofDirection,
      coverage: form.coverage,
      roofSize: form.roofSize,
      shading: form.refined.shading ? form.shading : undefined,
      usageProfile: form.refined.usageProfile ? form.usageProfile : undefined,
    };
  }, [form]);

  const estimate: Estimate | null = useMemo(() => (input ? estimateSolar(input, config) : null), [input, config]);

  return { form, update, setUsageText, setUsageUnit, validation, input, estimate, format };
}

function parseUsage(text: string, unit: UsageUnit, config: InstallerConfig): number | null {
  if (text.trim() === "") return null;
  const value = Number(text);
  if (!Number.isFinite(value) || value <= 0) return null;
  const kwh = unit === "kwh" ? value : kwhFromMonthlyBill(value, config.pricing);
  return kwh > 0 ? kwh : null;
}

function validate(form: FormState, config: InstallerConfig, format: Format): Validation {
  const v: Validation = {};
  const text = form.usageText.trim();
  if (text !== "") {
    const value = Number(text);
    if (!Number.isFinite(value) || value <= 0) {
      v.usageError = `Enter a number above zero, with no ${format.symbol} sign or commas.`;
    } else if (form.monthlyKwh === null) {
      const standing = format.money(monthlyStandingCharge(config.pricing));
      v.usageError = `That's less than the standing charge alone (about ${standing} a month). Check your bill, or enter kWh instead.`;
    } else {
      const bill = monthlyBillFromKwh(form.monthlyKwh, config.pricing);
      if (bill > 1000 || form.monthlyKwh < 40) v.usageHint = "That's unusual for a home, so double-check it. We've still worked out an estimate.";
    }
  }
  const pc = form.postcode.trim();
  if (pc !== "" && !isUkPostcode(pc)) {
    v.postcodeError = "Enter a full UK postcode, like BS1 4DJ (UK only for now). We're using UK-average sunlight until then.";
  }
  return v;
}
