import { useId, useRef, useState } from "react";
import type { SpruceApi } from "../api/SpruceApi";
import { isInServiceArea, isUkPostcode, normalisePostcode } from "../domain/postcode";
import type { Format } from "../domain/money";
import type { Estimate, EstimateInput, InstallerConfig, Lead } from "../domain/types";
import { isEmail, normaliseUkPhone } from "../lib/contact";
import { kw, paybackShort } from "../lib/format";

export type SubmitState = "idle" | "sending" | "sent" | "failed";

type Props = {
  config: InstallerConfig;
  api: SpruceApi;
  input: EstimateInput;
  estimate: Estimate;
  format: Format;
  source: string;
  utm?: Record<string, string>;
  onBack: () => void;
};

type Fields = { name: string; email: string; phone: string; line1: string; postcode: string; notes: string };
type FieldName = keyof Fields;

function validateField(name: FieldName, value: string): string | undefined {
  switch (name) {
    case "name":
      return value.trim() ? undefined : "Enter your name.";
    case "email":
      return isEmail(value) ? undefined : "Enter an email like name@example.com.";
    case "phone":
      return normaliseUkPhone(value) ? undefined : "Enter a UK mobile or landline, like 07700 900123.";
    case "line1":
      return value.trim() ? undefined : "Enter the first line of your address.";
    case "postcode":
      return isUkPostcode(value) ? undefined : "Enter a full UK postcode.";
    default:
      return undefined;
  }
}

export function QuoteForm({ config, api, input, estimate, format, source, utm, onBack }: Props) {
  const id = useId();
  const [fields, setFields] = useState<Fields>({ name: "", email: "", phone: "", line1: "", postcode: input.postcode, notes: "" });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [consent, setConsent] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [state, setState] = useState<SubmitState>("idle");
  const inFlight = useRef(false); // guards double clicks before React re-renders

  const set = (name: FieldName) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFields((f) => ({ ...f, [name]: e.target.value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: validateField(name, e.target.value) }));
  };
  const blur = (name: FieldName) => () => setErrors((er) => ({ ...er, [name]: validateField(name, fields[name]) }));

  const formPostcode = isUkPostcode(fields.postcode) ? normalisePostcode(fields.postcode) : fields.postcode;
  const outOfArea = isUkPostcode(fields.postcode) && !isInServiceArea(fields.postcode, config);

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (inFlight.current || !consent) return;
    const all = (Object.keys(fields) as FieldName[]).reduce<Partial<Record<FieldName, string>>>(
      (acc, k) => ({ ...acc, [k]: validateField(k, fields[k]) }),
      {},
    );
    setErrors(all);
    if (Object.values(all).some(Boolean)) return;

    const now = new Date().toISOString();
    const lead: Lead = {
      installerId: config.id,
      contact: { name: fields.name.trim(), email: fields.email.trim().toLowerCase(), phone: normaliseUkPhone(fields.phone)! },
      address: {
        line1: fields.line1.trim(),
        postcode: formPostcode,
        differsFromEstimate: formPostcode !== input.postcode,
        outOfArea,
      },
      notes: fields.notes.trim() || undefined,
      consent: { contact: true, marketing, at: now },
      estimate: structuredClone({ input, result: estimate }), // frozen snapshot of what they saw
      source,
      utm,
      pageUrl: window.location.href,
      submittedAt: now,
    };

    inFlight.current = true;
    setState("sending");
    try {
      await api.submitLead(lead);
      setState("sent");
    } catch {
      setState("failed");
    } finally {
      inFlight.current = false;
    }
  }

  const summary = (
    <div className="quote-summary">
      <span>{kw(estimate.systemKw)} system</span>
      <span>{format.money(estimate.yearlySavings)} a year</span>
      <span>Payback {paybackShort(estimate.payback).toLowerCase()}</span>
    </div>
  );

  if (state === "sent") {
    return (
      <section className="results quote" aria-live="polite">
        {summary}
        <h2 className="heading-lg">Thanks, your request is with {config.name}</h2>
        <p className="body-sm">
          {config.name} will be in touch {config.cta.responseTime} to arrange a quick look at your roof and an exact quote.
          {outOfArea && ` Your postcode may be outside their usual area, so they'll first check whether they can help.`}
        </p>
        <button type="button" className="sp-btn sp-btn--secondary" onClick={onBack}>
          Back to my estimate
        </button>
      </section>
    );
  }

  const field = (name: FieldName, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className={`sp-field${errors[name] ? " sp-field--error" : ""}`}>
      <label className="sp-label" htmlFor={`${id}-${name}`}>
        {label}
      </label>
      <input
        id={`${id}-${name}`}
        className="sp-input"
        value={fields[name]}
        onChange={set(name)}
        onBlur={blur(name)}
        aria-invalid={!!errors[name]}
        aria-describedby={errors[name] ? `${id}-${name}-err` : undefined}
        required
        {...props}
      />
      {errors[name] && (
        <span className="sp-help" id={`${id}-${name}-err`}>
          {errors[name]}
        </span>
      )}
    </div>
  );

  return (
    <section className="results quote" aria-label="Request your exact quote">
      <button type="button" className="link-button back" onClick={onBack}>
        ← Back to my estimate
      </button>
      {summary}
      <h2 className="heading-lg">Get your exact quote from {config.name}</h2>
      <p className="sp-help">They'll receive these details with the estimate you've just seen.</p>

      <form className="quote-form" onSubmit={submit} noValidate>
        {field("name", "Full name", { autoComplete: "name" })}
        {field("email", "Email", { type: "email", autoComplete: "email" })}
        {field("phone", "Phone", { type: "tel", autoComplete: "tel" })}
        {field("line1", "First line of address", { autoComplete: "address-line1" })}
        {field("postcode", "Postcode", { autoComplete: "postal-code" })}
        {formPostcode !== input.postcode && isUkPostcode(fields.postcode) && input.postcode && (
          <p className="sp-help">This differs from the postcode in your estimate; we'll let {config.name} know.</p>
        )}
        {outOfArea && <p className="sp-help">This may be outside {config.name}'s usual area. You can still send it and they'll check.</p>}

        <div className="sp-field">
          <label className="sp-label" htmlFor={`${id}-notes`}>
            Anything else? <span className="optional">Optional</span>
          </label>
          <textarea
            id={`${id}-notes`}
            className="sp-input textarea"
            rows={3}
            placeholder="Roof type, timing, questions..."
            value={fields.notes}
            onChange={set("notes")}
          />
        </div>

        <label className="check">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>
            I agree to {config.name} contacting me about this quote. See their{" "}
            <a className="sp-link" href={config.contact.privacyPolicyUrl} target="_blank" rel="noreferrer">
              privacy policy
            </a>
            .
          </span>
        </label>
        <label className="check">
          <input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
          <span>Send me occasional news and offers from {config.name}. Optional.</span>
        </label>

        {state === "failed" && (
          <div className="fit-note fit-note--poor" role="alert">
            <p>
              We couldn't send this, try again. Or call {config.name} on <a href={`tel:${config.contact.phone.replace(/\s/g, "")}`}>{config.contact.phone}</a>.
            </p>
          </div>
        )}

        <button type="submit" className="sp-btn sp-btn--primary cta" disabled={!consent || state === "sending"}>
          {state === "sending" ? "Sending..." : state === "failed" ? "Try again" : "Send my quote request"}
        </button>
        {!consent && <p className="sp-help center">Tick the box above so {config.name} can contact you.</p>}
      </form>
    </section>
  );
}
