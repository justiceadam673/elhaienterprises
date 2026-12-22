"use client";

import { animate, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

/** A number that rolls to its new value whenever it changes. */
export function CountUp({ value, digits = 0, prefix = "", suffix = "" }: { value: number; digits?: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const reduce = useReducedMotion();
  const text = (v: number) => `${prefix}${v.toLocaleString("en-NG", { minimumFractionDigits: digits, maximumFractionDigits: digits })}${suffix}`;

  useEffect(() => {
    const write = (v: number) => {
      shown.current = v;
      if (ref.current) ref.current.textContent = `${prefix}${v.toLocaleString("en-NG", { minimumFractionDigits: digits, maximumFractionDigits: digits })}${suffix}`;
    };
    if (reduce) return write(value);
    const run = animate(shown.current, value, { duration: 0.7, ease: [0.16, 1, 0.3, 1], onUpdate: write });
    return () => run.stop();
  }, [value, digits, prefix, suffix, reduce]);

  return <span ref={ref}>{text(value)}</span>;
}
