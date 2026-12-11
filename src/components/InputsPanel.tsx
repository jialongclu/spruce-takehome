import { useId, useState, type RefObject } from "react";
import type { SpruceApi } from "../api/SpruceApi";
import { TYPICAL_MONTHLY_KWH } from "../domain/defaults";
import type { RoofDirection, RoofSizeBand, Shading, UsageProfile } from "../domain/types";
import { useCurrentPostcode } from "./useCurrentPostcode";
import type { useEstimator } from "./useEstimator";

type Props = { state: ReturnType<typeof useEstimator>; api: SpruceApi; postcodeRef?: RefObject<HTMLInputElement | null> };

const DIRECTIONS: { value: RoofDirection; label: string }[] = [
  { value: "south", label: "South" },
  { value: "east-west", label: "East or west" },
  { value: "flat", label: "Flat" },
  { value: "not-sure", label: "Not sure" },
];

const ROOF_BANDS: { value: RoofSizeBand; label: string; meta: string }[] = [
  { value: "small", label: "Small", meta: "Under 20 m², e.g. terrace" },
  { value: "medium", label: "Medium", meta: "20 to 35 m², e.g. semi" },
  { value: "large", label: "Large", meta: "35 to 50 m², e.g. detached" },
  { value: "very-large", label: "Very large", meta: "Over 50 m²" },
  { value: "not-sure", label: "Not sure", meta: "We won't limit the size" },
];

const SHADING: { value: Shading; label: string }[] = [
  { value: "none", label: "None" },
  { value: "some", label: "Some" },
  { value: "heavy", label: "Heavy" },
];

const PROFILES: { value: UsageProfile; label: string }[] = [
  { value: "daytime", label: "Mostly daytime" },
  { value: "even", label: "Even" },
  { value: "evening", label: "Mostly evenings" },
];

export function InputsPanel({ state, api, postcodeRef }: Props) {
  const { form, update, setUsageText, setUsageUnit, validation, format } = state;
  const ids = { usage: useId(), postcode: useId(), coverage: useId(), exact: useId() };
  const [exactRoof, setExactRoof] = useState(false);
  const location = useCurrentPostcode(api, (postcode) => update({ postcode }));
  const roofBand = form.roofSize && "band" in form.roofSize ? form.roofSize.band : "not-sure";

  return (
    <form className="inputs" onSubmit={(e) => e.preventDefault()} aria-label="Your home">
      <div className="field-group">
        <span className="sp-label" id={`${ids.usage}-toggle`}>
          I know my...
        </span>
        <div className="sp-segmented" role="group" aria-labelledby={`${ids.usage}-toggle`}>
          <button type="button" aria-pressed={form.usageUnit === "kwh"} onClick={() => setUsageUnit("kwh")}>
            Monthly kWh
          </button>
          <button type="button" aria-pressed={form.usageUnit === "bill"} onClick={() => setUsageUnit("bill")}>
            Monthly bill ({format.symbol})
          </button>
        </div>
      </div>

      <div className={`sp-field${validation.usageError ? " sp-field--error" : ""}`}>
        <label className="sp-label" htmlFor={ids.usage}>
          Average monthly {form.usageUnit === "kwh" ? "electricity use" : "electricity bill"}
        </label>
        <div className="unit-input">
          {form.usageUnit === "bill" && <span className="unit unit--before">{format.symbol}</span>}
          <input
            id={ids.usage}
            className="sp-input"
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            placeholder={form.usageUnit === "kwh" ? String(TYPICAL_MONTHLY_KWH) : "85"}
            value={form.usageText}
            onChange={(e) => setUsageText(e.target.value)}
            aria-invalid={!!validation.usageError}
            aria-describedby={`${ids.usage}-help`}
          />
          {form.usageUnit === "kwh" && <span className="unit">kWh</span>}
        </div>
        <span className="sp-help" id={`${ids.usage}-help`} role={validation.usageError ? "alert" : undefined}>
          {validation.usageError ??
            validation.usageHint ??
            (form.usageUnit === "kwh"
              ? `A typical UK home uses about ${TYPICAL_MONTHLY_KWH} kWh a month.`
              : "Your whole electricity bill, including the standing charge.")}
        </span>
      </div>

      <div className={`sp-field${validation.postcodeError ? " sp-field--error" : ""}`}>
        <label className="sp-label" htmlFor={ids.postcode}>
          Postcode, for local sunlight and to check we cover you
        </label>
        <div className="postcode-row">
          <input
            id={ids.postcode}
            ref={postcodeRef}
            className="sp-input"
            autoComplete="postal-code"
            placeholder="BS1 4DJ"
            value={form.postcode}
            onChange={(e) => {
              location.reset();
              update({ postcode: e.target.value });
            }}
            aria-invalid={!!validation.postcodeError}
            aria-describedby={`${ids.postcode}-help`}
          />
          {location.supported && (
            <button
              type="button"
              className="sp-btn sp-btn--secondary locate-btn"
              onClick={location.locate}
              aria-disabled={location.status === "locating"}
            >
              <LocateIcon />
              {location.status === "locating" ? "Finding you..." : "Use my location"}
            </button>
          )}
        </div>
        <span className="sp-help" id={`${ids.postcode}-help`} role={location.error ? "alert" : undefined}>
          {location.error ??
            validation.postcodeError ??
            (location.status === "found" ? "Check this is your home's postcode, not just where you are now." : "UK postcodes only for now.")}
        </span>
      </div>

      <fieldset className="field-group">
        <legend className="sp-label">Which way does your best roof face?</legend>
        <div className="choice-row">
          {DIRECTIONS.map((d) => (
            <button
              key={d.value}
              type="button"
              className="choice"
              aria-pressed={form.roofDirection === d.value}
              onClick={() => update({ roofDirection: d.value })}
            >
              {d.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="field-group">
        <legend className="sp-label">
          How big is that roof? <span className="optional">Optional</span>
        </legend>
        {exactRoof ? (
          <div className="sp-field">
            <label className="sp-help" htmlFor={ids.exact}>
              Roof area in m²
            </label>
            <div className="unit-input">
              <input
                id={ids.exact}
                className="sp-input"
                type="number"
                inputMode="decimal"
                min={1}
                value={form.roofSize && "m2" in form.roofSize ? form.roofSize.m2 : ""}
                onChange={(e) => {
                  const m2 = Number(e.target.value);
                  update({ roofSize: e.target.value && m2 > 0 ? { m2 } : undefined });
                }}
              />
              <span className="unit">m²</span>
            </div>
          </div>
        ) : (
          <div className="sp-options roof-options">
            {ROOF_BANDS.map((b) => (
              <label className="sp-option" key={b.value}>
                <input
                  type="radio"
                  name="roof-size"
                  value={b.value}
                  checked={roofBand === b.value}
                  onChange={() => update({ roofSize: { band: b.value } })}
                />
                <span className="sp-option__title">{b.label}</span>
                <span className="sp-option__meta">{b.meta}</span>
              </label>
            ))}
          </div>
        )}
        <button
          type="button"
          className="link-button"
          onClick={() => {
            setExactRoof(!exactRoof);
            update({ roofSize: undefined });
          }}
        >
          {exactRoof ? "Choose a size band instead" : "Enter exact size instead"}
        </button>
      </fieldset>

      <div className="sp-field">
        <label className="sp-label" htmlFor={ids.coverage}>
          How much of your power should solar cover? <output className="sp-num">{Math.round(form.coverage * 100)}%</output>
        </label>
        <input
          id={ids.coverage}
          className="slider"
          type="range"
          min={25}
          max={100}
          step={5}
          value={Math.round(form.coverage * 100)}
          onChange={(e) => update({ coverage: Number(e.target.value) / 100 })}
        />
        <span className="sp-help">Lower means fewer panels and a smaller upfront cost.</span>
      </div>

      <details className="refine">
        <summary>Refine your estimate</summary>
        <fieldset className="field-group">
          <legend className="sp-label">Is the roof shaded by trees or buildings?</legend>
          <div className="choice-row">
            {SHADING.map((s) => (
              <button
                key={s.value}
                type="button"
                className="choice"
                aria-pressed={form.shading === s.value}
                onClick={() => update({ shading: s.value, refined: { ...form.refined, shading: true } })}
              >
                {s.label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="field-group">
          <legend className="sp-label">When do you use most electricity?</legend>
          <div className="choice-row">
            {PROFILES.map((p) => (
              <button
                key={p.value}
                type="button"
                className="choice"
                aria-pressed={form.usageProfile === p.value}
                onClick={() => update({ usageProfile: p.value, refined: { ...form.refined, usageProfile: true } })}
              >
                {p.label}
              </button>
            ))}
          </div>
          <span className="sp-help">Using power while the sun is up saves more than exporting it.</span>
        </fieldset>
      </details>
    </form>
  );
}

/** Thin line crosshair, 1.5px stroke, per the design system's icon style. */
function LocateIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="7" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
    </svg>
  );
}
