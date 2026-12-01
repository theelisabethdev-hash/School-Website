"use client";

import { useEffect } from "react";
import { trackContactClick } from "@/lib/analytics";

const SELECTOR = 'a[href^="tel:"], a[href^="mailto:"]';

export default function ContactClickTracker() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (!(e.target instanceof Element)) return;
      const href = e.target.closest(SELECTOR)?.getAttribute("href");
      if (!href) return;
      trackContactClick(href.startsWith("tel:") ? "phone" : "email");
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
