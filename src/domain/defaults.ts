// Illustrative stub values from the PRD. Placeholders, not real-world figures.
import type { RoofDirection, RoofSizeBand, Shading, UsageProfile } from "./types";

export const DIRECTION_FACTOR: Record<RoofDirection, number> = {
  south: 1.0,
  "east-west": 0.85,
  flat: 0.9,
  "not-sure": 0.85, // an average roof, not north-facing
};

export const SHADING_FACTOR: Record<Shading, number> = { none: 1.0, some: 0.85, heavy: 0.7 };

/** Share of solar generation used directly at home (the rest is exported). */
export const SELF_USE_SHARE: Record<UsageProfile, number> = { daytime: 0.65, even: 0.45, evening: 0.25 };

/** Upper bound of each roof size band, in m². */
export const ROOF_BAND_M2: Record<Exclude<RoofSizeBand, "not-sure">, number> = {
  small: 20,
  medium: 35,
  large: 50,
  "very-large": 70,
};

export const USABLE_ROOF_SHARE = 0.7;
export const PANEL_DEGRADATION = 0.005; // per year
export const LIFETIME_YEARS = 25;
export const COST_SPREAD = 0.1; // shown as ±10%
export const GRID_KG_CO2_PER_KWH = 0.19;
export const DAYS_PER_MONTH = 365 / 12;
export const TYPICAL_MONTHLY_KWH = 225;
