"use client";

import { useState, type FormEvent } from "react";
import { ArrowIcon } from "./icons";

export function NewsletterForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState("sending");
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const res = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    }).catch(() => null);
    const json = res ? await res.json().catch(() => ({})) : {};
    if (res?.ok) {
      setState("done");
      setMessage("You're subscribed. Thank you!");
      form.reset();
    } else {
      setState("error");
      setMessage(json.error || "Something went wrong. Please try again.");
    }
  }

  return (
    <form className="newsletter-form" onSubmit={onSubmit}>
      <label className="sr-only" htmlFor="newsletter-email">Email address</label>
      <input id="newsletter-email" name="email" type="email" required placeholder="Your email address" autoComplete="email" />
      <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <button type="submit" className="button button-light" disabled={state === "sending"}>
        Subscribe <ArrowIcon />
      </button>
      {message && (
        <p className={`newsletter-msg ${state}`} role="status">
          {message}
        </p>
      )}
    </form>
  );
}
