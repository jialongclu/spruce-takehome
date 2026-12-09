import type { Estimate, EstimateInput, Fit, FitRating, InstallerConfig } from "./types";

const RANK: Record<FitRating, number> = { good: 0, borderline: 1, poor: 2 };

/** Monthly use below this counts as small usage (borderline). */
export const SMALL_USAGE_KWH = 120;

type FitInputs = Pick<Estimate, "payback">;

/**
 * Collects every reason that triggers and keeps the worst rating:
 * poor beats borderline beats good. Service area is deliberately not a
 * reason: it is about the installer, not the home.
 */
export function rateFit(input: EstimateInput, estimate: FitInputs, config: InstallerConfig): Fit {
  const { goodMaxPaybackYears, poorMinPaybackYears } = config.fitThresholds;
  const found: { rating: FitRating; reason: string }[] = [];
  const add = (rating: FitRating, reason: string) => found.push({ rating, reason });

  const p = estimate.payback;
  if (p.kind === "no-savings") add("poor", "With these inputs solar wouldn't reduce your bills");
  else if (p.kind === "beyond-25") add("poor", "Solar doesn't pay back within the 25-year life of the panels");
  else if (p.years > poorMinPaybackYears) add("poor", `Payback of about ${p.years} years is longer than most homeowners want`);
  else if (p.years > goodMaxPaybackYears) add("borderline", `Payback of about ${p.years} years is on the long side`);

  if (input.shading === "heavy") add("poor", "Heavy shade cuts generation by about a third");
  else if (input.shading === "some") add("borderline", "Some shade reduces generation by about 15%");

  if (input.roofDirection === "flat") add("borderline", "Flat roofs need frames, which an installer will check");
  if (input.roofDirection === "not-sure") add("borderline", "We've assumed an average roof direction; an installer can confirm it");

  if (input.monthlyKwh < SMALL_USAGE_KWH) add("borderline", "Your electricity use is low, so there's less to save");

  const rating = found.reduce<FitRating>((worst, f) => (RANK[f.rating] > RANK[worst] ? f.rating : worst), "good");
  return { rating, reasons: found.map((f) => f.reason) };
}
