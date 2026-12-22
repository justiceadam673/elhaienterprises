"use client";

import { usePathname } from "next/navigation";
import { ViewTransition, type ReactNode } from "react";

/** Moving to another page wipes the new one up over the old. Filters and refreshes on the same page do not trigger it. */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <ViewTransition key={pathname} enter="page" exit="page" default="none">
      <div className="page-view">{children}</div>
    </ViewTransition>
  );
}
