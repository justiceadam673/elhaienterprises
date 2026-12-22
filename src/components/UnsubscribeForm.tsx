"use client";

import { useState, type FormEvent } from "react";
import { ArrowIcon } from "./icons";

export function UnsubscribeForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    setState("sending");
    setError("");
    const res = await fetch("/api/newsletter", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    }).catch(() => null);
    if (res?.ok) return setState("done");
    const json = res ? await res.json().catch(() => ({})) : {};
    setError(json.error || "Something went wrong. Please try again.");
    setState("idle");
  }

  if (state === "done") return <p role="status">Done. That address is no longer on our newsletter list.</p>;
  return (
    <form className="quote-form is-compact" onSubmit={onSubmit}>
      <div className="form-fields">
        <label className="field-wide">
          Email address <span>*</span>
          <input name="email" type="email" required defaultValue={defaultEmail} autoComplete="email" />
        </label>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="button button-primary form-submit" disabled={state === "sending"}>
        {state === "sending" ? "Removing…" : "Unsubscribe"} <ArrowIcon />
      </button>
    </form>
  );
}
