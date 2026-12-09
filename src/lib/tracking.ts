/** Reads ?source= and utm_* from the URL; a missing source is recorded as "direct". */
export function readTracking(search: string): { source: string; utm?: Record<string, string> } {
  const params = new URLSearchParams(search);
  const utm: Record<string, string> = {};
  params.forEach((value, key) => {
    if (key.startsWith("utm_")) utm[key] = value;
  });
  return { source: params.get("source")?.trim() || "direct", utm: Object.keys(utm).length ? utm : undefined };
}
