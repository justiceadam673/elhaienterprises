import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LoginForm } from "@/components/admin/AuthForms";
import { BrandMark } from "@/components/BrandMark";
import { ensureEnvAdmin, getCurrentUser, userCount } from "@/lib/auth";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  await connection();
  await ensureEnvAdmin();
  if ((await userCount()) === 0) redirect("/admin/setup");
  if (await getCurrentUser()) redirect("/admin");
  return (
    <div className="admin-auth">
      <div className="admin-auth-card">
        <BrandMark href="/" />
        <h1>Sign in to the dashboard</h1>
        <LoginForm />
      </div>
    </div>
  );
}
