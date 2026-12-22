"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/data";
import { ArrowIcon } from "../icons";
import { ProductCard } from "../ProductCard";

const SHOWN = 8;

/** The catalogue on the homepage. Switching category reshuffles the cards in place. */
export function ProductExplorer({ products, categories, newest }: { products: Product[]; categories: { slug: string; name: string }[]; newest: number[] }) {
  const [tab, setTab] = useState("");
  const reduce = useReducedMotion();
  const shown = (tab ? products.filter((p) => p.categorySlug === tab) : (newest.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[])).slice(0, SHOWN);
  const tabs = [{ slug: "", name: "Newest" }, ...categories.filter((c) => products.some((p) => p.categorySlug === c.slug))];

  return (
    <>
      <div className="explorer-tabs" role="group" aria-label="Show products by category">
        {tabs.map((t) => (
          <button key={t.slug} type="button" aria-pressed={tab === t.slug} onClick={() => setTab(t.slug)}>
            {tab === t.slug && <motion.i layoutId="explorer-tab" transition={{ duration: reduce ? 0 : 0.5, ease: [0.16, 1, 0.3, 1] }} />}
            <span>{t.name}</span>
          </button>
        ))}
      </div>
      <motion.div className="shop-grid" layout={!reduce}>
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((p, i) => (
            <motion.div
              key={p.id}
              layout={!reduce}
              className="explorer-item"
              initial={reduce ? false : { opacity: 0, y: 60, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.55, delay: i * 0.03, ease: [0.16, 1, 0.3, 1] }}
            >
              <ProductCard product={p} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      <Link className="button button-primary explorer-all" href={tab ? `/products/category/${tab}` : "/products"}>
        {tab ? `All ${tabs.find((t) => t.slug === tab)?.name.toLowerCase()}` : "All products"} <ArrowIcon />
      </Link>
    </>
  );
}
