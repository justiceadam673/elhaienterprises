"use client";

import { useActionState } from "react";
import { loginAction, setupAction } from "@/app/admin/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, null);
  return (
    <form action={action} className="admin-auth-form">
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required autoFocus />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {state?.needCode && (
        <label>
          6-digit code from your authenticator app
          <input name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" required autoFocus />
        </label>
      )}
      {state?.error && <p className="admin-error">{state.error}</p>}
      <button className="a-btn a-btn-primary" disabled={pending}>
        {pending ? "Signing in…" : state?.needCode ? "Verify & sign in" : "Sign in"}
      </button>
    </form>
  );
}

export function SetupForm() {
  const [state, action, pending] = useActionState(setupAction, null);
  return (
    <form action={action} className="admin-auth-form">
      <label>
        Your name
        <input name="name" required autoComplete="name" />
      </label>
      <label>
        Email
        <input name="email" type="email" required autoComplete="username" />
      </label>
      <label>
        Password <small>(10+ characters, letters and numbers)</small>
        <input name="password" type="password" required minLength={10} autoComplete="new-password" />
      </label>
      <label>
        Confirm password
        <input name="confirm" type="password" required minLength={10} autoComplete="new-password" />
      </label>
      {state?.error && <p className="admin-error">{state.error}</p>}
      <button className="a-btn a-btn-primary" disabled={pending}>
        {pending ? "Creating…" : "Create administrator"}
      </button>
    </form>
  );
}
