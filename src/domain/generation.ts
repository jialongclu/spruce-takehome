// The stubbed solar model. It is deliberately not physics: it only has to
// vary plausibly by hour of day, time of year and latitude. Everything is
// pure and deterministic; the clock is never read.

export type GenerationFactors = { direction: number; shading: number };

const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

/** Scales the stub so a 1 kW south-facing, unshaded system at the UK-average latitude makes ~950 kWh a year. */
const CALIBRATION = 0.628;

/** +1 around 21 June, -1 around 21 December. */
function season(dayOfYear: number): number {
  return Math.sin((2 * Math.PI * (dayOfYear - 80)) / 365);
}

/** Hours of daylight: longer summers and shorter winters further north. */
export function dayLengthHours(latitude: number, dayOfYear: number): number {
  const amplitude = 4.4 + (latitude - 51) * 0.25;
  return 12 + amplitude * season(dayOfYear);
}

/** Sun height at solar noon, in degrees, floored so winter is small but never zero. */
function noonElevationDeg(latitude: number, dayOfYear: number): number {
  return Math.max(5, 90 - latitude + 23.45 * season(dayOfYear));
}

/**
 * kWh produced in one hour (hour 0-23, dayOfYear 1-365).
 * A bell curve from sunrise to sunset peaking at solar noon, whose height
 * follows the sun's noon elevation, so summer beats winter and Cornwall
 * beats Shetland.
 */
export function hourlyGeneration(
  kw: number,
  latitude: number,
  dayOfYear: number,
  hour: number,
  factors: GenerationFactors,
): number {
  const length = dayLengthHours(latitude, dayOfYear);
  const sunrise = 12 - length / 2;
  const t = (hour + 0.5 - sunrise) / length; // 0 at sunrise, 1 at sunset
  if (t <= 0 || t >= 1) return 0;
  const bell = Math.sin(Math.PI * t);
  const peak = Math.sin((noonElevationDeg(latitude, dayOfYear) * Math.PI) / 180) ** 1.5;
  return kw * CALIBRATION * peak * bell * factors.direction * factors.shading;
}

/** Sums the hourly stub into 12 monthly totals (kWh) for a non-leap year. */
export function monthlyGeneration(kw: number, latitude: number, factors: GenerationFactors): number[] {
  const months: number[] = [];
  let day = 1;
  for (const days of DAYS_IN_MONTH) {
    let total = 0;
    for (let d = 0; d < days; d++, day++) {
      for (let h = 0; h < 24; h++) total += hourlyGeneration(kw, latitude, day, h, factors);
    }
    months.push(total);
  }
  return months;
}

/** kWh per kW per year at this latitude: the "regional yield" used to size the system. */
export function annualYieldPerKw(latitude: number, factors: GenerationFactors): number {
  return monthlyGeneration(1, latitude, factors).reduce((a, b) => a + b, 0);
}
