import type { Format } from "../domain/money";
import { outwardCode } from "../domain/postcode";
import type { Estimate, EstimateInput, InstallerConfig } from "../domain/types";
import { kw, paybackShort, paybackSentence } from "../lib/format";
import { BillChart, PaybackChart } from "./charts";

type Props = {
  config: InstallerConfig;
  input: EstimateInput;
  estimate: Estimate;
  format: Format;
  postcodeEntered: boolean;
  ctaLabel: string;
  onQuote: () => void;
  onAddPostcode: () => void;
};

const FIT_COPY = {
  good: null,
  borderline: "Solar may still work for you, an installer can check.",
  poor: "Solar may not pay off for this home. Here's why, so you can decide with the installer.",
};

const SOURCE_LABEL = { homeowner: "You", installer: "Installer", default: "Default" };

export function ResultsPanel({ config, input, estimate: e, format, postcodeEntered, ctaLabel, onQuote, onAddPostcode }: Props) {
  const { pricing } = config;
  const { money, moneyRough, num, rate } = format;
  const fitMessage = FIT_COPY[e.fit.rating];

  return (
    <section className="results" aria-live="polite" aria-label="Your estimate">
      <div className="results-head">
        <span className="sp-badge">Estimate only, not a quote</span>
        {e.fit.rating !== "good" && (
          <span className={`sp-badge ${e.fit.rating === "poor" ? "sp-badge--danger" : "sp-badge--warning"}`}>
            {e.fit.rating === "poor" ? "Poor fit" : "Borderline fit"}
          </span>
        )}
      </div>

      <div className="headline-tile">
        <span className="tile-label">Estimated savings per year</span>
        <span className="headline-value sp-num">{money(e.yearlySavings)}</span>
        <span className="tile-sub">
          {money(e.selfUseSavings)} from using your own power + {money(e.exportIncome)} export income
        </span>
      </div>

      {fitMessage && (
        <div className={`fit-note fit-note--${e.fit.rating}`}>
          <p>{fitMessage}</p>
          <ul>
            {e.fit.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="tiles">
        <Tile label="System size" value={kw(e.systemKw)} sub={`${e.panels} panels (${config.panel.wattage} W)`} />
        <Tile label="Generation" value={`${num(e.annualKwh)} kWh`} sub="produced per year" />
        <Tile label="Estimated installed cost" value={`${moneyRough(e.cost.low)} to ${moneyRough(e.cost.high)}`} sub="0% VAT on solar panels" />
        <Tile label="Payback period" value={paybackShort(e.payback)} sub={paybackSentence(e.payback)} />
        <Tile label="Net savings over 25 years" value={e.netSavings25y > 0 ? `About ${moneyRough(e.netSavings25y)}` : "None"} sub="after the install cost" />
        <Tile label="CO₂ avoided per year" value={`${e.co2TonnesPerYear.toFixed(1)} tonnes`} sub="based on UK grid average" />
      </div>

      <p className="why">
        <strong>Why this size: </strong>
        {e.whyThisSize}
      </p>

      {!postcodeEntered ? (
        <p className="note">
          <button type="button" className="sp-link link-btn" onClick={onAddPostcode}>
            Add your postcode
          </button>{" "}
          for local sunlight and to check {config.name} covers your area. Until then this uses UK-average sunlight.
        </p>
      ) : (
        !e.region.matched && <p className="note">We couldn't place your postcode, so this uses UK-average sunlight.</p>
      )}
      {postcodeEntered && e.serviceArea.covered && (
        <p className="note note--covered">
          {config.name} covers {outwardCode(input.postcode)}.
        </p>
      )}
      {postcodeEntered && e.region.matched && !e.serviceArea.covered && (
        <p className="note">{config.name} may not cover your area yet. You can still ask, and they'll let you know.</p>
      )}

      <BillChart estimate={e} format={format} />
      <PaybackChart estimate={e} format={format} />

      <div className="rates">
        <h3 className="heading-sm">Electricity rates used</h3>
        <dl className="sp-datalist">
          <div>
            <dt>Unit rate, what each kWh used at home saves</dt>
            <dd>{rate(pricing.unitRate)}/kWh</dd>
          </div>
          <div>
            <dt>Smart Export Guarantee, what each exported kWh earns</dt>
            <dd>{rate(pricing.exportRate)}/kWh</dd>
          </div>
          <div>
            <dt>Standing charge, stays on your bill whatever solar makes</dt>
            <dd>{rate(pricing.standingChargePerDay)}/day</dd>
          </div>
        </dl>
        <button type="button" className="sp-btn sp-btn--primary cta" onClick={onQuote}>
          {ctaLabel}
        </button>
        <p className="sp-help center">Your exact figures come with the quote, after a quick look at your roof.</p>
      </div>

      <details className="assumptions">
        <summary>Every number we used</summary>
        <dl className="sp-datalist">
          {e.assumptions.map((a) => (
            <div key={a.label}>
              <dt>
                {a.label} <span className={`source source--${a.source}`}>{SOURCE_LABEL[a.source]}</span>
              </dt>
              <dd>{a.value}</dd>
            </div>
          ))}
        </dl>
      </details>

      <p className="footnote">
        Estimate only, for planning. Assumes {num(e.region.yieldKwhPerKw)} kWh per kW a year for{" "}
        {e.region.matched ? e.region.name : "a UK average"}, a {rate(pricing.unitRate)} unit rate and {rate(pricing.exportRate)} export rate, prices
        rising {Math.round(pricing.yearlyPriceRise * 100)}% a year, {money(pricing.fixedInstallCost)} fixed plus {money(pricing.pricePerPanel)} per
        panel installed, and 0% VAT on solar panels
        {input.roofDirection === "not-sure" ? ", with an average roof direction since you weren't sure" : ""}
        {input.usageEntry === "bill" ? `, and ${num(input.monthlyKwh)} kWh a month worked out from your bill` : ""}.
      </p>
    </section>
  );
}

function Tile({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="tile">
      <span className="tile-label">{label}</span>
      <span className="tile-value sp-num">{value}</span>
      <span className="tile-sub">{sub}</span>
    </div>
  );
}
