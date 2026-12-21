import { redirect } from "next/navigation";
import { connection } from "next/server";
import { SetupForm } from "@/components/admin/AuthForms";
import { BrandMark } from "@/components/BrandMark";
import { ensureEnvAdmin, setupOpen, userCount } from "@/lib/auth";

export const metadata = { title: "First-time setup" };

export default async function SetupPage() {
  await connection();
  await ensureEnvAdmin();
  if ((await userCount()) > 0) redirect("/admin/login");
  return (
    <div className="admin-auth">
      <div className="admin-auth-card">
        <BrandMark href="/" />
        {setupOpen() ? (
          <>
            <h1>Create the first administrator</h1>
            <p>This page only works once. After the first account exists it is switched off.</p>
            <SetupForm />
          </>
        ) : (
          <>
            <h1>Setup is closed here</h1>
            <p>For security, the first administrator cannot be created on the live website. The website owner can create it from a preview deployment in Vercel.</p>
          </>
        )}
      </div>
    </div>
  );
}
