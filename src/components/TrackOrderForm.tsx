"use client";

import { useActionState } from "react";
import { trackOrder } from "@/app/(site)/orders/actions";
import { ArrowIcon } from "./icons";

export function TrackOrderForm({ defaultRef = "" }: { defaultRef?: string }) {
  const [state, action, pending] = useActionState(trackOrder, null);
  return (
    <form action={action} className="quote-form is-compact">
      <div className="form-fields">
        <label className="field-wide">
          Order number <span>*</span>
          <input name="ref" required defaultValue={defaultRef} placeholder="ELH-261220-ABCDE" autoCapitalize="characters" />
        </label>
        <label className="field-wide">
          Phone number used for the order <span>*</span>
          <input name="phone" type="tel" required placeholder="+234" autoComplete="tel" />
        </label>
      </div>
      {state?.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="button button-primary form-submit" disabled={pending}>
        {pending ? "Checking…" : "View order"} <ArrowIcon />
      </button>
    </form>
  );
}
