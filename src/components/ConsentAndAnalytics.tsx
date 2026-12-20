"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const KEY = "elhai-consent-v1";
type Consent = "granted" | "denied" | null;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

/**
 * Cookie banner + analytics. Google Analytics and Meta Pixel load only after
 * the visitor accepts, in line with the Nigeria Data Protection Act.
 * Set NEXT_PUBLIC_GA_ID and/or NEXT_PUBLIC_META_PIXEL_ID to enable them.
 */
export function ConsentAndAnalytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  const tracking = Boolean(gaId || pixelId);
  const [consent, setConsent] = useState<Consent>(null);
  const [loaded, setLoaded] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    let stored: Consent = null;
    try {
      stored = window.localStorage.getItem(KEY) as Consent;
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read stored choice after mount
    setConsent(stored);
    setLoaded(true);
    const reopen = () => setConsent(null);
    window.addEventListener("elhai:cookie-settings", reopen);
    return () => window.removeEventListener("elhai:cookie-settings", reopen);
  }, []);

  useEffect(() => {
    if (consent !== "granted") return;
    window.gtag?.("event", "page_view", { page_path: pathname });
    window.fbq?.("track", "PageView");
  }, [pathname, consent]);

  function choose(value: "granted" | "denied") {
    try {
      window.localStorage.setItem(KEY, value);
    } catch {
      /* ignore */
    }
    setConsent(value);
  }

  if (!tracking) return null;

  return (
    <>
      {consent === "granted" && gaId && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${gaId}',{send_page_view:false,anonymize_ip:true});gtag('event','page_view');`}
          </Script>
        </>
      )}
      {consent === "granted" && pixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');`}
        </Script>
      )}
      {loaded && consent === null && (
        <div className="cookie-banner" role="dialog" aria-live="polite" aria-label="Cookie preferences">
          <p>
            We use cookies to understand how visitors use our site and to improve it. You can accept or decline analytics
            cookies. <Link href="/cookies">Learn more</Link>
          </p>
          <div>
            <button type="button" className="button button-quiet button-small" onClick={() => choose("denied")}>
              Decline
            </button>
            <button type="button" className="button button-primary button-small" onClick={() => choose("granted")}>
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Track conversions (quote sent, order placed, WhatsApp click) when analytics is allowed. */
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", name, params);
  if (name === "generate_lead") window.fbq?.("track", "Lead");
  if (name === "purchase") window.fbq?.("track", "Purchase", { currency: "NGN", value: params.value });
}
