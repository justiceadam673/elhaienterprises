"use client";

import { usePathname } from "next/navigation";
import { whatsappLink } from "@/lib/site";
import { trackEvent } from "./ConsentAndAnalytics";
import { WhatsAppIcon } from "./icons";

export function WhatsAppFloat({ number, brand }: { number: string; brand: string }) {
  const pathname = usePathname();
  if (!number || pathname.startsWith("/checkout")) return null;
  return (
    <a
      className="whatsapp-float"
      href={whatsappLink(number, `Hello ${brand}, I'm on your website and I'd like some help.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      onClick={() => trackEvent("whatsapp_click", { location: "float", page: pathname })}
    >
      <WhatsAppIcon size={26} />
      <span>Chat with us</span>
    </a>
  );
}
