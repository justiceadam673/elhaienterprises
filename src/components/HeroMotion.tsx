"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

export function HeroMotion({ children, visual }: { children: ReactNode; visual?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={visual ? "hero-visual-wrap" : "hero-copy-wrap"}
      initial={reduce ? false : visual ? { opacity: 0, scale: 0.96 } : { opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: visual ? 0.9 : 0.75, delay: visual ? 0.12 : 0, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
