"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const STALE_MS = 60_000;

/**
 * Small site-wide behaviours:
 * - cards tilt towards the pointer, with a light that follows it
 * - leaving a page remembers how far it was scrolled, so the page transition starts from what you see
 * - coming back to the tab after a minute loads the latest products, prices and stock
 */
export function SiteEffects() {
  const router = useRouter();

  useEffect(() => {
    const root = document.documentElement;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let card: HTMLElement | null = null;

    const settle = () => {
      card?.style.removeProperty("--rx");
      card?.style.removeProperty("--ry");
      card = null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const next = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tilt], .shop-card") ?? null;
      if (next !== card) settle();
      if (!next) return;
      card = next;
      const box = next.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width;
      const y = (e.clientY - box.top) / box.height;
      next.style.setProperty("--px", `${x * 100}%`);
      next.style.setProperty("--py", `${y * 100}%`);
      next.style.setProperty("--ry", `${(x - 0.5) * 9}deg`);
      next.style.setProperty("--rx", `${(0.5 - y) * 9}deg`);
    };
    const onLeavePage = () => root.style.setProperty("--left-at", `${-window.scrollY}px`);

    let hiddenAt = 0;
    const onVisibility = () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt && Date.now() - hiddenAt > STALE_MS) router.refresh();
    };

    if (!calm) document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("click", onLeavePage, true);
    document.addEventListener("submit", onLeavePage, true);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("click", onLeavePage, true);
      document.removeEventListener("submit", onLeavePage, true);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [router]);

  return null;
}
