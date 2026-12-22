"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { useRef } from "react";

/** The buying steps, joined by a cable that carries current along as you scroll. */
export function PowerPath({ steps }: { steps: { title: string; text: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 45%"] });
  const flow = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  return (
    <ol className="path" ref={ref}>
      <motion.i className="path-current" style={reduce ? undefined : { "--flow": flow } as never} aria-hidden="true" />
      {steps.map((s, i) => (
        <motion.li key={s.title} initial={reduce ? false : "off"} whileInView="on" viewport={{ once: true, amount: 0.6 }} variants={{ off: {}, on: {} }} transition={{ delayChildren: i * 0.12 }}>
          <motion.span className="path-node" variants={{ off: { backgroundColor: "#c3d2c9", scale: 0.5 }, on: { backgroundColor: "#ffc233", scale: 1 } }} transition={{ duration: 0.6 }} />
          <strong>{s.title}</strong>
          <p>{s.text}</p>
        </motion.li>
      ))}
    </ol>
  );
}
