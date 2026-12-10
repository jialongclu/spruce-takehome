import { DAYS_PER_MONTH } from "./defaults";
import type { InstallerConfig } from "./types";

type Pricing = InstallerConfig["pricing"];

/** Tariffs are stored in minor units (p, c); assumes 100 per major unit, true for GBP, EUR, USD and AUD. */
export const fromMinor = (minor: number) => minor / 100;

/** Standing charge for an average month, in major units. */
export function monthlyStandingCharge(pricing: Pricing): number {
  return fromMinor(pricing.standingChargePerDay * DAYS_PER_MONTH);
}

/** monthly kWh = (monthly bill − monthly standing charge) ÷ unit rate. Can be ≤ 0: callers validate. */
export function kwhFromMonthlyBill(bill: number, pricing: Pricing): number {
  return (bill - monthlyStandingCharge(pricing)) / fromMinor(pricing.unitRate);
}

/** The inverse, used to show the bill when the homeowner switches the toggle. */
export function monthlyBillFromKwh(kwh: number, pricing: Pricing): number {
  return kwh * fromMinor(pricing.unitRate) + monthlyStandingCharge(pricing);
}
