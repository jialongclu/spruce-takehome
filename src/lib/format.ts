import type { Payback } from "../domain/types";

// Money and number formatting depends on the installer's locale and currency: see domain/money.ts.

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
