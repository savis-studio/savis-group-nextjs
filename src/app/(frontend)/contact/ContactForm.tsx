"use client";

import { useActionState, useEffect, useRef } from "react";
import { Turnstile } from "@/components/forms/Turnstile";
import { Alert, Button, TextField } from "@/components/ui";
import { INQUIRY_SERVICES, INQUIRY_TIMELINES, INQUIRY_TOPICS } from "@/lib/contact-options";
import { submitInquiry, type ContactState } from "./actions";

const INTERESTS = [
  "Digital Identity & Trust",
  "Cybersecurity & Quantum-Safe Infrastructure",
  "Digital Government & Smart Infrastructure",
  "Open Finance & Secure Digital Transactions",
  "AI, Data & Digital Platforms",
  "Services",
  "Partnership",
  "Careers",
  "Media",
];
/** Field names in the order of the form, for the error summary. */
const FIELD_LABELS = { topic: "What do you need?", name: "Full name", email: "Work email", message: "How can we help?" } as const;
const opts = (xs: readonly string[]) => xs.map((x) => ({ value: x, label: x }));

/** A group of pill buttons backed by real radio buttons or checkboxes, so it works with the keyboard and without JavaScript. */
function Chips({ legend, name, items, type, defaultValue, error }: {
  legend: string;
  name: string;
  items: readonly string[];
  type: "radio" | "checkbox";
  /** The ticked value (radio) or values (checkbox). */
  defaultValue?: string | readonly string[];
  error?: string;
}) {
  const picked = (it: string) => (typeof defaultValue === "string" ? it === defaultValue : !!defaultValue?.includes(it));
  return (
    <fieldset className="sv-chips" aria-describedby={error ? `${name}-err` : undefined}>
      <legend>{legend}{type === "radio" && <span className="sv-chips__req" aria-hidden="true"> *</span>}</legend>
      <div className="sv-chips__row">
        {items.map((it, i) => (
          <label key={it} className="sv-pick">
            <input id={i === 0 ? `contact-${name}` : undefined} type={type} name={name} value={it} defaultChecked={picked(it)} required={type === "radio" ? true : undefined} />
            <span>{it}</span>
          </label>
        ))}
      </div>
      {error && <p id={`${name}-err`} className="sv-chips__err" role="alert">{error}</p>}
    </fieldset>
  );
}

/** `turnstileSiteKey` is set only when Turnstile is on (see src/lib/turnstile.ts). */
export function ContactForm({ defaultTopic, turnstileSiteKey }: { defaultTopic?: string; turnstileSiteKey?: string }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(submitInquiry, { status: "idle" });
  const e = state.errors ?? {};
  // After an error the form shows what the visitor sent, so nothing typed is lost.
  const v = state.values;
  const isTopic = (x?: string) => (INQUIRY_TOPICS as readonly string[]).includes(x ?? "");
  const topic = isTopic(v?.topic) ? v?.topic : isTopic(defaultTopic) ? defaultTopic : INQUIRY_TOPICS[0];

  // After a failed submit, move focus to the summary at the top so the visitor hears and sees what went wrong.
  const summary = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.status === "error") summary.current?.focus();
  }, [state]);
  const fieldErrors = (Object.keys(FIELD_LABELS) as Array<keyof typeof FIELD_LABELS>).filter((k) => e[k]);

  if (state.status === "ok") {
    return (
      <Alert tone="success" title="Thank you, your message is on its way">
        A solution expert for your region and topic will reply by email.
      </Alert>
    );
  }

  return (
    <form action={action} noValidate className="sv-form sv-card" style={{ display: "grid", gap: 16 }}>
      {state.status === "error" && (
        <div ref={summary} tabIndex={-1} style={{ outline: "none" }}>
          {state.message ? (
            <Alert tone="error" title="Message not sent">{state.message}</Alert>
          ) : fieldErrors.length > 0 && (
            <Alert tone="error" title="Please check the form">
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {fieldErrors.map((k) => <li key={k}><a href={`#contact-${k}`}>{FIELD_LABELS[k]}</a>: {e[k]}</li>)}
              </ul>
            </Alert>
          )}
        </div>
      )}
      <input type="hidden" name="sourcePath" value="/contact" />
      {/* Honeypot: hidden from people and assistive tech. */}
      <div aria-hidden="true" style={{ position: "absolute", left: -9999, width: 1, height: 1, overflow: "hidden" }}>
        <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <Chips legend="What do you need?" name="topic" items={INQUIRY_TOPICS} type="radio" defaultValue={topic} error={e.topic} />
      <Chips legend="Services you may need" name="services" items={INQUIRY_SERVICES} type="checkbox" defaultValue={v?.services} />
      <div style={{ maxWidth: 240 }}>
        {/* The key makes a list show the visitor's choice again after an error. */}
        <TextField key={`timeline-${v?.timeline}`} as="select" name="timeline" label="Timeline" options={opts(INQUIRY_TIMELINES)} placeholder="Choose…" defaultValue={v?.timeline || undefined} />
      </div>
      {/* maxLength matches what submitInquiry keeps (text(..., max) in actions.ts), so nothing is cut silently. */}
      <div className="sv-row2">
        <TextField name="name" label="Full name" required id="contact-name" maxLength={120} autoComplete="name" error={e.name} defaultValue={v?.name} />
        <TextField name="organization" label="Organization" maxLength={160} autoComplete="organization" defaultValue={v?.organization} />
      </div>
      <div className="sv-row2">
        <TextField name="email" type="email" label="Work email" required id="contact-email" maxLength={200} autoComplete="email" error={e.email} defaultValue={v?.email} />
        <TextField name="country" label="Country" maxLength={80} autoComplete="country-name" defaultValue={v?.country} />
      </div>
      <TextField name="phone" type="tel" label="Phone" maxLength={40} autoComplete="tel" defaultValue={v?.phone} />
      <TextField key={`pillar-${v?.pillar}`} as="select" name="pillar" label="Interested in" options={opts(INTERESTS)} defaultValue={v?.pillar && INTERESTS.includes(v.pillar) ? v.pillar : INTERESTS[0]} />
      <TextField as="textarea" name="message" label="How can we help?" id="contact-message" rows={5} maxLength={4000} required error={e.message} defaultValue={v?.message} />
      {turnstileSiteKey && <Turnstile siteKey={turnstileSiteKey} action="contact" resetKey={state} />}
      <div><Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send message"}</Button></div>
      <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>
        By sending this form you agree that SAVIS Group processes your details to answer your request, as described in our <a href="/privacy">Privacy Policy</a>.
      </p>
    </form>
  );
}
