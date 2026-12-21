import Link from "next/link";
import type { ReactNode } from "react";

export function PageHead({ title, sub, actions }: { title: string; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="a-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {actions && <div className="a-head-actions">{actions}</div>}
    </div>
  );
}

export function Flash({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  if (sp.saved) return <div className="a-flash a-flash-ok">Saved.</div>;
  if (sp.deleted) return <div className="a-flash a-flash-ok">Deleted.</div>;
  if (typeof sp.error === "string") return <div className="a-flash a-flash-err">{sp.error}</div>;
  if (sp.denied) return <div className="a-flash a-flash-err">That area is for administrators only.</div>;
  return null;
}

const TONES: Record<string, string> = {
  new: "blue",
  contacted: "amber",
  qualified: "violet",
  won: "green",
  lost: "grey",
  pending_payment: "amber",
  paid: "green",
  processing: "blue",
  ready: "violet",
  shipped: "violet",
  delivered: "green",
  cancelled: "grey",
  in_stock: "green",
  low_stock: "amber",
  out_of_stock: "red",
  preorder: "blue",
  unpaid: "amber",
  part_paid: "amber",
};

export function Pill({ value, label }: { value: string; label?: string }) {
  return <span className={`a-pill a-pill-${TONES[value] ?? "grey"}`}>{label ?? value.replace(/_/g, " ")}</span>;
}

export function Empty({ children, href, cta }: { children: ReactNode; href?: string; cta?: string }) {
  return (
    <div className="a-empty">
      <p>{children}</p>
      {href && (
        <Link href={href} className="a-btn a-btn-primary">
          {cta}
        </Link>
      )}
    </div>
  );
}

export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`a-field${wide ? " a-wide" : ""}`}>
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>
      {children}
    </label>
  );
}

export function ConfirmButton({ children, className = "a-btn a-btn-danger", message }: { children: ReactNode; className?: string; message: string }) {
  return (
    <button className={className} data-confirm={message}>
      {children}
    </button>
  );
}
