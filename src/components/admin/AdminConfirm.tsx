"use client";

import { useEffect } from "react";

/** Asks for confirmation before any admin button marked with data-confirm submits its form. */
export function AdminConfirm() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>("[data-confirm]");
      if (btn && !window.confirm(btn.dataset.confirm || "Are you sure?")) e.preventDefault();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
