import Link from "next/link";
import { ArrowIcon } from "@/components/icons";

export default function NotFound() {
  return (
    <section className="section-space">
      <div className="page-shell narrow empty-state">
        <span className="eyebrow">404</span>
        <h1>We couldn&apos;t find that page.</h1>
        <p>It may have moved, or the product may no longer be listed.</p>
        <div className="hero-actions">
          <Link href="/products" className="button button-primary">
            Shop products <ArrowIcon />
          </Link>
          <Link href="/contact" className="button button-quiet">
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
