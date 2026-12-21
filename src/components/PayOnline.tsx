"use client";

import { useActionState } from "react";
import { payOrder } from "@/app/(site)/orders/actions";
import { ArrowIcon } from "./icons";

export function PayOnline({ orderRef, token, amount }: { orderRef: string; token: string; amount: string }) {
  const [state, action, pending] = useActionState(payOrder, null);
  return (
    <form action={action}>
      <input type="hidden" name="ref" value={orderRef} />
      <input type="hidden" name="token" value={token} />
      <p className="summary-note">Card, bank transfer or USSD, through Paystack.</p>
      {state?.error && (
        <p className="form-error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="button button-primary" disabled={pending}>
        {pending ? "Opening Paystack…" : `Pay ${amount}`} <ArrowIcon />
      </button>
    </form>
  );
}
