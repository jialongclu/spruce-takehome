# Solar Estimator PRD

> Exported from the Claude Doc on 9 Dec 2026. The doc (https://claude.ai/artifact/5cMaStT27VYCzhPMDZuFiC) is the source of truth.

Dec 9, 2026 · @Jia

## Summary

We will build one embeddable React component, `<SolarEstimator />`, that gives a homeowner an instant estimate of solar panel cost, yearly savings and payback. Any solar installer can use it: their name, logo and prices come from the Spruce platform, and the look comes from the Spruce design system. It ships two ways from the same code: embedded on the installer's website, and as a hosted page the installer links from their Google Business Profile.

Status: final, signed off by Jia on 9 December 2026 and ready for implementation. Decided so far: UK market first; Spruce design system colours only, with the installer shown by logo and name.

## Problem and users

Homeowners curious about solar have no quick way to see if it pays off for their home, so installers lose them before a sales call. Installers need a tool that captures interest early and gives them a concrete starting point for the conversation.

| User | What they want | What they do with the estimate |
| --- | --- | --- |
| Homeowner | A fast, honest answer to "is solar worth it for me?" without talking to sales yet | Decide whether to book a consultation |
| Installer (sales rep) | Qualified leads with enough detail to open a sales conversation | Walk the homeowner through the numbers, then refine them after a site survey |
| Installer (admin) | A widget that shows their name and logo and uses their prices | Configure it once and paste it on their site or Google profile |

Spruce already gives installers a heat pump savings tool. This prototype tests whether the same pattern works for solar.

## Goals and non-goals

**Goals**

1. A homeowner gets an estimate in under 2 minutes, with no account or sign-up.
2. The estimate shows system size, upfront cost, yearly savings and payback period.
3. The output explains itself, so an installer can use it in a sales conversation.
4. One component works both embedded on an installer's site and as a hosted page.
5. Installer name, logo, prices and contact action come from config, never from code. Colours and type come from the Spruce design system.
6. The code shows clean interfaces: inputs, config and the estimate function are typed and swappable.

**Non-goals**

- Real solar physics. The calculation is a stub that varies plausibly by time of day and year.
- Batteries, EVs and heat pumps.
- A backend, database, authentication or real lead storage.
- Financing, loans, grants or tax incentives.
- Production-grade embed hardening (CSP, versioned CDN, analytics pipeline).

## User flow and inputs

The homeowner answers 3 questions and sets one slider on a two-panel layout: inputs on the left, the estimate on the right, updating live. The layout follows the reference estimator Jia shared, adapted to the UK.

1. Land on the widget (embedded or hosted page), showing the installer's logo and name.
2. Enter usage, postcode and roof direction. Coverage defaults to 100%.
3. See the estimate instantly on the right; it updates as inputs change.
4. Optionally open "Refine" for shading and when the household uses electricity.
5. Click "Get my exact quote" to open a short form (name, email, phone, address, additional information) that goes to the installer with the estimate.

| Input | Required | Control | Why we need it | Default |
| --- | --- | --- | --- | --- |
| "I know my..." | Yes | Toggle: Monthly kWh / Monthly bill (£) | Homeowners know one or the other | Monthly kWh |
| Average monthly use | Yes | Number with unit (kWh or £), helper text "A typical UK home uses about 225 kWh a month" | Sizes the system and sets savings | Empty, helper shows the typical figure |
| UK postcode | Yes | Text | Sets region, so sunlight per kW (Scotland lower than Cornwall) and the installer's service area | None |
| Which way does your best roof face? | Yes | Buttons: South / East or west / Flat / Not sure | Biggest driver of generation | South |
| Roof size | No | Option cards in m²: Small, Medium, Large, Very large, Not sure; plus an "Enter exact size instead" link for a number in m² | Sets the most panels that fit | Not sure (no cap) |
| How much of your power should solar cover? | Yes | Slider 25% to 100% | Sizes the system to the homeowner's ambition and budget | 100% |
| Shading | No, in "Refine" | None / some / heavy | Reduces generation | None |
| When you use electricity | No, in "Refine" | Mostly daytime / evenings / even | Sets self-use versus export | Even |
| Contact details | Only at the call to action | Name, email, phone | Lead for the installer | Not asked before the estimate |

Roof size bands (decided): Small, under 20 m² (up to about 8 panels, typical terrace); Medium, 20 to 35 m² (semi-detached); Large, 35 to 50 m² (detached); Very large, over 50 m². Max panels = roof area × usable share (about 70%) ÷ about 2 m² per panel. When the coverage needs more panels than fit, the system is capped and the estimate says "Larger systems need a site survey". This replaces the generic installer panel cap.

## Outputs and explaining the recommendation

The headline is yearly savings in one large tile; six smaller tiles, a rates box and an assumptions footnote explain where it comes from. Example figures below are illustrative stub output for 225 kWh a month, a south roof and 100% coverage.

**Headline results**

| Tile | Example (illustrative) | Notes |
| --- | --- | --- |
| Estimated savings per year (headline) | £530 | Self-use savings plus export income |
| System size | 3.0 kW, 7 panels (430 W) | Panel wattage from installer config |
| Generation | 2,700 kWh produced per year | Sum of the hourly stub over a year |
| Estimated installed cost | £5,400 to £6,600 | Always a range |
| Payback period | About 11 years | Rounded to whole years |
| Net savings over 25 years | About £15,000 | After the midpoint install cost; includes price rises and panel degradation |
| CO₂ avoided per year | 0.5 tonnes | Generation × UK grid carbon factor |

**Electricity rates used**

- Unit rate (p/kWh): what each kWh used at home saves. Decided: one set of rates (unit rate, standing charge, export rate) per installer, set on the Spruce platform for their local region and shown here. Great Britain has 14 electricity distribution regions with different standing charges and unit rates; a real version would look these up from the postcode's region, which goes in the README as a simplification.
- Smart Export Guarantee rate (p/kWh): what each exported kWh earns.
- A note that the standing charge (pence per day) stays on the bill whatever solar produces.
- The "Get my exact quote" button sits under this box.
- Footnote: "Estimate only, for planning", followed by every assumption in one sentence: kWh per kW per year for the region, unit and export rates, yearly price rise, cost per kW installed, and 0% VAT on solar panels.

**How the installer explains it**

- "Why this size": a one-line reason, such as "7 panels covers all your yearly use on a south roof".
- The rates box and footnote show every number used, marking which came from the homeowner and which are defaults.
- Two bar charts (see Visualisations) turn the savings into before-and-after bills and a payback point.
- Confidence: "Estimate only" is always visible, and the button says the exact figures come with the quote.
- Shareable summary: a link with the same inputs, so the rep opens exactly what the homeowner saw (future work, README only; the lead's estimate snapshot covers this for now).

## Visualisations

Two bar charts sit under the tiles: one compares bills before and after solar month by month, the other shows when the system pays for itself. Both are hand-drawn SVG from the `Estimate` object, so no chart library is added to the embed.

| Chart | What it shows | Shape | Why it helps the sale |
| --- | --- | --- | --- |
| Monthly bill, before and after solar | 12 months, two bars each: current bill (neutral, solid) and "net cost after export credit" (accent, hatched), which keeps the standing charge and can dip below zero as a credit | Grouped bars, £ on the y-axis, Jan to Dec | Compares directly with what the homeowner pays now, and shows honestly that winter savings are small and summer savings large |
| Payback over 25 years | Cumulative savings per year as bars, with the midpoint installed cost (the same figure as the headline payback) as a horizontal line | Bars by year, 0 to 25, cost line, payback year marked | The installer can point at the year savings pass the cost; it makes "about 11 years" concrete |

**Rules for both charts**

- Values come straight from the stub: monthly bars from the time-of-year curve, yearly bars from savings with price rises and degradation.
- Each chart has a one-line takeaway above it, such as "Your bill drops by about £45 a month on average".
- Accessible: a text summary for screen readers and hover or tap to read exact values.
- No typical-day chart: the two bar charts are enough.

## Quote request

The estimate is never gated: anyone sees it without giving details. "Get my exact quote" opens a short form, and the installer receives the homeowner's details together with a snapshot of the estimate they saw and where they came from.

**Flow**

1. Homeowner clicks "Get my exact quote" under the estimate.
2. The form replaces the results panel, with a compact estimate summary (system size, savings, payback) kept at the top and a "Back to my estimate" link that keeps all inputs.
3. Homeowner fills the form and submits.
4. A confirmation shows the installer's name and what happens next, for example "Acme Solar will be in touch within 2 working days".

**Form fields**

| Field | Required | Notes |
| --- | --- | --- |
| Full name | Yes | One field, not first and last |
| Email | Yes | Validated format |
| Phone | Yes | UK mobile or landline, normalised to +44 format |
| Address | Yes | First line of address; postcode pre-filled from the estimate and editable |
| Additional information | No | Free text, for example roof type, timing, questions |
| Consent to be contacted | Yes | Unticked checkbox naming the installer, linking their privacy policy |
| Marketing opt-in | No | Separate, unticked |

**What the installer receives**

The `Lead` type is defined with the other interfaces under Architecture and interfaces. It carries the contact details, consent, a snapshot of the estimate including its fit, the source, the page URL and the installer ID, and is sent through `api.submitLead`.

In production the lead would go to a Spruce API and on to the installer's dashboard, email or CRM. In the prototype, `onLead` logs the lead, waits briefly to simulate a network call and resolves, so the success and failure states can both be shown.

## Solar fit and lead quality

Every estimate gets a fit rating (good, borderline or poor) that sets the message and button text the homeowner sees, and goes with the lead so the installer can prioritise. The quote button is never hidden: the homeowner can always ask.

The reasoning: installers judge the tool by deals closed, not lead count. A site visit to a home where solar doesn't make sense costs the installer time and money and lowers their conversion rate. Telling a homeowner honestly that solar is a poor fit protects the trust the tool is meant to build.

| Fit | Example triggers (placeholder thresholds) | Homeowner sees | Button | Installer sees |
| --- | --- | --- | --- | --- |
| Good | Payback under about 12 years, south or east/west roof, little or no shade | Normal estimate | "Get my exact quote" | Good fit lead, worth a site visit |
| Borderline | Payback 12 to 20 years, some shade, small usage, flat or "Not sure" roof | Estimate plus "Solar may still work for you, an installer can check" | "Get my exact quote" | Borderline, start with a call |
| Poor | Payback over 20 years or never, heavy shade | A plain explanation of why solar may not pay off for this home | "Ask if solar suits my home" | Poor fit, a quick call or email is enough |

- The rating is a pure function, `rateFit(input, estimate, config): Fit`. It collects every reason that triggers, and the worst wins: poor beats borderline beats good. Being outside the installer's service area is not a fit reason; it is tracked separately in `serviceArea` and changes only the button text.
- The reasons appear in plain English next to the estimate, for example "Heavy shade cuts generation by about a third".
- Thresholds are set by the installer in the Spruce dashboard, with Spruce defaults, since installers differ in what is worth a visit. The widget only reads them.
- Spruce never says "don't buy solar"; it explains the numbers and leaves the decision to the homeowner and installer.

## Estimation model (stubbed)

All maths sits behind one pure function with a typed interface, so a real solar API can replace the stub without touching the UI.

```ts
hourlyGeneration(kw, latitude, dayOfYear, hour, factors): number // kWh in that hour
estimateSolar(input: EstimateInput, config: InstallerConfig): Estimate
```

**How the stub varies output**

- Time of day: a bell curve from sunrise to sunset, peaking at solar noon, zero at night.
- Time of year: day length and peak height follow a sine wave, highest in June and lowest in December (flipped for the southern hemisphere).
- Location: latitude from the postcode scales yearly output (a lookup of a few regions is enough).
- Roof direction and shading: simple multipliers, listed in the illustrative stub values below.
- Self-use: the usage profile decides what share of generation is used at home (saves the full import price) versus exported (earns the lower export rate).

**Calculation order (one sequence, so every number agrees)**

1. Usage: if entered as a bill, monthly kWh = (monthly bill − monthly standing charge) ÷ unit rate. Yearly kWh = monthly kWh × 12. Household usage is spread evenly across the 12 months; seasonal changes in household demand are not modelled.
2. Target generation = yearly kWh × coverage.
3. Panel count = round up (target generation ÷ (panel kW × regional yield × roof direction factor)). Regional yield comes from the postcode area; if a valid postcode can't be matched, use a UK average of about 950 kWh per kW and say so in the assumptions.
4. Apply the roof-size cap, if a roof size was given.
5. System kW = final panel count × panel kW.
6. Generation: yearly and monthly figures come from summing `hourlyGeneration` over a representative year for the final system. The hourly stub is the only source of generation figures, so a roof cap automatically flows through to every number below.
7. Self-use and export: self-used kWh = generation × self-use share for the usage profile; exported kWh = generation − self-used kWh.
8. Bills, per month: bill before = usage × unit rate + standing charge. Bill after = (usage − self-used) × unit rate + standing charge. Net cost after solar = bill after − export income (exported × SEG rate); it can go below zero, shown as a credit.
9. Cost = fixed install cost + panels × price per panel, shown as ±10%. Payback and net savings use the midpoint.
10. Year by year for 25 years: each year's savings = last year's × (1 + price rise), then × (1 − 0.5% panel degradation). Payback = the first year cumulative savings pass the midpoint cost. Net savings over 25 years = sum of 25 years' savings − midpoint cost.
11. CO₂ avoided = generation × UK grid carbon factor.

**Illustrative stub values** (placeholders for the prototype, not real-world figures)

| Roof direction | Factor |
| --- | --- |
| South | 1.00 |
| East or west | 0.85 |
| Flat | 0.90 |
| Not sure | 0.85 |

"Not sure" is treated as an average roof, not as north-facing. Shading factors: none 1.0, some 0.85, heavy 0.7.

| Usage profile | Share of solar generation used at home |
| --- | --- |
| Mostly daytime | 65% |
| Even (default) | 45% |
| Mostly evenings | 25% |

The share is of solar generation used directly at home, not the share of household demand covered. Deriving it from hourly generation against hourly demand is future work.

**Payback outcomes:** "Pays back in about X years", "Doesn't pay back within 25 years", and "No savings with these inputs" are three different messages. Invalid inputs are caught by validation before the estimate runs.

The stub is deterministic: the same inputs always give the same estimate, whenever it is viewed. Hour and season only vary inside the yearly sum; the clock is never read, which keeps it testable.

## Architecture and interfaces

One core component takes an installer config and renders the whole experience; two thin entry points look up the config and mount it. Google Maps cannot embed widgets, so the Google Business Profile case is a link to the hosted page.

_(Architecture diagram: 2 entry points, 1 core component. It is a live diagram in the Claude Doc and could not be exported to Markdown.)_

Both entry points read the same config and render the same component, so a fix or feature ships to both at once.

**Entry points**

| Entry point | How an installer uses it | How it mounts | Built in the 3 hours? |
| --- | --- | --- | --- |
| Embed on installer's site | Pastes a script tag and `<solar-estimator installer-id="acme">` | Web Component shows a small launcher; clicking it opens the estimator in a pop-up. iframe as fallback for strict sites | No, README and interview only |
| Hosted page | Links `/acme?source=google` from their Google Business Profile website or booking link, QR codes, emails | Vite route renders the component full page | Yes |

**Interfaces**

```ts
// ---------- 1. Installer data: read-only, owned by the Spruce platform ----------
type InstallerConfig = {
  id: string;                    // stable key for the API and embed, e.g. "inst_7f3k9x2m"
  slug: string;                  // public name for the hosted URL, e.g. "acme-solar"
  name: string;
  logoUrl?: string;
  pricing: {
    fixedInstallCostGbp: number; // scaffolding, inverter, labour
    pricePerPanelGbp: number;
    unitRatePence: number;       // what each kWh used at home saves
    standingChargePencePerDay: number;
    segRatePence: number;        // Smart Export Guarantee: what each exported kWh earns
    yearlyPriceRise: number;     // e.g. 0.03 for 3%
  };
  panel: { wattage: number; areaM2: number };
  serviceArea: string[];         // postcode areas or districts, e.g. ["BS", "BA1", "GL"]
  fitThresholds: { goodMaxPaybackYears: number; poorMinPaybackYears: number };
  cta: { label: string };
  contact: { phone: string; privacyPolicyUrl: string };  // fallback phone, consent link
};

// ---------- 2. What the homeowner enters ----------
type RoofSize =
  | { band: "small" | "medium" | "large" | "very-large" | "not-sure" }
  | { m2: number };

type EstimateInput = {
  postcode: string;
  monthlyKwh: number;            // canonical value, full precision
  usageEntry: "kwh" | "gbp";     // which unit the homeowner typed in; £ is derived for display
  roofDirection: "south" | "east-west" | "flat" | "not-sure";
  coverage: number;              // 0.25 to 1
  roofSize?: RoofSize;           // missing or "not-sure" = no cap
  shading?: "none" | "some" | "heavy";             // Refine panel
  usageProfile?: "daytime" | "evening" | "even";  // Refine panel
};

// ---------- 3. What the estimate returns ----------
type Range = { low: number; high: number };
type Fit = { rating: "good" | "borderline" | "poor"; reasons: string[] };

type Estimate = {
  panels: number;
  systemKw: number;
  cappedByRoof: boolean;         // shows "Larger systems need a site survey"
  annualKwh: number;
  cost: Range & { mid: number }; // ±10%, mid used for payback
  yearlySavings: number;
  payback: { kind: "years"; years: number } | { kind: "beyond-25" } | { kind: "no-savings" };
  netSavings25y: number;         // after the midpoint install cost
  co2TonnesPerYear: number;
  monthly: { month: number; billBefore: number; netCostAfter: number }[]; // Jan to Dec; netCostAfter can be negative (credit)
  yearly: { year: number; cumulativeSavings: number }[];               // years 1 to 25
  assumptions: { label: string; value: string; source: "homeowner" | "installer" | "default" }[];
  fit: Fit;                      // solar suitability only
  serviceArea: { covered: boolean; matchedArea?: string };  // installer coverage, separate from fit
};

// ---------- 4. Pure functions: no clock, no network ----------
function hourlyGeneration(kw: number, latitude: number, dayOfYear: number, hour: number,
                          factors: { direction: number; shading: number }): number; // kWh in that hour
function estimateSolar(input: EstimateInput, config: InstallerConfig): Estimate;
function rateFit(input: EstimateInput, estimate: Estimate, config: InstallerConfig): Fit;
function isUkPostcode(postcode: string): boolean;
function isInServiceArea(postcode: string, config: InstallerConfig): boolean;

// ---------- 5. The quote request ----------
type Lead = {
  installerId: string;
  contact: { name: string; email: string; phone: string };
  address: { line1: string; postcode: string; differsFromEstimate: boolean };
  notes?: string;
  consent: { contact: true; marketing: boolean; at: string };
  estimate: { input: EstimateInput; result: Estimate };   // snapshot, including fit
  source: "embed" | "google" | "direct" | string;
  utm?: Record<string, string>;
  pageUrl: string;
  submittedAt: string;
};

// ---------- 6. The only door to the outside world ----------
interface SpruceApi {
  getInstaller(idOrSlug: string): Promise<InstallerConfig>;  // GET /installers/:id
  submitLead(lead: Lead): Promise<{ leadId: string }>;       // POST /leads
}
// Prototype: localApi reads installers.json and logs the lead after a short delay.

// ---------- 7. The component ----------
type SolarEstimatorProps = {
  config: InstallerConfig;
  api: SpruceApi;
  source?: string;
};

// Entry point state while config loads
type LoadState =
  | { status: "loading" }
  | { status: "ready"; config: InstallerConfig }
  | { status: "error"; reason: "unknown-installer" | "network" };

// Quote submission state
type SubmitState = "idle" | "sending" | "sent" | "failed";
```

**What each piece is for**

1. `InstallerConfig`: everything about the installer, set on the Spruce platform and only read here. Two identifiers: `id` never changes and is used by the API and embed; `slug` is the readable name in the hosted URL.
2. `EstimateInput`: exactly the form, nothing more. Optional fields have sensible defaults, so the estimate works from the 4 required answers.
3. `Estimate`: everything the results panel and both charts need, already calculated, so the UI only formats numbers. `payback` has three outcomes (a number of years, beyond 25 years, or no savings), so each gets its own message. fit is about the home, serviceArea about the installer; keeping them apart means an out-of-area home isn't wrongly called a poor fit. monthlyKwh is the one stored usage figure, so switching kWh and £ never drifts. `assumptions` feeds the rates box and footnote.
4. Pure functions: same inputs, same output, every time. `hourlyGeneration` is the stub that varies by hour and season; `estimateSolar` sums it over a year and does the money; `rateFit` turns the estimate into good, borderline or poor with reasons. These are the easiest parts to unit test and the easiest to swap for a real solar model.
5. `Lead`: what the installer receives, including a frozen copy of the estimate the homeowner saw and where they came from.
6. `SpruceApi`: the only place the code talks to a server. The prototype uses a local version; switching to real endpoints changes one file.
7. `SolarEstimatorProps`: the component gets config and api from outside, so the same component runs on the hosted page, in the embed pop-up, and in tests with fake data.

**Config lookup and tracking**

- The installer owns their config and edits it only in the Spruce platform's installer dashboard (see Installer setup flow). The widget never edits config: it fetches it read-only by installer ID, for example from a Spruce API at `/installers/acme/config`. In the prototype a local `installers.json` stands in for that API response.
- An unknown installer ID shows a friendly error, never a broken widget.
- The entry point reads `source` and UTM params from the URL (or an attribute on the embed) and attaches them to the lead, so the installer knows if a lead came from Google, their site or a QR code.
- Leads go t`hrough api.submitLead`; in the prototype it logs to the console and shows a confirmation.

## Data flow and IDs

The installer's website never talks to Spruce itself; the widget's own code does, from inside their page. Only two network calls exist: load the config, and send a quote request.

1. **Load:** the script tag downloads the widget code from Spruce. The widget reads its `installer-id`, then calls `GET /installers/:id` for the name, logo, prices, service area and fit thresholds.
2. **Estimate:** all maths runs in the homeowner's browser. Nothing is sent while they explore.
3. **Quote request:** on submit, the widget calls `POST /leads` with the contact details, the estimate snapshot, the installer ID, the source (embed, Google or direct) and the page URL. Spruce stores the lead and notifies the installer by dashboard, email or a webhook into their CRM.

**Security:** installer IDs are public, so Spruce only accepts requests whose Origin is one of the installer's registered website domains (plus Spruce's own hosted domain). It also rate-limits and adds spam protection on `/leads`. The iframe version works the same way, except the page lives on Spruce's domain and uses `postMessage` to tell the host page its height.

**IDs:** each installer has a stable random ID (for example `inst_7f3k9x2m`) used by the API and the embed snippet. It never changes on a rebrand, can't be guessed to list installers, and avoids clashes between two companies with the same name. The hosted page uses a readable slug instead (`estimate.spruce.eco/acme-solar`), since that link goes on Google Maps. The slug resolves to the ID, and old slugs redirect after a rename. The ID being hard to guess is not the security; the domain check is.

**In the prototype:** both calls sit behind the `SpruceApi` interface. A local version reads `installers.json` (which holds both `id` and `slug`) and logs leads to the console.

## Installer setup flow

An installer configures the estimator once in Spruce's installer dashboard, then gets two things to copy: an embed snippet for their website and a hosted link for Google and everywhere else. Both point at the same config, so a price change in the dashboard updates both at once. Domains below are illustrative.

**One-time setup in the Spruce dashboard (platform side: context only, not built)**

1. Sign in to the Spruce installer dashboard (the same place they set up the heat pump tool) and open "Solar estimator".
2. Upload a logo and confirm the display name, pricing (cost per kW, default tariff, export rate), service area postcodes and the call to action.
3. Spruce saves this as their config and assigns a slug, for example `acme`.
4. The dashboard shows a live preview, the embed snippet and the hosted link, each with a copy button.

**Entry point 1: embed on the installer's website**

The installer pastes this into any page of their site, such as a "Get a quote" page. It renders a small launcher where the snippet is pasted: a compact card with the installer's logo and a "Get a solar estimate" button. Clicking it opens a pop-up over the page with the full estimator (inputs on the left, estimate on the right). On phones the pop-up opens full screen. Closing it keeps the homeowner's inputs, so reopening shows the same estimate. A floating corner button is a later option.

```html
<script src="https://widgets.spruce.eco/solar-estimator.js" async></script>
<solar-estimator installer-id="acme"></solar-estimator>
```

Some site builders strip script tags. For those, the dashboard offers an iframe snippet instead. An iframe cannot draw a pop-up outside its own box, so its launcher opens the hosted page in a new tab instead:

```html
<iframe src="https://estimate.spruce.eco/acme?embed=1&source=website" title="Solar estimate" style="width:100%;border:0"></iframe>
```

| Option | Pros | Cons |
| --- | --- | --- |
| Web Component (script + element) | Looks native, sizes to the page, one small script | Needs the site to allow scripts; Shadow DOM needed to stop CSS clashes |
| iframe | Works on almost any site builder, full isolation | Height needs a resize message from inside, feels less native, harder to share brand fonts |

**Entry point 2: hosted standalone page**

Spruce hosts a page per installer, for example `https://estimate.spruce.eco/acme`. The homeowner sees the installer's logo and name on Spruce's design system, with a small "Powered by Spruce" footer. The installer pastes the link into their Google Business Profile as the website or appointment link, with `?source=google`, and reuses it with other sources for QR codes on vans, flyers and emails. A custom domain such as `estimate.acmesolar.co.uk` is a later option.

**How this maps to the prototype**

- The dashboard is not built. `installers.json` stands in for the saved config.
- The hosted page is a real Vite route, `/acme`, reading `source` from the URL.
- A demo HTML page shows a fake installer site with the embed snippet pasted in.

## Constraints

The hardest constraint is time: 3 hours means every feature below the core flow is a candidate to cut. The proposed answers are a starting point to agree on.

| Area | Constraint | Proposed answer |
| --- | --- | --- |
| Time | 3 hours of build, unfinished is fine if reasoning is clear | Core flow first, charts second, Refine panel next, embed demo last |
| Stack | React and TypeScript, Vite suggested | Vite React TS template, no UI framework beyond the design system CSS |
| Backend | None allowed or needed | Config from local JSON, leads to a callback, state in the URL |
| Calculation | Stubbed, plausible, varies by hour and season | One pure, deterministic function behind a typed interface |
| Scope | No EVs, batteries, heat pumps | Leave a typed extension point, build nothing for them |
| Embedding | Must run inside unknown host sites (WordPress, Squarespace) | Shadow DOM in the Web Component to isolate styles; iframe fallback |
| Bundle size | Embeds should load fast on mobile | No heavy chart library; hand-drawn SVG charts |
| Branding | Homeowner must see whose tool this is, while the UI stays consistent and accessible | Spruce design system colours and type only; the installer is shown by logo and name in the header. One accent CSS variable is reserved for a future override of buttons and highlights |
| Accessibility | Homeowners of all ages on phones | Labelled inputs, keyboard friendly, readable at 320 px wide, AA contrast |
| Trust and legal | An estimate can be mistaken for a quote | Always show ranges and an "estimate, not a quote" note |
| Privacy | Postcode and contact details are personal data | Ask for contact details only at the call to action; nothing stored in the prototype |
| Market | Units, currency and tariffs differ by country | UK only for now: postcodes, £, kWh and Smart Export Guarantee export rates. Currency stays in config so other markets can follow |
| README | Assumptions and tradeoffs section must be in Jia's own words | Claude drafts nothing for that section |

## Edge cases

Each item has a proposed behaviour. Tick an item once we agree on it, and comment on any you want handled differently.

**Homeowner inputs**

- [x] Postcode is invalid or unrecognised: inline error, plus a "use a regional average" fallback so the estimate still shows.
- [x] Postcode is outside the installer's service area: checked automatically as soon as the postcode is entered, by matching its outward code against the installer's list of covered postcode areas and districts (for example BS, BA1, GL). No API is needed. The estimate still shows, with a note that the installer may not cover the area, and the button becomes "Ask if we cover your area". Leads still send, flagged as out of area, since service areas are fuzzy at the edges.
- [x] Bill or usage is zero, negative or not a number: block with an inline message.
- [x] Usage is extreme (under £10 or over £1,000 a month): accept it, but show a "double-check this" hint and clamp system size to the roof.
- [x] Number inputs accept plain numbers only (numeric fields, no "£" or commas). The postcode is checked against a UK postcode format regex on the front end; it does not verify the postcode really exists, which the README states as a simplification.
- [x] Roof direction "Not sure": use the 0.85 average factor and say so in the footnote; it does not mean north-facing. Heavy shade: still estimate, but say plainly that solar may not pay off.
- [x] Payback longer than panel life (about 25 years): show "may not pay back" instead of a misleading number.
- [x] Roof size limits the system: if the coverage needs more panels than the chosen roof size fits, cap the system and show "Larger systems need a site survey". "Not sure" or skipped means no cap, sized to the coverage alone.
- [x] Homeowner changes inputs after seeing results: results update live; nothing resets.

* [x] Valid postcode that can't be matched to a region: use a UK average yield of about 950 kWh per kW and add an assumption saying a regional average was used.
* [x] Estimator state lives in the mounted component only; it does not survive a page refresh. Session or URL persistence is future work.
* [x] Lost response after a successful lead submit: the prototype only disables the button while sending. A production API would take an idempotency key per submission (future work).

- [x] Bill mode: monthly bill below the standing charge alone (about £15 a month): inline error, since usage would be zero or negative.
- [x] Bill mode: convert the bill to kWh by taking off the standing charge and dividing by the unit rate; the footnote shows the kWh figure used.

**Time and season**

- [x] Estimate viewed at night or in winter: makes no difference. The estimate never uses the current date or time; every figure is a whole-year total, and the monthly bars always show a full January to December year.
- [x] Postcode outside the UK: rejected with a "UK only for now" message. The stub only needs to cover UK latitudes, about 50 to 59 degrees north.
- [x] Very small systems (low usage at 25% coverage): always give an estimate, never "too small to quote". The fit rating flags a long payback if it has one.

**Installer data the component receives**

- [x] Unknown or missing installer ID: friendly "this estimator isn't set up" message, no crash.
- [x] No logo, or the logo URL fails to load: show the installer's name as a text wordmark in the header.
- [x] Oversized, very wide or very tall logo: fit it in a fixed box (about 40 px high, 160 px wide) without stretching. A long installer name wraps to two lines, then truncates.
- [x] Config values are trusted: prices, thresholds and service areas are validated by the Spruce platform when the installer saves them, not by the component.

**Embedding and hosting**

- [x] Host site CSS leaks into the widget: Shadow DOM blocks it; iframe if Shadow DOM is not enough.
- [x] Switching the kWh / £ toggle with a value entered: convert the value using the installer's rates rather than clearing it.
- [x] Two widgets on one page: each instance keeps its own state.
- [x] JavaScript disabled or script blocked: a plain link to the hosted page as fallback content.
- [x] Link opened from Google Maps on a phone: the hosted page is mobile first and loads fast.
- [x] Missing or unknown `source` param: record the source as "direct".

**Pop-up (embed only)**

- [x] Host site has sticky headers or chat bubbles with high z-index: the pop-up renders into a portal on the page body with a very high z-index, above the host's elements.
- [x] Keyboard and screen reader users: focus moves into the pop-up, stays trapped there, Esc closes it, and focus returns to the launcher.
- [x] Host page scrolls behind the pop-up: lock page scroll while open, restore it on close.
- [x] Phone screens: the pop-up becomes a full-screen sheet with a clear close button.
- [ ] Browser back button while open: closes the pop-up rather than leaving the installer's site.
- [ ] Homeowner closes mid-way or after the quote form: inputs are kept for the visit; a sent quote shows its confirmation on reopen.
- [x] Installer wants to link straight to the open estimator: `#solar-estimate` in the URL opens the pop-up on load.

**Results and leads**

- [x] Homeowner submits contact details twice: debounce and show one confirmation.
- [x] Homeowner leaves before the call to action: nothing is captured (no tracking beyond the URL in the prototype).
- [x] Rounding: show whole pounds and whole years or half years, so false precision doesn't undermine trust.

* [x] Summer months where export credit exceeds the bill: the "after" bar shows the standing charge minus credit, and goes below zero labelled "credit" if needed, rather than hiding it.
* [x] Very small usage or 25% coverage: before and after bars are nearly equal; keep the chart and let the headline say the saving is small.
* [x] Payback never reached within 25 years: the cost line is never crossed, and the chart says "doesn't pay back within 25 years".
* [x] Narrow widths (under 360 px): 24 monthly bars are too tight, so group into 4 seasons or let the chart scroll sideways.

**Quote request form**

- [x] Invalid email or phone: inline errors on blur, not only on submit. Phone accepts 07..., +44 7..., landlines and spaces, then normalises to +44.
- [x] Postcode in the form: pre-filled with the postcode used for the estimate. If the homeowner edits it, both postcodes are sent and the difference is flagged to the installer; the estimate is not re-run.
- [x] Postcode in the form is outside the service area (even if the estimate's was inside): the same automatic check runs; the form still submits, flagged as out of area, and the confirmation says the installer will check if they can help.
- [x] Consent box unticked: submit stays disabled with a short reason.
- [x] Double click or slow network: the button disables and shows "Sending..." after the first click; one lead per submit.
- [x] Submit fails: keep everything typed, show "We couldn't send this, try again" with a retry, plus the installer's phone number as a fallback.
- [x] Homeowner changes estimate inputs after submitting: the sent snapshot does not change; a new submit sends a new lead. Future, not in the prototype: Spruce links leads with the same email (lowercased and trimmed) for the same installer into one homeowner record, so the installer sees each estimate newest first, with the latest one treated as current. The Lead already carries email and submittedAt, so no interface change is needed.
- [x] Homeowner abandons the form: nothing is stored or sent.
- [x] Browser autofill: fields use standard autocomplete attributes (name, email, tel, address-line1, postal-code).

## Scope for the 3-hour build

The focus is the SolarEstimator component itself, shown on a plain page. The embed launcher and pop-up are built only once the component is complete. The order means stopping at any point still leaves a working, explainable prototype.

| Order | Slice | Rough time | Cut if short on time? |
| --- | --- | --- | --- |
| 1 | Types, installers.json fixture, `hourlyGeneration`, `estimateSolar` and `rateFit`, with the core tests | 45 min | No |
| 2 | Input form and headline results on the hosted page, with loading, ready and error states | 45 min | No |
| 3 | Explanation: "why this size", assumptions and rates box, estimate disclaimer | 20 min | No |
| 4 | Before-and-after bill and payback bar charts in SVG | 25 min | Yes, keep one chart |
| 5 | "Refine" panel: shading and when the household uses electricity | 15 min | Yes |
| 6 | Quote request form, `api.submitLead` with a fixed estimate snapshot, source tracking, sending, sent and failed states | 30 min | Partly, keep the snapshot and source |
| — | Embed (launcher, pop-up, Web Component, iframe) | — | Not built; README and interview only |

**Testing priorities** (in order)

1. Hourly generation is zero at night and positive in daylight.
2. Generation is higher in summer than winter.
3. Roof direction and shading factors change generation.
4. A roof cap reduces panels, kW, generation, savings and everything downstream consistently.
5. Switching kWh and £ keeps the same underlying kWh.
6. The standing charge stays in the after-solar bill.
7. Export income is calculated separately from self-use savings.
8. Payback, the payback chart and net 25-year savings use the same midpoint cost.
9. Fit takes the worst rating and lists every reason.
10. Being out of the service area does not make the fit poor.

UI edge cases are tested only after the core maths passes.

**Written up in the README, not built:** the Web Component wrapper and Shadow DOM, iframe fallback, a real config API, real solar data, regional rate lookup from the postcode, lead storage, linking repeat leads from the same email into one homeowner record, and measuring roof size from satellite imagery. The assumptions, tradeoffs, simplifications and improvements section is written by Jia.

## Open questions for Jia

- [x] Market: decided, UK first (postcodes, £, Smart Export Guarantee).
- [x] Usage input: decided, a toggle between monthly kWh and monthly bill (£).
- [x] Roof size: decided, an optional input with broad m² bands and an exact-size option; it caps the panel count. Roof photo upload was dropped as a barrier to getting a quote. Bands confirmed.
- [x] Call to action: decided, "Get my exact quote" opens a quote request form.
- [x] Contact details: decided, the estimate is never gated; details are only asked in the quote request form.
- [x] Alternatives: decided, cut. The coverage slider already lets homeowners compare sizes.
- [x] Shareable estimate link: decided, README only; the lead already carries a snapshot of the estimate.
- [x] Embed: decided, not built. The launcher, pop-up, Web Component and iframe design stays in this PRD as README and interview material only.
- [x] Visual style: decided, Spruce design system colours only, with the installer shown by logo and name. A single accent colour override is a possible later extension.
