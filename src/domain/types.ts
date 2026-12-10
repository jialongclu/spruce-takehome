// Shared types for the solar estimator. These mirror the "Architecture and
// interfaces" section of the PRD. The UI only formats what lives here.

// ---------- 1. Installer data: read-only, owned by the Spruce platform ----------
export type InstallerConfig = {
  id: string; // stable key for the API and embed, e.g. "inst_7f3k9x2m"
  slug: string; // public name for the hosted URL, e.g. "acme-solar"
  name: string;
  logoUrl?: string;
  locale: string; // number and money formatting, e.g. "en-GB"
  currency: { code: string; minorUnit: string }; // ISO 4217 code and the symbol tariffs are quoted in, e.g. { code: "GBP", minorUnit: "p" }
  // Costs are in major units (£, €); tariffs in minor units (p, c), as bills quote them.
  pricing: {
    fixedInstallCost: number; // scaffolding, inverter, labour
    pricePerPanel: number;
    unitRate: number; // per kWh, what each kWh used at home saves
    standingChargePerDay: number;
    exportRate: number; // per kWh exported, e.g. the UK Smart Export Guarantee
    yearlyPriceRise: number; // e.g. 0.03 for 3%
  };
  panel: { wattage: number; areaM2: number };
  serviceArea: string[]; // postcode areas or districts, e.g. ["BS", "BA1", "GL"]
  fitThresholds: { goodMaxPaybackYears: number; poorMinPaybackYears: number };
  cta: { label: string; responseTime: string };
  contact: { phone: string; privacyPolicyUrl: string }; // fallback phone, consent link
};

// ---------- 2. What the homeowner enters ----------
export type RoofSizeBand = "small" | "medium" | "large" | "very-large" | "not-sure";
export type RoofSize = { band: RoofSizeBand } | { m2: number };
export type RoofDirection = "south" | "east-west" | "flat" | "not-sure";
export type Shading = "none" | "some" | "heavy";
export type UsageProfile = "daytime" | "evening" | "even";

export type EstimateInput = {
  postcode: string;
  monthlyKwh: number; // canonical value, full precision
  usageEntry: "kwh" | "bill"; // which unit the homeowner typed in; the bill is derived for display
  roofDirection: RoofDirection;
  coverage: number; // 0.25 to 1
  roofSize?: RoofSize; // missing or "not-sure" = no cap
  shading?: Shading; // Refine panel
  usageProfile?: UsageProfile; // Refine panel
};

// ---------- 3. What the estimate returns ----------
export type Range = { low: number; high: number };
export type FitRating = "good" | "borderline" | "poor";
export type Fit = { rating: FitRating; reasons: string[] };

export type Payback =
  | { kind: "years"; years: number }
  | { kind: "beyond-25" }
  | { kind: "no-savings" };

export type Assumption = {
  label: string;
  value: string;
  source: "homeowner" | "installer" | "default";
};

export type MonthlyFigure = {
  month: number; // 0 = January
  usageKwh: number;
  generationKwh: number;
  selfUsedKwh: number;
  exportedKwh: number;
  billBefore: number; // major units
  netCostAfter: number; // major units, can be negative (credit)
};

export type Estimate = {
  panels: number;
  systemKw: number;
  cappedByRoof: boolean; // coverage wanted more panels than the roof fits; drives the "site survey" copy in whyThisSize
  maxPanelsForRoof?: number;
  annualKwh: number; // generation per year
  annualUsageKwh: number;
  selfUseSavings: number; // per year from not buying from the grid
  exportIncome: number; // per year from the export tariff
  cost: Range & { mid: number }; // ±10%, mid used for payback
  yearlySavings: number; // year 1, = selfUseSavings + exportIncome
  payback: Payback;
  netSavings25y: number; // after the midpoint install cost
  co2TonnesPerYear: number;
  monthly: MonthlyFigure[]; // Jan to Dec
  yearly: { year: number; savings: number; cumulativeSavings: number }[]; // years 1 to 25
  assumptions: Assumption[];
  region: { name: string; latitude: number; matched: boolean; yieldKwhPerKw: number };
  whyThisSize: string;
  fit: Fit; // solar suitability only
  serviceArea: { covered: boolean; matchedArea?: string }; // installer coverage, separate from fit
};

// ---------- 5. The quote request ----------
export type Lead = {
  installerId: string;
  contact: { name: string; email: string; phone: string };
  address: { line1: string; postcode: string; differsFromEstimate: boolean; outOfArea: boolean };
  notes?: string;
  consent: { contact: true; marketing: boolean; at: string };
  estimate: { input: EstimateInput; result: Estimate }; // snapshot, including fit
  source: string; // "embed" | "google" | "direct" | anything from ?source=
  utm?: Record<string, string>;
  pageUrl: string;
  submittedAt: string;
};
