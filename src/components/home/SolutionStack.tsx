"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef } from "react";
import { ArrowIcon } from "../icons";

interface Card {
  slug: string;
  title: string;
  hero: string;
  short: string;
  image: string;
}

/** Full-width photo cards that stack: each one holds its place while the next slides over it. */
export function SolutionStack({ solutions }: { solutions: Card[] }) {
  return (
    <div className="stack">
      {solutions.map((s, i) => (
        <StackCard key={s.slug} card={s} last={i === solutions.length - 1} />
      ))}
    </div>
  );
}

function StackCard({ card, last }: { card: Card; last: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const drift = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const scale = useTransform(scrollYProgress, [0.5, 1], [1, last ? 1 : 0.9]);
  return (
    <div className="stack-slot" ref={ref}>
      <motion.div className="stack-card" style={reduce ? undefined : { scale }}>
        <Link href={`/solutions/${card.slug}`}>
          <motion.span className="stack-photo" style={{ backgroundImage: `url("${card.image}")`, ...(reduce ? {} : { y: drift }) }} />
          <span className="stack-copy">
            <strong>{card.title}</strong>
            <span>{card.short}</span>
            <em>
              {card.hero} <ArrowIcon />
            </em>
          </span>
        </Link>
      </motion.div>
    </div>
  );
}
