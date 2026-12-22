import type { Metadata } from "next";
import "../../styles/admin.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin · Elhai Enterprise" },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: LayoutProps<"/admin">) {
  return <div className="admin-root">{children}</div>;
}
