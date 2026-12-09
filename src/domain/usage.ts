import { DAYS_PER_MONTH } from "./defaults";
import type { InstallerConfig } from "./types";

type Pricing = InstallerConfig["pricing"];

/** Standing charge for an average month, in £. */
export function monthlyStandingChargeGbp(pricing: Pricing): number {
  return (pricing.standingChargePencePerDay * DAYS_PER_MONTH) / 100;
}

/** monthly kWh = (monthly bill − monthly standing charge) ÷ unit rate. Can be ≤ 0: callers validate. */
export function kwhFromMonthlyBill(billGbp: number, pricing: Pricing): number {
  return ((billGbp - monthlyStandingChargeGbp(pricing)) * 100) / pricing.unitRatePence;
}

/** The inverse, used to show £ when the homeowner switches the toggle. */
export function monthlyBillFromKwh(kwh: number, pricing: Pricing): number {
  return (kwh * pricing.unitRatePence) / 100 + monthlyStandingChargeGbp(pricing);
}
