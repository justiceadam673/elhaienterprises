"use client";

import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import Link from "next/link";
import { useRef, useState } from "react";
import type { Product } from "@/lib/data";
import { AddToCart } from "../AddToCart";
import { ArrowIcon } from "../icons";
import { PriceTag, StockBadge } from "../ProductCard";
import { ProductArt, productArtLabels } from "../ProductArt";

const EASE = [0.16, 1, 0.3, 1] as const;

/** The featured products, one at a time, on a stage that stays put while you scroll through them. */
export function ProductStage({ title, products }: { title: string; products: Product[] }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const count = products.length;
  const sunScale = useTransform(scrollYProgress, (v) => 0.86 + 0.2 * Math.sin(((v * count) % 1) * Math.PI));
  const sunY = useTransform(scrollYProgress, [0, 1], ["14%", "-14%"]);
  useMotionValueEvent(scrollYProgress, "change", (v) => setIndex(Math.min(count - 1, Math.max(0, Math.floor(v * count)))));

  const product = products[Math.min(index, count - 1)];
  const { label } = productArtLabels(product);
  const buyable = product.showPrice && product.priceKobo != null && product.stockStatus !== "out_of_stock";

  function goTo(i: number) {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + ((i + 0.5) / count) * (el.offsetHeight - window.innerHeight), behavior: reduce ? "auto" : "smooth" });
  }

  const swap = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { opacity: 0, x: 220, rotate: 7, scale: 0.8 }, animate: { opacity: 1, x: 0, rotate: 0, scale: 1 }, exit: { opacity: 0, x: -220, rotate: -7, scale: 0.8 } };

  return (
    <section ref={ref} className="stage" style={{ height: `${count * 80 + 40}vh` }} aria-label={title}>
      <div className="stage-pin">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={`${product.id}-size`} className="stage-size" aria-hidden="true" initial={{ opacity: 0, y: reduce ? 0 : "30%" }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : "-30%" }} transition={{ duration: 0.8, ease: EASE }}>
            {label}
          </motion.span>
        </AnimatePresence>
        <div className="stage-picture">
          <motion.i className="stage-sun" style={reduce ? undefined : { scale: sunScale, y: sunY }} aria-hidden="true" />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={product.id} className="stage-product" {...swap} transition={{ duration: 0.8, ease: EASE }}>
              {product.images[0] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.images[0]} alt={product.name} width={900} height={720} />
              ) : (
                <ProductArt bare category={product.categorySlug} kind={product.productType} title={product.name} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="page-shell stage-copy">
          <h2>{title}</h2>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={product.id} className="stage-card" initial={{ opacity: 0, y: reduce ? 0 : 26 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduce ? 0 : -18 }} transition={{ duration: 0.32, ease: EASE }}>
              <h3>{product.name}</h3>
              <p>{product.summary}</p>
              <div className="stage-buy">
                <PriceTag product={product} large />
                <StockBadge status={product.stockStatus} />
              </div>
              <div className="stage-actions">
                <Link href={`/products/${product.slug}`} className="button button-light">
                  See details <ArrowIcon />
                </Link>
                {buyable && (
                  <AddToCart compact product={{ productId: product.id, slug: product.slug, name: product.name, priceKobo: product.priceKobo!, category: product.categorySlug, image: product.images[0] }} />
                )}
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="stage-ticks">
            {products.map((p, i) => (
              <button key={p.id} type="button" onClick={() => goTo(i)} aria-label={`Show ${p.name}`} aria-current={i === index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
