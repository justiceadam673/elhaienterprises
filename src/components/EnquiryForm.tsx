"use client";

import { useState, type FormEvent } from "react";
import { CUSTOMER_TYPES, NIGERIAN_STATES } from "@/lib/nigeria";
import { prepareUploads } from "@/lib/prepare-uploads";
import { whatsappLink } from "@/lib/site";
import { trackEvent } from "./ConsentAndAnalytics";
import { ArrowIcon, CheckIcon, WhatsAppIcon } from "./icons";

type Kind = "quote" | "contact" | "dealer" | "consultation" | "calculator";

interface Props {
  type: Kind;
  whatsapp?: string;
  brand?: string;
  defaults?: Partial<Record<string, string>>;
  title?: string;
  submitLabel?: string;
  compact?: boolean;
}

const PARTNER_TYPES = ["Solar installer / technician", "Electrical dealer", "Distributor / partner"] as const;

export function EnquiryForm({ type, whatsapp = "", brand = "Elhai Enterprise", defaults = {}, title, submitLabel, compact }: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [summary, setSummary] = useState("");
  const [startedAt] = useState(() => Date.now());

  const show = {
    email: true,
    location: type !== "contact",
    customerType: type === "quote" || type === "dealer" || type === "calculator",
    business: type === "dealer",
    product: type === "quote" || type === "calculator",
    quantity: type === "quote",
    attachment: type === "quote",
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("type", type);
    fd.set("source", window.location.pathname + window.location.search);
    fd.set("elapsed", String(Date.now() - startedAt));
    setStatus("sending");
    setErrors({});
    const tooLarge = await prepareUploads(fd);
    if (tooLarge) {
      setErrors({ attachment: tooLarge });
      setStatus("error");
      return;
    }
    try {
      const res = await fetch("/api/enquiries", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(json.fields || { form: json.error || "Something went wrong. Please try again." });
        setStatus("error");
        return;
      }
      const lines = [
        `Hello ${brand}, I just sent a ${type === "dealer" ? "partnership application" : "request"} on your website (ref #${json.id}).`,
        `Name: ${fd.get("name")}`,
        fd.get("state") ? `Location: ${[fd.get("city"), fd.get("state")].filter(Boolean).join(", ")}` : "",
        fd.get("productInterest") ? `Need: ${fd.get("productInterest")}` : "",
      ].filter(Boolean);
      setSummary(lines.join("\n"));
      setStatus("done");
      trackEvent("generate_lead", { form: type });
      form.reset();
    } catch {
      setErrors({ form: "We couldn't reach the server. Check your connection and try again." });
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="form-success" role="status">
        <span className="form-success-icon">
          <CheckIcon size={26} />
        </span>
        <h3>Thank you, we&apos;ve got it.</h3>
        <p>Our sales team will contact you by phone or WhatsApp, usually within one working day.</p>
        {whatsapp && (
          <a
            className="button button-whatsapp"
            href={whatsappLink(whatsapp, summary)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("whatsapp_click", { location: `${type}-form-success` })}
          >
            <WhatsAppIcon size={20} /> Continue on WhatsApp for a faster reply
          </a>
        )}
        <button type="button" className="text-link" onClick={() => setStatus("idle")}>
          Send another request
        </button>
      </div>
    );
  }

  const err = (k: string) =>
    errors[k] ? (
      <span className="field-error" id={`${type}-${k}-error`}>
        {errors[k]}
      </span>
    ) : null;
  const aria = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `${type}-${k}-error` } : {});

  return (
    <form className={`quote-form${compact ? " is-compact" : ""}`} onSubmit={onSubmit} noValidate={false}>
      {title && (
        <div className="form-heading">
          <span>{title}</span>
        </div>
      )}
      <div className="form-fields">
        <label>
          {type === "dealer" ? "Contact person" : "Your name"} <span>*</span>
          <input name="name" autoComplete="name" required minLength={2} maxLength={120} placeholder="e.g. Aisha Bello" {...aria("name")} />
          {err("name")}
        </label>
        <label>
          Phone / WhatsApp <span>*</span>
          <input name="phone" type="tel" autoComplete="tel" required placeholder="+234" {...aria("phone")} />
          {err("phone")}
        </label>
        {show.business && (
          <label className="field-wide">
            Business name <span>*</span>
            <input name="businessName" required maxLength={160} placeholder="Registered or trading name" {...aria("businessName")} />
            {err("businessName")}
          </label>
        )}
        {show.email && (
          <label>
            Email {type === "contact" ? <span>*</span> : <small>(optional)</small>}
            <input name="email" type="email" autoComplete="email" required={type === "contact"} placeholder="you@example.com" {...aria("email")} />
            {err("email")}
          </label>
        )}
        {show.location && (
          <>
            <label>
              State <span>*</span>
              <select name="state" required defaultValue={defaults.state ?? ""} {...aria("state")}>
                <option value="" disabled>
                  Choose your state
                </option>
                {NIGERIAN_STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {err("state")}
            </label>
            <label>
              City / town <small>(optional)</small>
              <input name="city" autoComplete="address-level2" maxLength={80} placeholder="e.g. Jos" />
            </label>
          </>
        )}
        {show.customerType && (
          <label className={show.email && show.location ? undefined : "field-wide"}>
            {type === "dealer" ? "Partnership type" : "I am a…"} <span>*</span>
            <select name="customerType" required defaultValue={defaults.customerType ?? ""} {...aria("customerType")}>
              <option value="" disabled>
                Choose one
              </option>
              {(type === "dealer" ? PARTNER_TYPES : CUSTOMER_TYPES).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            {err("customerType")}
          </label>
        )}
        {show.product && (
          <label className="field-wide">
            Product or system needed <span>*</span>
            <input
              name="productInterest"
              required
              maxLength={300}
              defaultValue={defaults.productInterest}
              placeholder="e.g. 5kW hybrid inverter + 10kWh lithium battery"
              {...aria("productInterest")}
            />
            {err("productInterest")}
          </label>
        )}
        {show.quantity && (
          <label className="field-wide">
            Quantity <small>(optional)</small>
            <input name="quantity" maxLength={60} defaultValue={defaults.quantity} placeholder="How many units or systems?" />
          </label>
        )}
        <label className="field-wide">
          {type === "dealer"
            ? "Tell us about your business"
            : type === "contact"
              ? "Your message"
              : "Anything else we should know?"}{" "}
          {type === "contact" || type === "dealer" ? <span>*</span> : <small>(optional)</small>}
          <textarea
            name="message"
            rows={type === "dealer" ? 4 : 3}
            maxLength={4000}
            required={type === "contact" || type === "dealer"}
            defaultValue={defaults.message}
            placeholder={
              type === "dealer"
                ? "Years in business, locations served, monthly volumes, brands you currently sell or install…"
                : "Appliances you want to power, hours of backup, site details, preferred timeline…"
            }
            {...aria("message")}
          />
          {err("message")}
        </label>
        {show.attachment && (
          <label className="field-wide field-file">
            Load list or project brief <small>(optional · PDF, image, Excel or Word, max 4 MB)</small>
            <input name="attachment" type="file" accept=".pdf,.jpg,.jpeg,.png,.webp,.xlsx,.xls,.csv,.docx,.doc" {...aria("attachment")} />
            {err("attachment")}
          </label>
        )}
        <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      </div>
      {errors.form && (
        <p className="form-error" role="alert">
          {errors.form}
        </p>
      )}
      <button className="button button-primary form-submit" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : (submitLabel ?? "Send request")} <ArrowIcon />
      </button>
      <p className="form-privacy">
        We only use your details to respond to this request. See our <a href="/privacy">privacy policy</a>.
      </p>
    </form>
  );
}
