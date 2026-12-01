"use client";

import { GoogleAnalytics as GoogleAnalyticsTag } from "@next/third-parties/google";
import { usePathname } from "next/navigation";
import ContactClickTracker from "@/components/ContactClickTracker";

export default function GoogleAnalytics({ id }: { id: string }) {
  // The tag is linked to Google Ads, so /admin must not load it at all:
  // admin URLs can carry a registration id and staff must stay out of ad audiences.
  if (usePathname().startsWith("/admin")) return null;

  return (
    <>
      <GoogleAnalyticsTag gaId={id} />
      <ContactClickTracker />
    </>
  );
}
