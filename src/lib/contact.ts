// Quote form validation. Kept out of components so it can be tested and reused.

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

/**
 * Accepts 07..., +44 7..., 0044..., landlines and spaces/dashes/brackets,
 * returns +44 format, or null if it doesn't look like a UK number.
 */
export function normaliseUkPhone(value: string): string | null {
  let digits = value.replace(/[\s\-().]/g, "");
  if (digits.startsWith("+44")) digits = digits.slice(3);
  else if (digits.startsWith("0044")) digits = digits.slice(4);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  else return null;
  if (digits.startsWith("0")) digits = digits.slice(1); // "+44 (0)7..."
  if (!/^[1-9]\d{8,9}$/.test(digits)) return null;
  return `+44${digits}`;
}
