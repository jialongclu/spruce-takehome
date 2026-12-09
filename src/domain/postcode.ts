import type { InstallerConfig } from "./types";

// Format check only: it does not prove the postcode exists (README simplification).
const UK_POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i;

export function normalisePostcode(postcode: string): string {
  const compact = postcode.replace(/\s+/g, "").toUpperCase();
  if (compact.length < 5) return compact;
  return `${compact.slice(0, -3)} ${compact.slice(-3)}`;
}

export function isUkPostcode(postcode: string): boolean {
  return UK_POSTCODE.test(postcode.trim());
}

/** "BS1 4DJ" -> "BS1" (outward code). */
export function outwardCode(postcode: string): string {
  return normalisePostcode(postcode).split(" ")[0];
}

/** "BS1 4DJ" -> "BS" (postcode area). */
export function postcodeArea(postcode: string): string {
  return outwardCode(postcode).match(/^[A-Z]+/)?.[0] ?? "";
}

/**
 * Matches the outward code against the installer's covered areas ("BS")
 * and districts ("BA1"). A district entry must match exactly, so "BA1"
 * covers BA1 but not BA10.
 */
export function matchServiceArea(
  postcode: string,
  config: Pick<InstallerConfig, "serviceArea">,
): string | undefined {
  if (!isUkPostcode(postcode)) return undefined;
  const outward = outwardCode(postcode);
  const area = postcodeArea(postcode);
  return config.serviceArea.find((entry) => {
    const e = entry.trim().toUpperCase();
    return /\d/.test(e) ? e === outward : e === area;
  });
}

export function isInServiceArea(postcode: string, config: Pick<InstallerConfig, "serviceArea">): boolean {
  return matchServiceArea(postcode, config) !== undefined;
}
