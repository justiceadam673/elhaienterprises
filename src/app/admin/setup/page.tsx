import { redirect } from "next/navigation";
import { connection } from "next/server";
import { SetupForm } from "@/components/admin/AuthForms";
import { BrandMark } from "@/components/BrandMark";
import { ensureEnvAdmin, userCount } from "@/lib/auth";

export const metadata = { title: "First-time setup" };

export default async function SetupPage() {
  await connection();
  await ensureEnvAdmin();
  if ((await userCount()) > 0) redirect("/admin/login");
  return (
    <div className="admin-auth">
      <div className="admin-auth-card">
        <BrandMark href="/" />
        <h1>Create the first administrator</h1>
        <p>This page only works once. After the first account exists it is switched off.</p>
        <SetupForm />
      </div>
    </div>
  );
}
