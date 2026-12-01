"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

const SELECTOR = 'a[href^="tel:"], a[href^="mailto:"]';

export default function ContactClickTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!(e.target instanceof Element)) return;
      const href = e.target.closest(SELECTOR)?.getAttribute("href");
      if (!href) return;
      const method = href.startsWith("tel:") ? "phone" : "email";
      const target = href.slice(href.indexOf(":") + 1).split("?")[0];
      // Never send a full email address: Google redacts it and it is personal data.
      const link_target = method === "email" ? target.split("@")[0] : target;
      track({ name: "contact_click", params: { method, link_target } });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
