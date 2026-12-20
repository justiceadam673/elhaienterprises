import { cookies } from "next/headers";
import { Field, Flash, PageHead } from "@/components/admin/ui";
import { requireUser, totpUri } from "@/lib/auth";
import { changeOwnPassword, confirmTotp, disableTotp, startTotp } from "../../actions";

export const metadata = { title: "My account" };

export default async function Account({ searchParams }: PageProps<"/admin/account">) {
  const me = await requireUser();
  const sp = await searchParams;
  const pending = sp.setup ? (await cookies()).get("elhai_totp_setup")?.value : undefined;
  return (
    <>
      <PageHead title="My account" sub={`${me.name} · ${me.email}`} />
      <Flash sp={sp} />
      <section className="a-card">
        <h2>Two-factor sign-in</h2>
        {me.totpEnabled ? (
          <>
            <p>
              <strong>On.</strong> You&apos;ll be asked for a code from your authenticator app each time you sign in.
            </p>
            <form action={disableTotp} className="a-inline">
              <input name="current" type="password" placeholder="Your password" required autoComplete="current-password" />
              <button className="a-btn a-btn-danger">Turn off</button>
            </form>
          </>
        ) : pending ? (
          <>
            <ol className="a-steps">
              <li>Install Google Authenticator, Microsoft Authenticator or Authy on your phone.</li>
              <li>
                Choose &quot;Enter a setup key&quot; and type this key: <code className="a-key">{pending.match(/.{1,4}/g)?.join(" ")}</code>
                <br />
                <small>
                  Or open this link on the phone: <a href={totpUri(pending, me.email)}>add to authenticator</a>
                </small>
              </li>
              <li>Enter the 6-digit code the app shows.</li>
            </ol>
            <form action={confirmTotp} className="a-inline">
              <input name="code" inputMode="numeric" placeholder="123456" required autoComplete="one-time-code" />
              <button className="a-btn a-btn-primary">Confirm &amp; turn on</button>
            </form>
          </>
        ) : (
          <>
            <p>Protect the dashboard with a 6-digit code from your phone, even if your password leaks.</p>
            <form action={startTotp}>
              <button className="a-btn a-btn-primary">Set up two-factor sign-in</button>
            </form>
          </>
        )}
      </section>
      <form action={changeOwnPassword} className="a-card a-form">
        <h2>Change password</h2>
        <div className="a-fields">
          <Field label="Current password">
            <input name="current" type="password" required autoComplete="current-password" />
          </Field>
          <Field label="New password" hint="10+ characters, letters and numbers">
            <input name="password" type="password" required minLength={10} autoComplete="new-password" />
          </Field>
          <Field label="Confirm new password">
            <input name="confirm" type="password" required minLength={10} autoComplete="new-password" />
          </Field>
        </div>
        <button className="a-btn a-btn-primary">Change password</button>
      </form>
    </>
  );
}
