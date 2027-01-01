"use client";

// The site's working message form (data-shipsite-contact): validation runs
// through the platform's contact-message capability runner, delivery goes to
// the Worker's POST /api/_site/contact, and the status line under the send
// button names exactly what happened.
import { useState } from "react";
import type { FormEvent } from "react";
import { capabilityById, capabilityRunners } from "@/lib/capabilities";
import { Field } from "@/components/Layout";
import type { UiStrings } from "@/lib/ui-strings";

type ContactState = "idle" | "working" | "success" | "error";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContactForm({ t }: { t: UiStrings }) {
  const [state, setState] = useState<ContactState>("idle");
  const [status, setStatus] = useState("");
  const working = state === "working";
  const maxBytes = capabilityById("contact-message")?.limits?.maxInputBytes ?? 20000;

  function focusField(id: string) {
    const field = document.getElementById(id);
    if (field instanceof HTMLElement) field.focus();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!EMAIL_PATTERN.test(email)) {
      setState("error");
      setStatus(t.contactFixEmail);
      focusField("ab-contact-email");
      return;
    }
    if (message.length < 10) {
      setState("error");
      setStatus(t.contactFixMessage);
      focusField("ab-contact-message");
      return;
    }
    if (new TextEncoder().encode(message).length > maxBytes) {
      setState("error");
      setStatus(t.contactTooLong);
      focusField("ab-contact-message");
      return;
    }

    setState("working");
    setStatus(t.contactSending);
    try {
      // The capability's client-side pass: it fails on an empty message and
      // runs the contract's pipeline, so the surface and the contract agree.
      const run = await capabilityRunners["contact-message"](
        { email, message },
        { params: { pipeline: ["count"], sourceInput: "message" } },
      );
      if (run.status === "empty") {
        setState("error");
        setStatus(t.contactFixMessage);
        focusField("ab-contact-message");
        return;
      }
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, message }),
      });
      if (response.ok) {
        setState("success");
        setStatus(t.contactSent);
        form.reset();
      } else if (response.status === 429) {
        setState("error");
        setStatus(t.contactRateLimited);
      } else {
        setState("error");
        setStatus(t.contactFailed);
      }
    } catch {
      setState("error");
      setStatus(t.contactFailed);
    }
  }

  return (
    <form
      data-shipsite-contact
      data-capability="contact-message"
      data-operation="text-transform"
      data-state={state}
      className="ab-form"
      onSubmit={onSubmit}
    >
      <Field label={t.contactEmail} htmlFor="ab-contact-email">
        <input
          id="ab-contact-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className="ab-input"
        />
      </Field>
      <Field label={t.contactMessage} htmlFor="ab-contact-message">
        <textarea id="ab-contact-message" name="message" rows={6} required minLength={10} className="ab-input" />
      </Field>
      <div className="ab-form-send">
        <button type="submit" className="ss-primary" disabled={working}>
          {working ? (
            <>
              <span className="ab-spinner" aria-hidden="true" />
              {t.contactSending}
            </>
          ) : (
            t.contactSend
          )}
        </button>
        <p className="ab-status" data-shipsite-status data-state={state} role="status" aria-live="polite">
          {status}
        </p>
      </div>
    </form>
  );
}
