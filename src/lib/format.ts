import type { Payback } from "../domain/types";

const gbpFmt = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP", maximumFractionDigits: 0 });
const numFmt = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });

/** Whole pounds: false precision undermines trust. */
export const gbp = (x: number) => gbpFmt.format(Math.round(x));
/** Rounds to the nearest £100 for big, uncertain numbers. */
export const gbpRough = (x: number) => gbpFmt.format(Math.round(x / 100) * 100);
export const num = (x: number) => numFmt.format(Math.round(x));
export const kw = (x: number) => `${x.toFixed(1)} kW`;

export function paybackShort(p: Payback): string {
  if (p.kind === "years") return `About ${p.years} years`;
  if (p.kind === "beyond-25") return "Over 25 years";
  return "No savings";
}

export function paybackSentence(p: Payback): string {
  if (p.kind === "years") return `Pays back in about ${p.years} years`;
  if (p.kind === "beyond-25") return "Doesn't pay back within 25 years";
  return "No savings with these inputs";
}

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
