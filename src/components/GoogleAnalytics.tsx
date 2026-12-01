"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import ContactClickTracker from "@/components/ContactClickTracker";

export default function GoogleAnalytics({ id }: { id: string }) {
  // The tag is linked to Google Ads, so /admin must not load it at all:
  // admin URLs can carry a registration id and staff must stay out of ad audiences.
  if (usePathname().startsWith("/admin")) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${id}');`}
      </Script>
      <ContactClickTracker />
    </>
  );
}
