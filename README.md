### Assumptions

One of the biggest assumptions that I made was that this component I was building could be integrated into a company's website, but could also be used within Google Pages, where users, if they wanted to book an appointment, can. It would open up this solar panel estimator.

### Tradeoffs

A lot of the time, what I had to balance was making it easy for homeowners to input data that they might not be familiar with, for example the size of their roof or how much shading they have. So I'm giving them very broad and general estimates for this information, so that they don't feel like it's difficult to respond to these questions, while at the same time balancing these estimates so that we provide a meaningful estimate for the installer to have.

### Simplifications

One of the simplifications I had to make was making it very easy to detect service area. Right now, it's specific to the UK only, but as we expand the project, this would be a very complicated process, since we want to ensure that if a homeowner is not in a serviceable area for this company, we might not want to send that as a potential lead, because this would waste the installer's time.

Additionally, the calculation for the estimate is very rough and is not factoring all potential factors. It's important that there is a high level of accuracy for the estimate to the homeowner so that when the actual quote arrives it does not deviate too much from the estimate.

### What I'd improve with more time

Reducing the amount of information on this page to only the very essential information that homeowners care about to go from an estimate to getting an actual quote, and only providing the most important information to the installer as well, so that they're not bogged down with a bunch of information that they might not necessarily need to make a decision about whether this home is serviceable by their business.

I would like to improve the estimate calculation factoring in all potential inputs that would effect the estimate price.

On the Spruce platform, I would like installers to be able to quickly glance at leads and figure out which leads are worth investigating further. I want to precompute which leads have the highest ROI which can factor in time spent, cost, etc.

# Solar estimator prototype

A prototype tool an installer can put in front of homeowners: enter your monthly electricity use, postcode and roof direction, and get an instant estimate of solar system size, installed cost, yearly savings and payback. The installer then uses that estimate in the sales conversation.

Built with React, TypeScript and Vite. No backend: installer config comes from a local JSON file and quote requests are logged to the console.

## Running it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests for the calculation engine (Vitest)
npm run build      # type-check and production build
```

Demo URLs (the home page links to all of them):

| URL                         | What it shows                                                                      |
| --------------------------- | ---------------------------------------------------------------------------------- |
| `/acme-solar?source=google` | Hosted page for an installer with a logo, as linked from a Google Business Profile |
| `/highland-sun`             | An installer with no logo (name shown as a wordmark) and a Scottish service area   |
| `/acme-solar?simulate=fail` | Quote submission fails, to show the error and retry state                          |
| `/not-a-real-installer`     | Unknown installer: friendly error instead of a broken page                         |

Submitted quote requests appear in the browser console as `[SpruceApi] POST /leads`.

## How it's put together

```
src/
  domain/              Pure calculation engine: no React, no clock, no network
    types.ts           InstallerConfig, EstimateInput, Estimate, Fit, Lead
    generation.ts      hourlyGeneration stub (varies by hour, season, latitude)
    estimate.ts        estimateSolar: sizing, bills, savings, payback, assumptions
    fit.ts             rateFit: good / borderline / poor, with reasons
    postcode.ts        UK postcode format check and service-area matching
    regions.ts         Postcode area -> representative latitude
    usage.ts           Monthly bill <-> kWh conversion
    defaults.ts        Placeholder stub values (roof factors, self-use shares...)
  api/
    SpruceApi.ts       The only interface to the outside world
    localApi.ts        Prototype implementation backed by data/installers.json
  components/
    SolarEstimator.tsx The core component: { config, api, source }
    useEstimator.ts    Form state, validation and the live estimate
    InputsPanel.tsx    Left panel, including the Refine section
    ResultsPanel.tsx   Tiles, fit message, rates box, assumptions
    charts.tsx         Hand-drawn SVG bar charts (no chart library)
    QuoteForm.tsx      Quote request with a frozen estimate snapshot
  HostedPage.tsx       Entry point for /:slug: loads config, reads ?source= and utm_*
  styles/              Spruce-style design system tokens and components, plus app layout
```

### Layers

1. **Domain** (`src/domain`). Every number on screen comes from `estimateSolar(input, config)`, a pure, deterministic function. `hourlyGeneration` is the only source of generation figures; `estimateSolar` sums it over a representative year, so a change such as a roof-size cap flows through to every downstream figure. A real solar model could replace `generation.ts` without touching the UI.
2. **API** (`src/api`). `SpruceApi` has two methods, `getInstaller(idOrSlug)` and `submitLead(lead)`, standing in for `GET /installers/:id` and `POST /leads`. Swapping the local version for real endpoints changes one file.
3. **UI** (`src/components`). `SolarEstimator` receives its config and api as props, so the same component can run on the hosted page, inside a future embed, or in tests with fake data. The UI only formats values the estimate already contains.

### Calculation order

`estimateSolar` follows one sequence so that every figure agrees:

1. Usage: monthly kWh (if a bill was entered: `(bill − monthly standing charge) ÷ unit rate`), spread evenly across the year.
2. Target generation = yearly use × coverage.
3. Panels = round up (target ÷ (panel kW × regional yield × roof direction factor)).
4. Apply the roof-size cap, if a size was given.
5. System kW = panels × panel kW.
6. Monthly generation from the hourly stub for the final system, including shading.
7. Self-use and export: a share of generation (from the usage profile) is used at home, capped at that month's use; the rest is exported.
8. Bills per month: before, and net cost after solar (keeps the standing charge, can go below zero as a credit).
9. Cost = fixed install cost + panels × price per panel, shown ±10%. The midpoint drives payback.
10. 25 years of savings with yearly price rises and 0.5% panel degradation; payback is the first year cumulative savings pass the midpoint cost.
11. CO₂ avoided = generation × grid carbon factor.

The fit rating (`rateFit`) collects every reason that applies and keeps the worst. Whether the installer covers the postcode is tracked separately in `serviceArea`, so an out-of-area home is never labelled a poor fit; it only changes the button text.

### Tests

`npm test` runs the engine tests in `src/domain/*.test.ts` and `src/lib/contact.test.ts`. They cover, in priority order: no generation at night, more in summer than winter, roof direction and shading factors, a roof cap reducing everything downstream consistently, kWh/£ switching keeping the same underlying kWh, the standing charge staying on the after-solar bill, export income calculated separately from self-use savings, payback and net savings using the same midpoint cost, fit taking the worst rating with every reason, and service area not affecting fit.
