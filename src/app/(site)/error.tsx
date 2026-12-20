"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="section-space">
      <div className="page-shell narrow empty-state">
        <h1>Something went wrong.</h1>
        <p>Please try again. If the problem continues, contact us and we&apos;ll help.</p>
        <div className="hero-actions">
          <button type="button" className="button button-primary" onClick={reset}>
            Try again
          </button>
          <Link href="/" className="button button-quiet">
            Home
          </Link>
        </div>
      </div>
    </section>
  );
}
