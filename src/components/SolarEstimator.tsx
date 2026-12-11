import { useRef, useState } from "react";
import type { SpruceApi } from "../api/SpruceApi";
import type { InstallerConfig } from "../domain/types";
import { InputsPanel } from "./InputsPanel";
import { QuoteForm } from "./QuoteForm";
import { ResultsPanel } from "./ResultsPanel";
import { useEstimator } from "./useEstimator";

export type SolarEstimatorProps = {
  config: InstallerConfig;
  api: SpruceApi;
  source?: string;
  utm?: Record<string, string>;
};

/**
 * The whole homeowner experience. It gets config and api from outside, so the
 * same component runs on the hosted page, in a future embed pop-up, and in tests.
 */
export function SolarEstimator({ config, api, source = "direct", utm }: SolarEstimatorProps) {
  const state = useEstimator(config);
  const [view, setView] = useState<"estimate" | "quote">("estimate");
  const postcodeRef = useRef<HTMLInputElement>(null);
  const { input, estimate, form } = state;

  const ctaLabel = !estimate
    ? config.cta.label
    : form.postcode && estimate.region.matched && !estimate.serviceArea.covered
      ? "Ask if we cover your area"
      : estimate.fit.rating === "poor"
        ? "Ask if solar suits my home"
        : config.cta.label;

  return (
    <div className="estimator">
      <div className="panel panel--inputs">
        <h2 className="heading-lg">Your home</h2>
        <InputsPanel state={state} api={api} postcodeRef={postcodeRef} />
      </div>
      <div className="panel panel--results">
        {!input || !estimate ? (
          <EmptyState />
        ) : view === "quote" ? (
          <QuoteForm
            config={config}
            api={api}
            input={input}
            estimate={estimate}
            format={state.format}
            source={source}
            utm={utm}
            onBack={() => setView("estimate")}
          />
        ) : (
          <ResultsPanel
            config={config}
            input={input}
            estimate={estimate}
            format={state.format}
            postcodeEntered={form.postcode.trim() !== ""}
            ctaLabel={ctaLabel}
            onQuote={() => setView("quote")}
            onAddPostcode={() => focusField(postcodeRef.current)}
          />
        )}
      </div>
    </div>
  );
}

/** Brings a field into view and puts the cursor in it. */
function focusField(el: HTMLInputElement | null) {
  if (!el) return;
  el.scrollIntoView({ block: "center" });
  el.focus({ preventScroll: true });
}

function EmptyState() {
  return (
    <section className="results empty" aria-live="polite">
      <span className="sp-badge">Estimate only, not a quote</span>
      <h2 className="heading-lg">Your estimate appears here</h2>
      <p className="body-sm muted">
        Enter your monthly electricity use or bill to see your system size, cost, yearly savings and payback. No sign-up needed.
      </p>
    </section>
  );
}
