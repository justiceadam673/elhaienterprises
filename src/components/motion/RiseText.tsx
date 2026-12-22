"use client";

import { motion, useReducedMotion } from "framer-motion";

/** A heading whose words rise into place one after another when it comes into view. */
export function RiseText({ text, as = "h2", className }: { text: string; as?: "h1" | "h2" | "h3" | "p"; className?: string }) {
  const reduce = useReducedMotion();
  const Tag = motion[as];
  return (
    <Tag className={`rise${className ? ` ${className}` : ""}`} initial={reduce ? false : "down"} whileInView="up" viewport={{ once: true, amount: 0.4 }} transition={{ staggerChildren: 0.055 }}>
      {text.split(" ").map((word, i) => (
        <span className="rise-word" key={i}>
          <motion.span variants={{ down: { y: "110%", rotate: 5 }, up: { y: 0, rotate: 0 } }} transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}>
            {word}
          </motion.span>{" "}
        </span>
      ))}
    </Tag>
  );
}
